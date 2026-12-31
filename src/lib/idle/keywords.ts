/**
 * O dicionário do jogo: as palavras que têm um significado só dele. Dentro de `Rich` (Effect.tsx) cada uma abre uma caixa que explica.
 * `find` é uma expressão regular: casa a palavra inteira, sem ligar para maiúsculas. A ordem importa: a primeira que casar vale.
 */
export type Keyword = { key: string; find: string; name: string; text: string };
/** A força do item, o poder que ele muda e o poder do herói. Ficam fora do dicionário porque "força" aparece em outras frases com outro sentido. */
type Gauge = Record<"might" | "power" | "hero", Keyword>;
export const GAUGES: Record<"pt" | "en" | "es", Gauge> = {
  pt: {
    might: { key: "might", find: "", name: "Força", text: "Quanto a peça é forte. Junta a onda em que ela caiu, a raridade e as melhorias: cada melhoria soma quase 8. Entre duas peças da mesma vaga, a de força maior dá mais dano e vida." },
    power: { key: "power", find: "", name: "Poder", text: "Quanto o poder do herói muda se ele usar esta peça no lugar da atual. Conta o dano, a vida e também o efeito da peça." },
    hero: { key: "hero", find: "", name: "Poder", text: "A força do herói num número só: junta quanto dano ele causa e quanto aguenta. Sobe com nível, itens melhores, melhorias, habilidades da árvore, joias, cosméticos e uma carta com atributos maiores. Use para comparar: quanto maior, mais longe ele chega." },
  },
  en: {
    might: { key: "might", find: "", name: "Strength", text: "How strong the piece is. It combines the wave it dropped on, its rarity and its upgrades: each upgrade adds almost 8. Between two pieces for the same slot, the one with more strength gives more damage and health." },
    power: { key: "power", find: "", name: "Power", text: "How much the hero's power changes if they use this piece instead of the current one. It counts damage, health and the piece's effect." },
    hero: { key: "hero", find: "", name: "Power", text: "The hero's strength in a single number: how much damage they deal and how much they can take. It goes up with levels, better items, upgrades, tree skills, jewels, cosmetics and a card with higher stats. Use it to compare: the higher it is, the farther they go." },
  },
  es: {
    might: { key: "might", find: "", name: "Fuerza", text: "Qué tan fuerte es la pieza. Junta la oleada en que cayó, la rareza y las mejoras: cada mejora suma casi 8. Entre dos piezas del mismo puesto, la de más fuerza da más daño y vida." },
    power: { key: "power", find: "", name: "Poder", text: "Cuánto cambia el poder del héroe si usa esta pieza en lugar de la actual. Cuenta el daño, la vida y también el efecto de la pieza." },
    hero: { key: "hero", find: "", name: "Poder", text: "La fuerza del héroe en un solo número: junta cuánto daño causa y cuánto aguanta. Sube con el nivel, mejores objetos, mejoras, habilidades del árbol, joyas, cosméticos y una carta con atributos más altos. Úsalo para comparar: cuanto mayor, más lejos llega." },
  },
};
const END = "\\p{L}*";
const PT: Keyword[] = [
  { key: "blind", find: `cega${END}`, name: "Cegar", text: "Quem fica cego para onde está: não anda nem ataca até a luz passar. Em chefão dura bem menos." },
  { key: "stun", find: `atord${END}`, name: "Atordoar", text: "Quem é atordoado fica parado: não anda, não ataca e perde o golpe que preparava. Em chefão dura bem menos." },
  { key: "weak", find: `enfraque${END}`, name: "Enfraquecer", text: "O inimigo enfraquecido causa 60% menos dano enquanto durar." },
  { key: "rabbit", find: "coelhos?", name: "Virar coelho", text: "O inimigo fica parado e indefeso até voltar ao normal. Chefão não vira coelho: ele só fica enfraquecido." },
  { key: "burn", find: `queima${END}|queimando`, name: "Queimar", text: "Dano que não sai de uma vez: vai caindo um pouco por segundo, durante 3 segundos." },
  { key: "mark", find: "marcas?|marcad[oa]s?", name: "Marcar", text: "O inimigo marcado leva mais dano de todo o time até cair. As marcas se somam, até 24%." },
  { key: "taunt", find: "provoca[mr]?", name: "Provocar", text: "Obriga os inimigos a atacarem este herói, mesmo os que caçam quem está atrás." },
  { key: "shield", find: "escudos?", name: "Escudo", text: "Leva o dano no lugar da vida até acabar. Aparece como uma faixa por cima da barra de vida." },
  { key: "crit", find: "críticos?", name: "Crítico", text: "Golpe certeiro, que bate mais forte. A chance vem da MIR da carta e do equipamento." },
  { key: "dodge", find: "esquiv(?:a|as|ar|e)", name: "Esquiva", text: "O golpe passa sem acertar. A chance vem do MOV da carta e do equipamento." },
  { key: "ult", find: "ults?", name: "Ult", text: "A habilidade mais forte do herói, diferente em cada um. Carrega com o tempo e sai sozinha." },
  { key: "immortal", find: "imortal", name: "Imortal", text: "A vida não desce, seja qual for o golpe, até o tempo acabar." },
  { key: "low", find: "pouca vida", name: "Pouca vida", text: "Abaixo de 35% da vida." },
  { key: "urn", find: "urna", name: "Urna", text: "Cada inimigo que o time derruba solta almas nela. Enche a cada 8." },
  { key: "pack", find: "bandos?|grupos? de inimigos", name: "Bando", text: "Os inimigos de uma onda chegam em grupos, um depois do outro." },
  { key: "boss", find: "chefão|chefões", name: "Chefão", text: "O inimigo enorme que fecha cada trecho do local. Demora a cair, muda de golpe no meio da luta e deixa os melhores itens." },
  { key: "care", find: "força de cura", name: "Força de cura", text: "Quanto o herói cura e protege. Vem do SUP da carta." },
  { key: "iron", find: "ferro ixiano", name: "Ferro Ixiano", text: "Minério que sai de todo item desmanchado. Serve para forjar peças lendárias." },
  { key: "shard", find: "estilhaços? do maelstrom", name: "Estilhaço do Maelstrom", text: "Cristal raro. Três deles, com Ferro Ixiano, viram a peça lendária que você escolher na Forja." },
];
const EN: Keyword[] = [
  { key: "blind", find: "blind(?:s|ed)?", name: "Blind", text: "Blinded enemies stop where they are: they don't move or attack until the light fades. Much shorter on bosses." },
  { key: "stun", find: "stun(?:s|ned)?", name: "Stun", text: "Whoever is stunned stands still: no moving, no attacking, and the blow being prepared is lost. Much shorter on bosses." },
  { key: "weak", find: "weaken(?:s|ed)?", name: "Weaken", text: "A weakened enemy deals 60% less damage while it lasts." },
  { key: "rabbit", find: "rabbits?", name: "Turn into a rabbit", text: "The enemy stands helpless until it turns back. Bosses don't become rabbits: they are only weakened." },
  { key: "burn", find: "burn(?:s|ing)?", name: "Burn", text: "Damage that doesn't land all at once: it ticks away for 3 seconds." },
  { key: "mark", find: "marks?|marked", name: "Mark", text: "A marked enemy takes more damage from the whole team until it falls. Marks add up, to 24%." },
  { key: "taunt", find: "taunt(?:s|ed)?", name: "Taunt", text: "Forces enemies to attack this hero, even the ones hunting the back line." },
  { key: "shield", find: "shields?", name: "Shield", text: "Takes damage in place of health until it runs out. It shows as a band over the health bar." },
  { key: "crit", find: "crit(?:s|ical hit)?", name: "Crit", text: "A precise blow that hits harder. The chance comes from the card's AIM and from gear." },
  { key: "dodge", find: "dodges?", name: "Dodge", text: "The blow misses. The chance comes from the card's MOV and from gear." },
  { key: "ult", find: "ults?", name: "Ult", text: "The hero's strongest ability, different for each one. It charges over time and fires by itself." },
  { key: "immortal", find: "immortal", name: "Immortal", text: "Health can't go down, whatever the blow, until time runs out." },
  { key: "low", find: "low health|low on health", name: "Low health", text: "Below 35% health." },
  { key: "urn", find: "urn", name: "Urn", text: "Each enemy the team takes down drops souls into it. It fills every 8." },
  { key: "pack", find: "packs?|groups? of enemies", name: "Pack", text: "The enemies of a wave arrive in groups, one after another." },
  { key: "boss", find: "boss|bosses", name: "Boss", text: "The huge enemy that closes each stretch of a place. It takes long to fall, changes its blows mid-fight and leaves the best items." },
  { key: "care", find: "healing power", name: "Healing power", text: "How much the hero heals and protects. It comes from the card's SUP." },
  { key: "iron", find: "ixian iron", name: "Ixian Iron", text: "Ore from every scrapped item. Used to forge legendary pieces." },
  { key: "shard", find: "maelstrom shards?", name: "Maelstrom Shard", text: "A rare crystal. Three of them plus Ixian Iron become the legendary piece you choose at the Forge." },
];
const ES: Keyword[] = [
  { key: "blind", find: `ciega${END}`, name: "Cegar", text: "Quien queda ciego se detiene: no anda ni ataca hasta que pasa la luz. En jefes dura mucho menos." },
  { key: "stun", find: `aturd${END}`, name: "Aturdir", text: "Quien queda aturdido no anda, no ataca y pierde el golpe que preparaba. En jefes dura mucho menos." },
  { key: "weak", find: `debilita${END}`, name: "Debilitar", text: "El enemigo debilitado hace un 60% menos de daño mientras dure." },
  { key: "rabbit", find: "conejos?", name: "Volverse conejo", text: "El enemigo queda quieto e indefenso hasta volver a la normalidad. Los jefes no se vuelven conejo: solo quedan debilitados." },
  { key: "burn", find: `quema${END}|quemando`, name: "Quemar", text: "Daño que no sale de una vez: cae un poco por segundo, durante 3 segundos." },
  { key: "mark", find: "marcas?|marcad[oa]s?", name: "Marcar", text: "El enemigo marcado recibe más daño de todo el equipo hasta caer. Las marcas se suman, hasta el 24%." },
  { key: "taunt", find: "provoca[nr]?", name: "Provocar", text: "Obliga a los enemigos a atacar a este héroe, incluso a los que cazan a quien está atrás." },
  { key: "shield", find: "escudos?", name: "Escudo", text: "Recibe el daño en lugar de la vida hasta agotarse. Se ve como una franja sobre la barra de vida." },
  { key: "crit", find: "críticos?", name: "Crítico", text: "Golpe certero que pega más fuerte. La probabilidad viene de la PUN de la carta y del equipo." },
  { key: "dodge", find: "esquiv(?:a|as|ar)", name: "Esquiva", text: "El golpe pasa sin acertar. La probabilidad viene del MOV de la carta y del equipo." },
  { key: "ult", find: "ultis?", name: "Ulti", text: "La habilidad más fuerte del héroe, distinta en cada uno. Se carga con el tiempo y sale sola." },
  { key: "immortal", find: "inmortal", name: "Inmortal", text: "La vida no baja, sea cual sea el golpe, hasta que acabe el tiempo." },
  { key: "low", find: "poca vida", name: "Poca vida", text: "Por debajo del 35% de la vida." },
  { key: "urn", find: "urna", name: "Urna", text: "Cada enemigo que el equipo derriba suelta almas en ella. Se llena cada 8." },
  { key: "pack", find: "grupos?(?: de enemigos)?", name: "Grupo", text: "Los enemigos de una oleada llegan en grupos, uno tras otro." },
  { key: "boss", find: "jefes?", name: "Jefe", text: "El enemigo enorme que cierra cada tramo del lugar. Tarda en caer, cambia de golpe a mitad de la pelea y deja los mejores objetos." },
  { key: "care", find: "fuerza de curación", name: "Fuerza de curación", text: "Cuánto cura y protege el héroe. Viene del SOP de la carta." },
  { key: "iron", find: "hierro ixiano", name: "Hierro Ixiano", text: "Mineral que sale de todo objeto desarmado. Sirve para forjar piezas legendarias." },
  { key: "shard", find: "esquirlas? del maelstrom|fragmentos? del maelstrom", name: "Esquirla del Maelstrom", text: "Cristal raro. Tres de ellos, con Hierro Ixiano, se vuelven la pieza legendaria que elijas en la Forja." },
];
export const KEYWORDS: Record<"pt" | "en" | "es", Keyword[]> = { pt: PT, en: EN, es: ES };

