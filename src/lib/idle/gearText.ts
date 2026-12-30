import { LEGEND_N, PIANO_HIT, RELIC_N, STACK_MAX, type PieceKey, type RelicKey, type SetKey, type Slot } from "./items";
import { GIFT_N, type Gift } from "./powers";

/** Textos do equipamento e das relíquias, nas três línguas. Entram em `IDLE` por text.ts. O que fica entre asteriscos sai em destaque (`Rich`, em Effect.tsx). */
type Names = readonly [string, string, string, string, string, string];
export type GearText = {
  slots: Record<Slot, string>; sets: Record<SetKey, string>; /** Habilidades com regra própria na luta. */ gifts: Record<Gift, string>;
  /** Um nome por raridade, de Initiate a lendário. */ pieces: Record<SetKey, Record<Exclude<Slot, "relic">, Names>>;
  /** Os nomes do Deadlock ficam em inglês nas três línguas. */ relics: Record<RelicKey, string>; /** Só as que têm regra própria; o texto das outras sai de effects.ts. */ relicText: Record<keyof typeof RELIC_N, string>; legendText: Record<PieceKey, string>;
  /** Dentro do jogo a raridade máxima se chama lendário; as cartas do site continuam com Eternus. */ tier: (r: { key: string; name: string }) => string;
  /** O título da caixa de efeito. */ effect: { relic: string; legend: string; piece: string };
};

const RELIC_NAMES = {
  healingRite: "Healing Rite", monsterRounds: "Monster Rounds", restorativeShot: "Restorative Shot", mysticBurst: "Mystic Burst", luckyShot: "Lucky Shot", headhunter: "Headhunter", piano: "Mystical Piano", siphonBullets: "Siphon Bullets", leech: "Leech", unstoppable: "Unstoppable",
  cheatDeath: "Cheat Death", echoShard: "Echo Shard", sacrifice: "Cultist Sacrifice", goose: "Golden Goose Egg", rejuvenator: "Rejuvenator",
  extraRegen: "Extra Regen", highVelocity: "High-Velocity Rounds", rustedBarrel: "Rusted Barrel", spiritStrike: "Spirit Strike", guardianWard: "Guardian Ward", rebuttal: "Rebuttal", fleetfoot: "Fleetfoot", coldFront: "Cold Front", suppressor: "Suppressor",
  toxicBullets: "Toxic Bullets", healingTempo: "Healing Tempo", veilWalker: "Veil Walker", knockdown: "Knockdown", etherealShift: "Ethereal Shift", inhibitor: "Inhibitor", vampiricBurst: "Vampiric Burst", berserker: "Berserker", curse: "Curse", vortexWeb: "Vortex Web",
};
const pct = (lang: string, n: number) => n.toLocaleString(lang, { style: "percent", maximumFractionDigits: 1 });
const PT = (n: number) => pct("pt-BR", n), EN = (n: number) => pct("en", n), ES = (n: number) => pct("es", n);
const R = RELIC_N, L = LEGEND_N, GOOSE = STACK_MAX.goose!, EATEN = STACK_MAX.sacrifice!;

