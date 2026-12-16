import { describe, expect, it } from "vitest";
import { REGIONS } from "../src/lib/cards";
import {
  DEFAULT_RATING, INACTIVE_DAYS, RANK_REGIONS, SNAPSHOT_HISTORY, brtDay, buildSnapshot, computeRanking, movement, divisionOf, expectedScore, marginMultiplier, previewSeries,
  seriesAffectedFrom, seriesDelta, standingsFor, validateAdjustment, validateSeries, validateTeam, validateTournament,
  type RankData, type RankSeries, type RankTeam,
} from "../src/lib/rank";

const DAY = 86_400;
const T0 = 1_796_000_000;

const team = (id: string, startRating = DEFAULT_RATING, extra: Partial<RankTeam> = {}): RankTeam =>
  ({ id, name: id, region: "Europa", startRating, active: true, ...extra });

let n = 0;
const series = (teamA: string, teamB: string, scoreA: number, scoreB: number, extra: Partial<RankSeries> = {}): RankSeries => {
  n += 1;
  return { id: `s${n}`, tournamentId: "weekly", playedAt: T0 + n * 60, bestOf: 3, teamA, teamB, scoreA, scoreB, createdAt: T0 + n, ...extra };
};

const data = (teams: RankTeam[], list: RankSeries[] = [], extra: Partial<RankData> = {}): RankData => ({
  teams,
  tournaments: [{ id: "weekly", name: "Semanal", weight: 1 }, { id: "major", name: "Major", weight: 2 }],
  series: list,
  adjustments: [],
  ...extra,
});

const ratingOf = (d: RankData, id: string, now = T0 + 365 * DAY) => computeRanking(d, now).find((t) => t.teamId === id)!.rating;
/** Ganho do time A numa série única entre dois times com esses pontos. */
const gain = (ra: number, rb: number, scoreA = 2, scoreB = 1, extra: Partial<RankSeries> = {}) =>
  Math.round(ratingOf(data([team("a", ra), team("b", rb)], [series("a", "b", scoreA, scoreB, extra)]), "a") - ra);

describe("Ranking: pontos por série", () => {
  it("bate com a tabela de exemplos da explicação (K = 50, 2–1, semanal)", () => {
    expect(gain(1800, 1350)).toBe(3);
    expect(gain(1650, 1500)).toBe(15);
    expect(gain(1500, 1500)).toBe(25);
    expect(gain(1500, 1650)).toBe(35);
    expect(gain(1350, 1800)).toBe(47);
  });

  it("o peso do torneio multiplica o ganho", () => {
    expect(gain(1500, 1500, 2, 1, { tournamentId: "major" })).toBe(50);
    expect(gain(1350, 1800, 2, 1, { tournamentId: "major" })).toBe(93);
  });

  it("o placar multiplica: 3–0 ×1,35, 2–0 ×1,25, 3–1 ×1,1, apertado ×1", () => {
    expect(marginMultiplier(3, 0)).toBe(1.35);
    expect(marginMultiplier(2, 0)).toBe(1.25);
    expect(marginMultiplier(3, 1)).toBe(1.1);
    expect(marginMultiplier(3, 2)).toBe(1);
    expect(marginMultiplier(2, 1)).toBe(1);
    expect(marginMultiplier(1, 0)).toBe(1);
    expect(gain(1500, 1500, 3, 0, { bestOf: 5 })).toBe(34);
    expect(gain(1500, 1500, 2, 0)).toBe(31);
    expect(gain(1500, 1500, 1, 0, { bestOf: 1 })).toBe(25);
  });

  it("quem perde perde o mesmo que o vencedor ganha (soma zero)", () => {
    const teams = [team("a", 1500), team("b", 1620), team("c", 1410), team("d", 1700)];
    const list = [series("a", "b", 2, 0), series("c", "d", 1, 2), series("b", "c", 3, 2, { bestOf: 5 }), series("d", "a", 1, 1, { bestOf: 2 })];
    const total = computeRanking(data(teams, list), T0).reduce((sum, t) => sum + t.rating, 0);
    expect(total).toBeCloseTo(1500 + 1620 + 1410 + 1700, 9);
  });

  it("empate vale meio resultado: o de menos pontos ganha um pouco", () => {
    expect(gain(1500, 1650, 1, 1, { bestOf: 2 })).toBe(10);
    expect(gain(1650, 1500, 1, 1, { bestOf: 2 })).toBe(-10);
    expect(gain(1500, 1500, 1, 1, { bestOf: 2 })).toBe(0);
  });

  it("W.O. é vitória normal (×1) para quem compareceu", () => {
    expect(gain(1500, 1500, 0, 0, { woWinner: "a" })).toBe(25);
    expect(gain(1500, 1500, 0, 0, { woWinner: "b" })).toBe(-25);
    const [entry] = computeRanking(data([team("a"), team("b")], [series("a", "b", 0, 0, { woWinner: "a" })]), T0).find((t) => t.teamId === "a")!.history;
    expect(entry).toMatchObject({ kind: "series", wo: true, result: "win" });
  });

  it("um time de 1500 que vence cinco times com mais pontos chega a 1656", () => {
    const rivals = [1550, 1600, 1650, 1700, 1750];
    const d = data([team("novo"), ...rivals.map((r) => team(`r${r}`, r))], rivals.map((r) => series("novo", `r${r}`, 2, 1)));
    const steps = computeRanking(d, T0).find((t) => t.teamId === "novo")!.history.map((h) => Math.round(h.rating));
    expect(steps).toEqual([1529, 1559, 1590, 1623, 1656]);
  });

  it("a chance esperada é simétrica", () => {
    expect(expectedScore(1500, 1500)).toBe(0.5);
    expect(expectedScore(1650, 1500) + expectedScore(1500, 1650)).toBeCloseTo(1, 12);
    expect(seriesDelta({ teamA: "a", scoreA: 2, scoreB: 1 }, 1500, 1500, 1)).toBe(25);
  });
});

