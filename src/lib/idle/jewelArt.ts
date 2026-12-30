import { mix } from "./brush";
import type { Jewel, JewelKey } from "./jewels";
import { iconOf } from "./sprites";

/**
 * Desenho de cada joia, ponto a ponto. Metal: l claro, m, d escuro. Pedra: h clara, g, s escura e j, a segunda cor.
 * w creme, k tinta, r vermelho. O colar pendura o desenho na corrente; o anel põe ele em cima do aro.
 */
type Art = readonly [metal: string, gem: string, map: string];
const GOLD = "#dfa63e", SILVER = "#b4bccb", BRASS = "#b98a3c", COPPER = "#c8703e", IRON = "#7d8494", BLACK = "#4a4658";
export const ART: Record<JewelKey, Art> = {
  twine: ["#b98d58", "#8a5632", ".mm.mm./mdmmmdm/.mdldm./..mmm../.m.d.m./m..m..d"],
  whistle: [SILVER, "#c8323a", "...ll.../mmmmmmml/mkkmmmmm/mmmmmmm./.mmgmm../..mmm..."],
  button: [IRON, "#4a8ac8", "..gggg../.ghhggs./ghkggkgs/ghggggss/ggkggkss/.gggsss./..ssss.."],
  dogtag: [SILVER, IRON, ".llmmm../.lkkkm../.lmmmm../.lkkmm../.lmmmmll/..mmdllm/....lkkm/....mmmd"],
  key: [BRASS, GOLD, ".mmmm./mlkkmd/mkkkkd/.mllm./..ml../..ml../..mlmm/..ml../..mlmm"],
  cork: [IRON, "#c89a62", ".gggg./hggggs/hgsggs/gggsgs/hsgggs/hggsgs/.ssss."],
  shell: [BRASS, "#e8a08a", "...hh.../.hghghg./hghghghg/ghghghgs/.ghghgs./..ghgs../...ss..."],
  beetle: [BRASS, "#3fae8a", "k..kk..k/.kggggk./..hggs../khhkgssk/..hkgs../khgkgssk/.hgkgs../k.gkss.k"],
  bell: [GOLD, "#c8323a", "...l..../..lmm.../.lmmmd../.lmmmd../.lmmmd../llmmmmdd/...kk.../...gg..."],
  tooth: [IRON, "#c9b48a", "lmmmmd/wwwwwg/.wwwwg/.wwwg./..wwg./..wg../..wg../...g.."],
  locket: [GOLD, "#d85a78", ".ll..mm./lmmmmmmd/lmggggmd/lmghggmd/.mggsmd./..mgmd../...md..."],
  compass: [BRASS, "#d8443a", "..mmmm../.mwwwwd./mwwwggwd/mwwggwwd/mwkkwwwd/mkkwwwwd/.mwwwwd./..dddd.."],
  cowbell: [COPPER, "#8a5632", "...mm.../..m..m../..llmm../.llmmmd./.lmmmmd./lmmmmmdd/dddddddd/...kk..."],
  candle: [BRASS, "#ff9a3c", "...h..../..hg..../..gg..../..kw..../.wwwww../.wwwww../.wwwww../lmmmmmmd"],
  eye: [SILVER, "#3f9ad8", "..wwww../.wwwwww./wwgggwww/wghkkgww/wgkkkgww/wwgggwwm/.wwwwwm./..mmmm.."],
  feather: [SILVER, "#4a4a72", ".....gg./....ggg./...ghgs./..ghgs../.ghggs../.hgss.../.hgs..../l......."],
  claw: [BRASS, "#8a93a8", "..mmmm../.mlmmmd./..hggs../..hggs../...hgs../...hgs../....hs../....s..."],
  rosary: ["#c4cbe0", "#8fe0ff", "...ll.../...lm.../.lllmmm./.lmggmd./...lm.../...lm.../...lm.../...md..."],
  clover: [GOLD, "#4fae5a", ".gg.gg../ghggghg./gggsggs./.gsggs../ghgsghg./gggsggs./.ss.ss../....ss.."],
  spyglass: [BRASS, "#8fd8ff", "......gg/.....ghg/....mlgg/...mmmd./..lmmd../.lkkd.../lmkd..../.md....."],
  hourglass: [BRASS, "#e8b85a", "mmmmmmmm/.wggggw./.wwggww./..wgww../..wwgw../.wwgwww./.wggggw./dddddddd"],
  horn: ["#c9a26a", GOLD, ".....lgg/.....mkg/....lmmd/m..lmmd./gg.lmd../lmmmmd../.mmdd.../..d....."],
  ember: [BLACK, "#ff6a2c", "...h..../..hg.h../..ggg.../.ghggg../gghwhgs./ghwwwgs./gghwhss./.ggsss.."],
  tear: [SILVER, "#6ad0ff", "...h..../...g..../..hgg.../..hgg.../.hwggs../.hwggs../.gggss../..sss..."],
  ruby: [GOLD, "#e02c48", ".hg..gg./hwgggggs/hgggggss/ggggggss/.ggggss./..ggss../...ss..."],
  moon: [SILVER, "#e8e0a0", "..hgg.../.hgg..../hwg...../hgg...../hgg....w/ggg...g./.gggggs./..gsss.."],
  storm: [SILVER, "#5a7af0", "...ll.../..lkkd../..wggw../.wgghgw./wggwhggw/wgghwghw/wggwhggw/.wwwwww."],
  urn: [GOLD, "#5affd0", "..mmmm../...gg.../.llmmmd./lmmggmmd/lmgghgmd/.mmggmd./..mmmd../.lmmmmd."],
  medal: [GOLD, "#3a78c8", ".gr..rg./.grrrrg./..grrg../..llmm../.lmwwmd./.mwwwwd./.lmwwmd./..mddd.."],
  patron: [GOLD, "#48e8c8", "...hh.../..hwwg../.hwggwg./hwgkkgwg/hwgkkgws/.gwggws./..gwws../...gs..."],
  seed: ["#7a4a2c", "#ff4038", "...gg.../..gllg../.gmmmmg./.gmlmmg./ggmmmmgg/.gmmmdg./.ggmmgg./...gg..."],
  copper: [COPPER, COPPER, "..lmmd../.lmmmmd."],
  washer: [IRON, IRON, "..llmm../.lmkkmd./.mmkkdd./..mddd.."],
  bone: ["#d8cba8", "#b8a882", "ww....ww/wwwwwwwg/.wwwwwg./wg....wg"],
  rubber: ["#c85a4a", "#c85a4a", "...lm.../..l..d../...md..."],
  cigar: [GOLD, "#b8283a", "..gggg../.ghmmgs./.gmllms./.ggmmss./..ssss.."],
  nut: [SILVER, SILVER, "..mmmm../.llkkmd./.lkkkkd./.lmkkdd./..mddd.."],
  signet: [GOLD, "#3a5ab8", ".mmmmmm./mlggggmd/mgghhggd/mgghgggd/mlggggmd/.dddddd."],
  rope: ["#c9a26a", "#8a6a3a", "..mdmd../.mdmdmd./..dmdm.."],
  dice: [IRON, "#c4b89a", ".wwwwww./.wkwwkg./.wwwwwg./.wwkwwg./.wkwwkg./.gggggg."],
  thimble: [SILVER, SILVER, "..llmm../.lmkmkd./.mkmkmd./.lmkmkd./lmmmmmmd"],
  ticket: [BRASS, "#e8c060", "gggggggg/ghkkkkgg/.ghhhhg./ghkkkggg/gggggggs"],
  wire: ["#c8a070", COPPER, "l.l.l.l./.m.m.m.m/..mmmm.."],
  wolf: [SILVER, "#7a8296", ".g....g./.gg..gg./.gggggg./gkhggkgs/gghggggs/.gwkkws./..gkks.."],
  mood: [SILVER, "#5ad0c0", "..hggg../.hwhggs./.hhgjjs./.ggjjjs./..sjjs.."],
  gear: [BRASS, BRASS, ".m.mm.m./..lmmd../.mmkkmm./.lmkkmd./..mmmd../.d.dd.d."],
  snake: ["#5a9a4a", "#6ac05a", "...ggg../..ghgkg./..gg.gg./.ggs..r./.gs...../..ggss.."],
  ash: [BLACK, "#8a8a98", "..j.j.../...gg.../..gjsg../.gshjgs./.sggssg./..ssss.."],
  knuckle: [BRASS, BRASS, "ll.ll.ll/mm.mm.mm/mmmmmmmd/.dddddd."],
  mirror: [SILVER, "#a8d8e8", "..hhhh../.hwhkgg./.whkggg./.hhgkgg./.hggkgs./..gggs.."],
  wedding: [GOLD, "#d8dcea", ".lmm.ggg/.l.mgm.s/.m.gd..s/.mdd.gss"],
  comet: [BLACK, "#6ac8ff", ".....hh./....hwwh/...ghwwg/..gghgg./.gg.g.../g..g...."],
  thirst: [BLACK, "#d81c3c", "..gggg../.hwgggs./.hgggss./.gggsss./..wggw../..w..w.."],
  hand: [GOLD, "#c9b48a", "..wwww../.wwkwwg./.wwkwwg./.wwkkkg./.wwwwwg./..gggg.."],
  skull: [IRON, "#d8443a", ".wwwwww./wwwwwwwm/wkkwkkwm/wkgwkgwm/.wwkwwm./.wkwkwm."],
  bull: [IRON, "#8a4a34", "ww....ww/.wggggw./.gkggkg./.gggggs./..hggs../..mkkm../...mm..."],
  trophy: [GOLD, "#d8443a", "g.g..g.g/ggghhggg/lgmggmgd/lmmwwmmd/lmwkkwmd/.mmwwmd."],
  fuse: [BLACK, "#ff7a2c", "......h./.....hg./....kg../..mmm.../.mlmmm../.mmmmd../..mdd..."],
  tide: [SILVER, "#3a9ad8", "...hh.../..hwwg../.hwg.gg./.hgg..g./hgggg..g/ggggggsg/.sssss.."],
  gasp: [SILVER, "#b8f0dc", "..hgg.../.hgggg../.gkgkg../.ggggg../.ggkgg../..gggg../...ss.s./.....s.."],
  choir: [GOLD, "#ffd86a", "l..l..l./m.lml.m./mmmmmmmd/mhgmhgmd/mggmggmd/.dddddd."],
  whirlpool: [BLACK, "#6a5af0", "..gggg../.ghhhgg./gh..hhgg/gh.w.hsg/ggh..hsg/.gghhsg./..ssgg.."],
  dawn: [GOLD, "#ffb84a", "...h..../.h.h.h../..hhh.../hhwwwhh./..www.../.lwwwl../lmmmmmmd/.dddddd."],
  crow: [BLACK, "#ffb02c", "..dddd../.dkkkkd./dkghggkd/dkgkkgkd/.dkkkkd./..dddd.."],
  twins: [GOLD, "#48c8ff", ".hg..jj./hwggjwjj/hggsjjjj/ggssjjjj/.ss..jj."],
  fang: [IRON, "#c9b48a", "lmmmmmmd/.wwwwww./.www.wg./..ww.wg./..wg.g../...g...."],
  eclipse: ["#e0a43a", "#ffb84a", "..hhhh../.hkkkkh./hkkkkkkh/hkkkkkkg/hkkkkkkg/.gkkkkg./..gggg.."],
  serpent: ["#3a9a7a", "#48e0a8", "..gggg../.ghwwgg./.gw..kgg/.gg..gg./.sg..r../..ssgg.."],
};
const SIZE = 18;