export const GEAR_TEXT: Record<"pt" | "en" | "es", GearText> = {
  pt: {
    slots: { weapon: "Arma", head: "Cabeça", chest: "Peito", boots: "Botas", relic: "Relíquia" },
    sets: { baxter: "Sociedade Baxter", rats: "Ratos de Túnel", coven: "Coven Municipal" },
    gifts: { eye: "Todo *6º ataque* acerta o olho: *crítico garantido*.", cover: `Segura *${PT(GIFT_N.cover)} do dano* que os outros heróis levam.`, urn: `Abates enchem uma urna; cheia, ela *cura o time em ${PT(GIFT_N.urn)} da vida*.` },
    pieces: {
      baxter: { weapon: ["Estilingue", "Arco Curto", "Arco de Caça", "Besta", "Arco Composto", "Arco da Primeira Caçada"], head: ["Boina", "Quepe da Ordem", "Chapéu de Caçador", "Cartola", "Elmo de Cavaleiro", "Olho do Caçador"], chest: ["Colete de Lã", "Jaqueta de Couro", "Casaco da Ordem", "Sobretudo", "Peitoral de Aço", "Manto do Grão-Mestre"], boots: ["Sapatos Gastos", "Polainas", "Botas de Trilha", "Botas de Montaria", "Grevas", "Botas do Rastro Eterno"] },
      rats: { weapon: ["Pá Enferrujada", "Chave Inglesa", "Picareta", "Marreta", "Britadeira", "Quebra-Túnel"], head: ["Gorro", "Bandana", "Capacete com Lanterna", "Óculos de Maquinista", "Escafandro", "Lanterna do Fundo do Poço"], chest: ["Macacão", "Colete de Bolsos", "Casaco de Contrabando", "Colete Blindado", "Armadura de Sucata", "Couraça de Trilho"], boots: ["Chinelos", "Botinas", "Botas de Esgoto", "Botas de Ferro", "Botas a Vapor", "Botas do Último Trem"] },
      coven: { weapon: ["Colher de Pau", "Varinha", "Vassoura Encantada", "Cajado com Lampião", "Foice da Lua", "Vassoura da Meia-Noite"], head: ["Lenço", "Capuz", "Chapéu do Coven", "Tiara de Prata", "Máscara de Corvo", "Coroa da Lua Cheia"], chest: ["Avental", "Xale", "Uniforme Municipal", "Manto Estrelado", "Corpete de Ossos", "Vestido de Cinzas"], boots: ["Tamancos", "Sapatilhas", "Galochas", "Botas de Salto", "Botas Aladas", "Galochas do Dilúvio"] },
    },
    relics: { ...RELIC_NAMES, crowFeather: "Pena de Corvo" },
    relicText: {
      healingRite: `Cada onda começa *curando ${PT(R.healingRite)} da vida* do herói.`, monsterRounds: `*${PT(R.monsterRounds)} mais dano* em todo inimigo que não é chefão.`, restorativeShot: `Todo *8º ataque* recupera *${PT(R.restorativeShot)} da vida*.`, mysticBurst: `A ult fica *${PT(R.mysticBurst)} mais forte*.`,
      luckyShot: `*${PT(R.luckyShot)} de chance* de cada ataque causar o *dobro do dano*.`, headhunter: `Críticos batem *${PT(R.headhunter)} mais forte* e recuperam um pouco de vida.`, crowFeather: `Esquiva mais, e cada esquiva solta *corvos em até 3 inimigos*, com ${PT(R.crowFeather)} do dano do herói.`,
      piano: `A cada *${R.piano / 10} segundos* um *piano cai* em todos: causa ${PT(PIANO_HIT)} do dano do herói e *atordoa*.`, siphonBullets: `Cada ataque arranca também *${PT(R.siphonBullets)} da vida máxima* do alvo. Em chefão, um décimo disso.`,
      leech: `*${PT(R.leech)} de todo o dano* que o herói causa volta como vida.`, unstoppable: `*Nada atordoa* o herói, e ele leva *${PT(R.unstoppable)} menos dano*.`,
      cheatDeath: `Segura o golpe fatal e fica *imortal por ${R.cheatDeath / 10} segundos*. Uma vez por run.`, echoShard: "A cada duas ults, a segunda *sai duas vezes*.", sacrifice: `Devora o inimigo mais fraco de cada onda. Cada um dá *${PT(R.sacrifice)} mais dano*, até *${PT(R.sacrifice * EATEN)}*.`,
      goose: `O ovo cresce a cada onda: *${PT(R.goose)} mais dano* por onda, até *${PT(R.goose * GOOSE)}* na ${GOOSE}ª.`, rejuvenator: `*Revive o primeiro herói* que cair, com ${PT(R.rejuvenator)} da vida. Uma vez por run.`,
    },
    legendText: {
      "baxter:weapon": `Todo *4º ataque* atravessa *todos os inimigos*, com ${PT(L["baxter:weapon"])} do dano.`, "rats:weapon": `Cada golpe seguido no mesmo alvo bate *${PT(L["rats:weapon"])} mais forte*, até *30%*.`, "coven:weapon": `Depois da ult, o herói ataca *40% mais rápido por ${L["coven:weapon"] / 10} segundos*.`,
      "baxter:head": `Os críticos ganham *${PT(L["baxter:head"])} mais dano*.`, "rats:head": `A luz *cega cada bando que chega* por 1,5 segundo.`, "coven:head": `Cada inimigo que o herói derruba devolve *${PT(L["coven:head"])} da ult*.`,
      "baxter:chest": `Começa cada onda com um *escudo de ${PT(L["baxter:chest"])} da vida*.`, "rats:chest": `Quem bate no herói *leva de volta ${PT(L["rats:chest"])}* do dano dele.`, "coven:chest": `Com menos de 35% da vida, leva *${PT(L["coven:chest"])} menos dano*.`,
      "baxter:boots": `Cada esquiva devolve *${PT(L["baxter:boots"])} da ult*.`, "rats:boots": "Se cair, volta para a luta na *metade do tempo*.", "coven:boots": `Cada esquiva *cura ${PT(L["coven:boots"])} da vida*.`,
    },
    tier: (r) => (r.key === "eternus" ? "Lendário" : r.name), effect: { relic: "Efeito da relíquia", legend: "Poder lendário", piece: "Habilidade" },
  },
  en: {
    slots: { weapon: "Weapon", head: "Head", chest: "Chest", boots: "Boots", relic: "Relic" },
    sets: { baxter: "Baxter Society", rats: "Tunnel Rats", coven: "Municipal Coven" },
    gifts: { eye: "Every *6th attack* hits the eye: *guaranteed crit*.", cover: `Takes *${EN(GIFT_N.cover)} of the damage* dealt to the other heroes.`, urn: `Kills fill an urn; once full, it *heals the team for ${EN(GIFT_N.urn)} of health*.` },
    pieces: {
      baxter: { weapon: ["Slingshot", "Short Bow", "Hunting Bow", "Crossbow", "Compound Bow", "Bow of the First Hunt"], head: ["Flat Cap", "Order Cap", "Hunter's Hat", "Top Hat", "Knight's Helm", "Hunter's Eye"], chest: ["Wool Vest", "Leather Jacket", "Order Coat", "Overcoat", "Steel Breastplate", "Grand Master's Mantle"], boots: ["Worn Shoes", "Spats", "Trail Boots", "Riding Boots", "Greaves", "Boots of the Endless Trail"] },
      rats: { weapon: ["Rusty Shovel", "Wrench", "Pickaxe", "Sledgehammer", "Jackhammer", "Tunnel Breaker"], head: ["Beanie", "Bandana", "Lamp Helmet", "Engineer's Goggles", "Diving Helmet", "Lamp from the Pit"], chest: ["Overalls", "Pocket Vest", "Smuggler's Coat", "Armored Vest", "Scrap Armor", "Rail Cuirass"], boots: ["Flip-Flops", "Work Boots", "Sewer Boots", "Iron Boots", "Steam Boots", "Last Train Boots"] },
      coven: { weapon: ["Wooden Spoon", "Wand", "Enchanted Broom", "Lantern Staff", "Moon Scythe", "Midnight Broom"], head: ["Headscarf", "Hood", "Coven Hat", "Silver Tiara", "Crow Mask", "Full Moon Crown"], chest: ["Apron", "Shawl", "City Uniform", "Starry Mantle", "Bone Corset", "Dress of Ashes"], boots: ["Clogs", "Slippers", "Galoshes", "Heeled Boots", "Winged Boots", "Galoshes of the Flood"] },
    },
    relics: { ...RELIC_NAMES, crowFeather: "Crow Feather" },
    relicText: {
      healingRite: `Each wave starts by *healing ${EN(R.healingRite)} of the hero's health*.`, monsterRounds: `*${EN(R.monsterRounds)} more damage* to every enemy that isn't a boss.`, restorativeShot: `Every *8th attack* restores *${EN(R.restorativeShot)} health*.`, mysticBurst: `The ult is *${EN(R.mysticBurst)} stronger*.`,
      luckyShot: `*${EN(R.luckyShot)} chance* for each attack to deal *double damage*.`, headhunter: `Crits hit *${EN(R.headhunter)} harder* and restore a little health.`, crowFeather: `Dodges more, and each dodge sends *crows at up to 3 enemies*, for ${EN(R.crowFeather)} of the hero's damage.`,
      piano: `Every *${R.piano / 10} seconds* a *piano drops* on everyone: deals ${EN(PIANO_HIT)} of the hero's damage and *stuns*.`, siphonBullets: `Each attack also rips away *${EN(R.siphonBullets)} of the target's max health*. A tenth of that on bosses.`,
      leech: `*${EN(R.leech)} of all damage* the hero deals comes back as health.`, unstoppable: `*Nothing stuns* the hero, who takes *${EN(R.unstoppable)} less damage*.`,
      cheatDeath: `Stops a lethal blow and turns *immortal for ${R.cheatDeath / 10} seconds*. Once per run.`, echoShard: "Every second ult is *cast twice*.", sacrifice: `Devours the weakest enemy of each wave. Each one gives *${EN(R.sacrifice)} more damage*, up to *${EN(R.sacrifice * EATEN)}*.`,
      goose: `The egg grows every wave: *${EN(R.goose)} more damage* per wave, up to *${EN(R.goose * GOOSE)}* after ${GOOSE}.`, rejuvenator: `*Revives the first hero* to fall, with ${EN(R.rejuvenator)} health. Once per run.`,
    },
    legendText: {
      "baxter:weapon": `Every *4th attack* goes through *every enemy*, for ${EN(L["baxter:weapon"])} of the damage.`, "rats:weapon": `Each hit in a row on the same target lands *${EN(L["rats:weapon"])} harder*, up to *30%*.`, "coven:weapon": `After the ult, the hero attacks *40% faster for ${L["coven:weapon"] / 10} seconds*.`,
      "baxter:head": `Crits deal *${EN(L["baxter:head"])} more damage*.`, "rats:head": `The light *blinds every pack that arrives* for 1.5 seconds.`, "coven:head": `Each enemy the hero takes down gives back *${EN(L["coven:head"])} of the ult*.`,
      "baxter:chest": `Starts each wave with a *shield worth ${EN(L["baxter:chest"])} of health*.`, "rats:chest": `Whoever hits the hero *takes back ${EN(L["rats:chest"])}* of the hero's damage.`, "coven:chest": `Below 35% health, takes *${EN(L["coven:chest"])} less damage*.`,
      "baxter:boots": `Each dodge gives back *${EN(L["baxter:boots"])} of the ult*.`, "rats:boots": "After falling, returns to the fight in *half the time*.", "coven:boots": `Each dodge *heals ${EN(L["coven:boots"])} of health*.`,
    },
    tier: (r) => (r.key === "eternus" ? "Legendary" : r.name), effect: { relic: "Relic effect", legend: "Legendary power", piece: "Ability" },
  },
  es: {
    slots: { weapon: "Arma", head: "Cabeza", chest: "Pecho", boots: "Botas", relic: "Reliquia" },
    sets: { baxter: "Sociedad Baxter", rats: "Ratas de Túnel", coven: "Coven Municipal" },
    gifts: { eye: "Cada *6.º ataque* da en el ojo: *crítico garantizado*.", cover: `Aguanta el *${ES(GIFT_N.cover)} del daño* que reciben los otros héroes.`, urn: `Las bajas llenan una urna; al llenarse, *cura al equipo el ${ES(GIFT_N.urn)} de la vida*.` },
    pieces: {
      baxter: { weapon: ["Tirachinas", "Arco Corto", "Arco de Caza", "Ballesta", "Arco Compuesto", "Arco de la Primera Cacería"], head: ["Boina", "Quepis de la Orden", "Sombrero de Cazador", "Sombrero de Copa", "Yelmo de Caballero", "Ojo del Cazador"], chest: ["Chaleco de Lana", "Chaqueta de Cuero", "Abrigo de la Orden", "Sobretodo", "Peto de Acero", "Manto del Gran Maestre"], boots: ["Zapatos Gastados", "Polainas", "Botas de Sendero", "Botas de Montar", "Grebas", "Botas del Rastro Eterno"] },
      rats: { weapon: ["Pala Oxidada", "Llave Inglesa", "Pico", "Mazo", "Martillo Neumático", "Rompetúneles"], head: ["Gorro", "Bandana", "Casco con Linterna", "Gafas de Maquinista", "Escafandra", "Linterna del Fondo del Pozo"], chest: ["Overol", "Chaleco de Bolsillos", "Abrigo de Contrabando", "Chaleco Blindado", "Armadura de Chatarra", "Coraza de Riel"], boots: ["Chanclas", "Botines", "Botas de Alcantarilla", "Botas de Hierro", "Botas a Vapor", "Botas del Último Tren"] },
      coven: { weapon: ["Cuchara de Madera", "Varita", "Escoba Encantada", "Bastón con Farol", "Guadaña de la Luna", "Escoba de Medianoche"], head: ["Pañuelo", "Capucha", "Sombrero del Coven", "Tiara de Plata", "Máscara de Cuervo", "Corona de Luna Llena"], chest: ["Delantal", "Chal", "Uniforme Municipal", "Manto Estrellado", "Corsé de Huesos", "Vestido de Cenizas"], boots: ["Zuecos", "Zapatillas", "Chanclos", "Botas de Tacón", "Botas Aladas", "Chanclos del Diluvio"] },
    },
    relics: { ...RELIC_NAMES, crowFeather: "Pluma de Cuervo" },
    relicText: {
      healingRite: `Cada oleada empieza *curando el ${ES(R.healingRite)} de la vida* del héroe.`, monsterRounds: `*${ES(R.monsterRounds)} más de daño* a todo enemigo que no sea jefe.`, restorativeShot: `Cada *8.º ataque* recupera el *${ES(R.restorativeShot)} de la vida*.`, mysticBurst: `La ulti es un *${ES(R.mysticBurst)} más fuerte*.`,
      luckyShot: `*${ES(R.luckyShot)} de probabilidad* de que cada ataque haga el *doble de daño*.`, headhunter: `Los críticos pegan un *${ES(R.headhunter)} más fuerte* y recuperan un poco de vida.`, crowFeather: `Esquiva más, y cada esquiva lanza *cuervos a hasta 3 enemigos*, con el ${ES(R.crowFeather)} del daño del héroe.`,
      piano: `Cada *${R.piano / 10} segundos* un *piano cae* sobre todos: hace el ${ES(PIANO_HIT)} del daño del héroe y *aturde*.`, siphonBullets: `Cada ataque arranca también el *${ES(R.siphonBullets)} de la vida máxima* del objetivo. En jefes, una décima parte.`,
      leech: `El *${ES(R.leech)} de todo el daño* que hace el héroe vuelve como vida.`, unstoppable: `*Nada aturde* al héroe, y recibe un *${ES(R.unstoppable)} menos de daño*.`,
      cheatDeath: `Detiene el golpe mortal y queda *inmortal durante ${R.cheatDeath / 10} segundos*. Una vez por run.`, echoShard: "Cada segunda ulti *sale dos veces*.", sacrifice: `Devora al enemigo más débil de cada oleada. Cada uno da *${ES(R.sacrifice)} más de daño*, hasta *${ES(R.sacrifice * EATEN)}*.`,
      goose: `El huevo crece en cada oleada: *${ES(R.goose)} más de daño* por oleada, hasta *${ES(R.goose * GOOSE)}* en la ${GOOSE}.`, rejuvenator: `*Revive al primer héroe* que caiga, con el ${ES(R.rejuvenator)} de la vida. Una vez por run.`,
    },
    legendText: {
      "baxter:weapon": `Cada *4.º ataque* atraviesa a *todos los enemigos*, con el ${ES(L["baxter:weapon"])} del daño.`, "rats:weapon": `Cada golpe seguido al mismo objetivo pega un *${ES(L["rats:weapon"])} más fuerte*, hasta el *30%*.`, "coven:weapon": `Después de la ulti, el héroe ataca un *40% más rápido durante ${L["coven:weapon"] / 10} segundos*.`,
      "baxter:head": `Los críticos ganan un *${ES(L["baxter:head"])} más de daño*.`, "rats:head": `La luz *ciega a cada grupo que llega* durante 1,5 segundos.`, "coven:head": `Cada enemigo que el héroe derriba devuelve el *${ES(L["coven:head"])} de la ulti*.`,
      "baxter:chest": `Empieza cada oleada con un *escudo del ${ES(L["baxter:chest"])} de la vida*.`, "rats:chest": `Quien golpea al héroe *recibe de vuelta el ${ES(L["rats:chest"])}* del daño de él.`, "coven:chest": `Con menos del 35% de la vida, recibe un *${ES(L["coven:chest"])} menos de daño*.`,
      "baxter:boots": `Cada esquiva devuelve el *${ES(L["baxter:boots"])} de la ulti*.`, "rats:boots": "Si cae, vuelve a la pelea en la *mitad del tiempo*.", "coven:boots": `Cada esquiva *cura el ${ES(L["coven:boots"])} de la vida*.`,
    },
    tier: (r) => (r.key === "eternus" ? "Legendario" : r.name), effect: { relic: "Efecto de la reliquia", legend: "Poder legendario", piece: "Habilidad" },
  },
};