describe("Ranking: ordem e recálculo", () => {
  it("séries no mesmo instante seguem a ordem de lançamento, e o resultado não depende da ordem do array", () => {
    const teams = [team("a"), team("b"), team("c")];
    const s1 = series("a", "b", 2, 0, { playedAt: T0, createdAt: T0 + 1 });
    const s2 = series("b", "c", 2, 1, { playedAt: T0, createdAt: T0 + 2 });
    const s3 = series("c", "a", 2, 1, { playedAt: T0, createdAt: T0 + 3 });
    const forward = computeRanking(data(teams, [s1, s2, s3]), T0).map((t) => [t.teamId, t.rating]);
    const shuffled = computeRanking(data(teams, [s3, s1, s2]), T0).map((t) => [t.teamId, t.rating]);
    expect(shuffled).toEqual(forward);
  });

  it("corrigir uma série antiga muda tudo o que veio depois", () => {
    const teams = [team("a"), team("b"), team("c")];
    const first = series("a", "b", 2, 0);
    const later = series("a", "c", 2, 1);
    const before = ratingOf(data(teams, [first, later]), "a");
    const fixed = ratingOf(data(teams, [{ ...first, scoreA: 0, scoreB: 2 }, later]), "a");
    expect(fixed).toBeLessThan(before);
    expect(seriesAffectedFrom(data(teams, [first, later]), first.playedAt)).toBe(2);
    expect(seriesAffectedFrom(data(teams, [first, later]), later.playedAt)).toBe(1);
  });

  it("ajuste com data vale dali em diante e entra no histórico", () => {
    const s1 = series("a", "b", 2, 0, { playedAt: T0 });
    const s2 = series("a", "b", 2, 1, { playedAt: T0 + 10 * DAY });
    const adjustment = { id: "adj1", teamId: "a", effectiveAt: T0 + 5 * DAY, rating: 1500, reason: "novo elenco", createdAt: T0 };
    const a = computeRanking(data([team("a"), team("b")], [s1, s2], { adjustments: [adjustment] }), T0 + 10 * DAY).find((t) => t.teamId === "a")!;
    expect(a.history.map((h) => h.kind)).toEqual(["series", "adjustment", "series"]);
    expect(a.history[1]).toMatchObject({ kind: "adjustment", rating: 1500, reason: "novo elenco" });
    expect(Math.round(a.history[1].delta)).toBe(-31);
    expect(a.rating).toBeGreaterThan(1500);
  });

  it("no mesmo instante, o ajuste vem antes da série", () => {
    const s = series("a", "b", 2, 1, { playedAt: T0 });
    const adjustment = { id: "adj", teamId: "a", effectiveAt: T0, rating: 1800, reason: "x", createdAt: T0 + 99 };
    const a = computeRanking(data([team("a"), team("b")], [s], { adjustments: [adjustment] }), T0).find((t) => t.teamId === "a")!;
    expect(a.history.map((h) => h.kind)).toEqual(["adjustment", "series"]);
  });

  it("conta vitórias, derrotas, empates e o último jogo", () => {
    const list = [series("a", "b", 2, 0), series("a", "b", 1, 1, { bestOf: 2 }), series("b", "a", 2, 1)];
    const a = computeRanking(data([team("a"), team("b")], list), T0).find((t) => t.teamId === "a")!;
    expect([a.wins, a.draws, a.losses, a.played]).toEqual([1, 1, 1, 3]);
    expect(a.lastPlayedAt).toBe(list[2].playedAt);
  });

  it("ignora série com time ou torneio que não existe", () => {
    const d = data([team("a"), team("b")], [series("a", "ghost", 2, 0), series("a", "b", 2, 0, { tournamentId: "nope" })]);
    expect(computeRanking(d, T0).every((t) => t.played === 0 && t.rating === DEFAULT_RATING)).toBe(true);
  });

  it("prévia mostra os pontos da série nova sem salvar nada", () => {
    const d = data([team("a"), team("b", 1650)]);
    const preview = previewSeries(d, series("a", "b", 2, 1));
    expect(Math.round(preview!.deltaA)).toBe(35);
    expect(Math.round(preview!.deltaB)).toBe(-35);
    expect(d.series).toHaveLength(0);
  });

  it("prévia de uma série editada substitui a antiga", () => {
    const s = series("a", "b", 2, 0);
    const d = data([team("a"), team("b")], [s]);
    expect(Math.round(previewSeries(d, { ...s, scoreA: 0, scoreB: 2 })!.deltaA)).toBe(-31);
  });
});