const edges = (find: string) => `(?<![\\p{L}\\d])(?:${find})(?![\\p{L}\\d])`;
const ready = new Map<Keyword[], { any: RegExp; each: [RegExp, Keyword][] }>();
const compiled = (list: Keyword[]) => {
  let r = ready.get(list);
  if (!r) ready.set(list, (r = { any: new RegExp(edges(list.map((k) => k.find).join("|")), "giu"), each: list.map((k) => [new RegExp(`^(?:${k.find})$`, "iu"), k]) }));
  return r;
};
export type Bit = { text: string; strong: boolean; word?: Keyword };
/** Parte um texto nos trechos em destaque (entre asteriscos) e nas palavras do dicionário. Cada palavra só abre caixa na primeira vez em que aparece. */
export function bits(text: string, list: Keyword[]): Bit[] {
  const { any, each } = compiled(list), seen = new Set<string>();
  return text.split("*").flatMap((part, i): Bit[] => {
    const strong = i % 2 === 1, out: Bit[] = []; let from = 0;
    for (const m of part.matchAll(any)) {
      const word = each.find(([re]) => re.test(m[0]))?.[1];
      if (!word || seen.has(word.key)) continue;
      seen.add(word.key);
      if (m.index > from) out.push({ text: part.slice(from, m.index), strong });
      out.push({ text: m[0], strong, word }); from = m.index + m[0].length;
    }
    if (from < part.length) out.push({ text: part.slice(from), strong });
    return out;
  });
}