export const jewelIcon = (j: Jewel): string => iconOf(`jewel:${j.key}`, SIZE, (g) => {
  const [metal, gem, map] = ART[j.key], rows = map.split("/"), wide = Math.max(...rows.map((r) => r.length));
  const ink: Record<string, string> = { m: metal, l: mix(metal, "#fff3cf", 0.45), d: mix(metal, "#170d2b", 0.42), g: gem, h: mix(gem, "#ffffff", 0.45), s: mix(gem, "#170d2b", 0.4), j: mix(gem, "#ff4a9a", 0.7), w: "#fff3dc", k: "#1c1524", r: "#e8323c" };
  const dot = (x: number, y: number, c: string) => { g.fillStyle = ink[c]; g.fillRect(x, y, 1, 1); };
  if (j.slot === "neck") {
    // corrente em elos, um claro e um escuro, dos ombros até o pingente
    for (let i = 0; i < 8; i++) { const x = 2 + Math.round(5.5 * (1 - Math.cos((i / 7) * (Math.PI / 2)))), c = i % 2 ? "d" : "l"; dot(x, 1 + i, c); dot(SIZE - 1 - x, 1 + i, i % 2 ? "d" : "m"); }
  } else {
    for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) { const r = Math.hypot((x - 5.5) / 5.8, (y - 4.5) / 4.9); if (r <= 1 && r > 0.62) dot(x + 3, y + 7, x + y < 7 ? "l" : x + y > 13 ? "d" : "m"); }
  }
  const x0 = Math.floor((SIZE - wide) / 2), y0 = j.slot === "neck" ? 17 - rows.length : Math.max(1, 9 - rows.length);
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") dot(x0 + x, y0 + y, c); }));
});