describe("Ranking: divisões e inatividade", () => {
  it("usa as mesmas regiões do site", () => {
    expect([...RANK_REGIONS]).toEqual(REGIONS);
  });

  it("América do Norte e do Sul ficam na divisão Américas; Sem Time fica sem divisão", () => {
    expect(divisionOf("Europa")).toBe("europa");
    expect(divisionOf("América do Norte")).toBe("americas");
    expect(divisionOf("América do Sul")).toBe("americas");
    expect(divisionOf("Ásia")).toBe("asia");
    expect(divisionOf("Sem Time")).toBeNull();
  });

  it("cada divisão mostra só os seus times ativos; o global mostra todos os ativos", () => {
    const teams = [
      team("eu"), team("na", 1600, { region: "América do Norte" }), team("sa", 1550, { region: "América do Sul" }),
      team("as", 1500, { region: "Ásia" }), team("free", 1500, { region: "Sem Time" }), team("off", 1900, { region: "América do Sul", active: false }),
    ];
    const all = computeRanking(data(teams), T0);
    expect(standingsFor(all, "americas").map((t) => t.teamId)).toEqual(["na", "sa"]);
    expect(standingsFor(all, "europa").map((t) => t.teamId)).toEqual(["eu"]);
    expect(standingsFor(all, "global").map((t) => t.teamId)).not.toContain("off");
    expect(standingsFor(all, "global").map((t) => t.teamId)).toContain("free");
  });

  it(`avisa quem está há mais de ${INACTIVE_DAYS} dias sem jogar, sem mudar os pontos`, () => {
    const s = series("a", "b", 2, 1, { playedAt: T0 });
    const at = (days: number) => computeRanking(data([team("a"), team("b"), team("c")], [s]), T0 + days * DAY);
    expect(at(INACTIVE_DAYS).find((t) => t.teamId === "a")!.idleDays).toBeNull();
    const later = at(23);
    expect(later.find((t) => t.teamId === "a")!.idleDays).toBe(23);
    expect(later.find((t) => t.teamId === "c")!.idleDays).toBeNull();
    expect(later.find((t) => t.teamId === "a")!.rating).toBe(at(0).find((t) => t.teamId === "a")!.rating);
  });
});

describe("Ranking: validação", () => {
  const ids = { teams: new Set(["a", "b"]), tournaments: new Set(["weekly"]) };
  const ok: Partial<RankSeries> = { tournamentId: "weekly", teamA: "a", teamB: "b", bestOf: 3, scoreA: 2, scoreB: 1, playedAt: T0 };

  it("aceita série válida em cada formato", () => {
    expect(validateSeries(ok, ids, T0)).toBeNull();
    expect(validateSeries({ ...ok, bestOf: 1, scoreA: 0, scoreB: 1 }, ids, T0)).toBeNull();
    expect(validateSeries({ ...ok, bestOf: 2, scoreA: 1, scoreB: 1 }, ids, T0)).toBeNull();
    expect(validateSeries({ ...ok, bestOf: 5, scoreA: 2, scoreB: 3 }, ids, T0)).toBeNull();
    expect(validateSeries({ ...ok, scoreA: 0, scoreB: 0, woWinner: "b" }, ids, T0)).toBeNull();
  });

  it("recusa placar que não cabe no formato", () => {
    expect(validateSeries({ ...ok, scoreA: 3, scoreB: 0 }, ids, T0)).toBe("score");
    expect(validateSeries({ ...ok, scoreA: 1, scoreB: 1 }, ids, T0)).toBe("score");
    expect(validateSeries({ ...ok, bestOf: 5, scoreA: 2, scoreB: 1 }, ids, T0)).toBe("score");
    expect(validateSeries({ ...ok, scoreA: 1.5, scoreB: 0 }, ids, T0)).toBe("score");
    expect(validateSeries({ ...ok, bestOf: 4 as never }, ids, T0)).toBe("best-of");
  });

  it("recusa times iguais, time ou torneio inexistente, data no futuro e W.O. de fora", () => {
    expect(validateSeries({ ...ok, teamB: "a" }, ids, T0)).toBe("same-team");
    expect(validateSeries({ ...ok, teamB: "ghost" }, ids, T0)).toBe("team");
    expect(validateSeries({ ...ok, tournamentId: "x" }, ids, T0)).toBe("tournament");
    expect(validateSeries({ ...ok, playedAt: T0 + 2 * DAY }, ids, T0)).toBe("date");
    expect(validateSeries({ ...ok, scoreA: 0, scoreB: 0, woWinner: "c" }, ids, T0)).toBe("wo");
    expect(validateSeries({ ...ok, woWinner: "a" }, ids, T0)).toBe("score");
  });

  it("time precisa de nome, região do site e pontos entre 100 e 4000; jogadores não são pedidos", () => {
    expect(validateTeam({ name: "Leviathan", region: "Europa", startRating: 1500 })).toBeNull();
    expect(validateTeam({ name: " ", region: "Europa", startRating: 1500 })).toBe("name");
    expect(validateTeam({ name: "X", region: "Marte", startRating: 1500 })).toBe("region");
    expect(validateTeam({ name: "X", region: "Europa", startRating: 50 })).toBe("rating");
    expect(validateTeam({ name: "X", region: "Europa", startRating: 1500.5 })).toBe("rating");
    expect(validateTeam({ name: "X", tag: "MUITOLONGA", region: "Europa", startRating: 1500 })).toBe("tag");
  });

  it("torneio precisa de nome e peso entre 0,1 e 5", () => {
    expect(validateTournament({ name: "Night Shift", weight: 1 })).toBeNull();
    expect(validateTournament({ name: "Major", weight: 1.75 })).toBeNull();
    expect(validateTournament({ name: "X", weight: 0 })).toBe("weight");
    expect(validateTournament({ name: "X", weight: Number.NaN })).toBe("weight");
    expect(validateTournament({ name: "", weight: 1 })).toBe("name");
  });

  it("ajuste precisa de time existente, pontos válidos, motivo e data não futura", () => {
    const teams = new Set(["a"]);
    const adj = { teamId: "a", rating: 1500, reason: "novo elenco", effectiveAt: T0 };
    expect(validateAdjustment(adj, teams, T0)).toBeNull();
    expect(validateAdjustment({ ...adj, teamId: "b" }, teams, T0)).toBe("team");
    expect(validateAdjustment({ ...adj, reason: "" }, teams, T0)).toBe("reason");
    expect(validateAdjustment({ ...adj, effectiveAt: T0 + 2 * DAY }, teams, T0)).toBe("date");
  });
});

describe("Ranking: retrato diário", () => {
  it("o dia segue o fuso de Brasília: 00:00 BRT (03:00 UTC) já é o dia novo", () => {
    const midnightBrt = Date.UTC(2026, 11, 16, 3, 0, 0) / 1000;
    expect(brtDay(midnightBrt)).toBe("2026-12-16");
    expect(brtDay(midnightBrt - 60)).toBe("2026-12-15");
  });

  it("guarda as posições do retrato anterior para as setas", () => {
    const teams = [team("a"), team("b"), team("c", DEFAULT_RATING, { region: "Ásia" })];
    const first = buildSnapshot(data(teams), T0, null);
    expect(first.previousDay).toBeNull();
    expect(movement(first, "a", "global", 1)).toBeNull();

    const second = buildSnapshot(data(teams, [series("b", "a", 2, 0)]), T0 + DAY, first);
    const order = standingsFor(second.standings, "global").map((s) => s.teamId);
    expect(order[0]).toBe("b");
    // antes: a 1º, b 2º, c 3º (empate em pontos, ordem por nome)
    expect(movement(second, "b", "global", 1)).toBe(1);
    expect(movement(second, "a", "global", order.indexOf("a") + 1)).toBe(-2);
    expect(second.previous.c.ranks).toEqual({ global: 3, asia: 1 });
    expect(second.previousDay).toBe(first.day);
  });

  it("corta o histórico do retrato nas entradas mais recentes", () => {
    const list = Array.from({ length: SNAPSHOT_HISTORY + 5 }, () => series("a", "b", 2, 1));
    const snap = buildSnapshot(data([team("a"), team("b")], list), T0 + 365 * DAY, null);
    const a = snap.standings.find((s) => s.teamId === "a")!;
    expect(a.history).toHaveLength(SNAPSHOT_HISTORY);
    expect(a.played).toBe(SNAPSHOT_HISTORY + 5);
    expect(a.history.at(-1)).toMatchObject({ kind: "series", seriesId: list.at(-1)!.id });
  });
});
