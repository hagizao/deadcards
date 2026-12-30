import type { ForgeGroup } from "./forge";

/** Textos do inventário, da venda e da forja, nas três línguas. Entram em `IDLE` por text.ts. */
export type ForgeText = {
  ore: { /** De onde os dois minérios vêm. */ from: string; iron: string; shard: string; shards: (n: number) => string };
  store: {
    title: (n: number, max: number) => string; pack: (n: number, max: number) => string; tidy: string; tidyHint: string; tidyAsk: (n: number) => string; tidyNone: string; moveAll: (n: number) => string; yes: string; no: string;
    have: (n: number) => string; where: { team: (n: number) => string; bag: (n: number) => string; vault: (n: number) => string }; sell: string; top: string; gone: string; for: (slot: string) => string; everything: string;
  };
  bulk: { open: string; title: string; where: Record<"all" | "bag" | "vault" | "chest", string>; show: string; quick: string; upTo: (tier: string) => string; repeats: string; clear: string; none: string; picked: (n: number) => string; sell: (n: number) => string; scrap: (n: number) => string; hint: string; rare: string; empty: string };
  forge: {
    tab: string; title: string; hint: string; groups: Record<ForgeGroup, string>; make: string; owned: string; full: string; need: string; pick: string; /** Como conseguir cada minério: o caminho principal primeiro. */ ways: { iron: (n: { low: string; high: string; legend: string }) => string[]; shard: (o: { archon: string; oracle: string; ascendant: string; price: string }) => string[] }; get: string; scrap: string; made: string;
    found: (n: number) => string; ready: string; /** Selo das peças de raridade máxima. */ legend: string; shopShard: string;
    /** Peças que o recorde vai abrindo. */ open: (n: number, of: number) => string; next: (at: string) => string; all: string; closed: string; why: string; fresh: (n: number) => string; test: string;
  };
};

export const FORGE_TEXT: Record<"pt" | "en" | "es", ForgeText> = {
  pt: {
    ore: { from: "Vem de desmanchar itens", iron: "Ferro Ixiano", shard: "Estilhaço do Maelstrom", shards: (n) => (n === 1 ? "Estilhaço do Maelstrom" : "Estilhaços do Maelstrom") },
    store: {
      title: (n, m) => `Inventário ${n}/${m}`, pack: (n, m) => `Mochila ${n}/${m}`, tidy: "Guardar e desmanchar repetidos", tidyHint: "Tudo vai para o inventário e, de cada item, fica o mais forte de cada raridade. Trancados e lendários nunca saem.", tidyAsk: (n) => `${n} ${n === 1 ? "repetido vira" : "repetidos viram"}`, tidyNone: "Nenhum repetido. Os itens só vão para o inventário.", moveAll: (n) => `Guardar ${n} no inventário`, yes: "Confirmar", no: "Cancelar",
      have: (n) => `Você tem ${n}`, where: { team: (n) => `${n} no time`, bag: (n) => `${n} na mochila`, vault: (n) => `${n} no inventário` }, sell: "Vender", top: "Nível máximo", gone: "Já saiu", for: (s) => `Guardados: ${s}`, everything: "Tudo guardado",
    },
    bulk: { open: "Vender vários", title: "Vender ou desmanchar", where: { all: "Tudo", bag: "Mochila", vault: "Inventário", chest: "Do baú" }, show: "Mostrar", quick: "Marcar", upTo: (x) => `Até ${x}`, repeats: "Repetidos", clear: "Nenhum", none: "Clique nos itens para marcar.", picked: (n) => `${n} ${n === 1 ? "marcado" : "marcados"}`, sell: (n) => `Vender ${n}`, scrap: (n) => `Desmanchar ${n}`, hint: "Vender paga metade do preço da loja. Desmanchar paga um quarto e dá minério.", rare: "Tem item lendário marcado.", empty: "Nada guardado aqui." },
    forge: {
      tab: "Forja", title: "Forja Ixiana", hint: "Escolha a peça lendária e junte o minério.", groups: { gear: "Armas e roupas", relic: "Relíquias", jewel: "Joias", look: "Cosméticos" }, make: "Forjar", owned: "Já é sua", full: "Inventário cheio", need: "Precisa de", pick: "Escolha uma peça para ver o que ela faz.", ways: {
        iron: (n) => [`Desmanche itens: *todo item dá ferro*.`, `Quanto mais raro, mais ferro: de *${n.low}* num Initiate a *${n.high}* num Ascendant e *${n.legend}* num lendário.`],
        shard: (o) => [`Vença o *chefão da semana*: a primeira vitória dá *1 certo*.`, `Compre na *loja*, quando aparecer no balcão, por ${o.price} almas.`, `Desmanche um item *lendário*: dá *1 certo*.`, `Com sorte, desmanchando Archon (1 em ${o.archon}), Oracle (1 em ${o.oracle}) ou Ascendant (1 em ${o.ascendant}). Item melhorado tem mais chance.`],
      }, get: "Como conseguir", scrap: "Desmanchar itens",
      made: "Forjado! Já está guardado com você.", found: (n) => `Você achou um Estilhaço do Maelstrom! ${n > 3 ? `Agora são ${n}` : `${n} de 3`}.`, ready: "Dá para forjar uma peça lendária.", legend: "Item lendário", shopShard: "Três deles viram, na forja, a peça lendária que você escolher.",
      open: (n, of) => `${n} de ${of} peças lendárias abertas`, next: (at) => `A próxima abre em: ${at}.`, all: "Todas as peças estão abertas.", closed: "Peça fechada", why: "As peças abrem conforme você avança na jornada, em uma ordem sorteada para você.", fresh: (n) => (n === 1 ? "Peça lendária nova na forja" : "Peças lendárias novas na forja"), test: "Testar com as peças fechadas",
    },
  },
  en: {
    ore: { from: "Comes from scrapping items", iron: "Ixian Iron", shard: "Maelstrom Shard", shards: (n) => (n === 1 ? "Maelstrom Shard" : "Maelstrom Shards") },
    store: {
      title: (n, m) => `Inventory ${n}/${m}`, pack: (n, m) => `Backpack ${n}/${m}`, tidy: "Store and scrap duplicates", tidyHint: "Everything goes to the inventory, keeping the strongest of each item in each rarity. Locked and legendary items never leave.", tidyAsk: (n) => `${n} ${n === 1 ? "duplicate becomes" : "duplicates become"}`, tidyNone: "No duplicates. The items just move to the inventory.", moveAll: (n) => `Store ${n} in the inventory`, yes: "Confirm", no: "Cancel",
      have: (n) => `You have ${n}`, where: { team: (n) => `${n} on the team`, bag: (n) => `${n} in the backpack`, vault: (n) => `${n} in the inventory` }, sell: "Sell", top: "Max level", gone: "Already gone", for: (s) => `Stored: ${s}`, everything: "Everything stored",
    },
    bulk: { open: "Sell several", title: "Sell or scrap", where: { all: "All", bag: "Backpack", vault: "Inventory", chest: "From the chest" }, show: "Show", quick: "Mark", upTo: (x) => `Up to ${x}`, repeats: "Duplicates", clear: "None", none: "Click the items to mark them.", picked: (n) => `${n} marked`, sell: (n) => `Sell ${n}`, scrap: (n) => `Scrap ${n}`, hint: "Selling pays half the shop price. Scrapping pays a quarter and gives ore.", rare: "A legendary item is marked.", empty: "Nothing stored here." },
    forge: {
      tab: "Forge", title: "Ixian Forge", hint: "Choose the legendary piece and gather the ore.", groups: { gear: "Weapons and gear", relic: "Relics", jewel: "Jewelry", look: "Cosmetics" }, make: "Forge", owned: "Already yours", full: "Inventory full", need: "Needs", pick: "Choose a piece to see what it does.", ways: {
        iron: (n) => [`Scrap items: *every item gives iron*.`, `The rarer, the more iron: from *${n.low}* for an Initiate to *${n.high}* for an Ascendant and *${n.legend}* for a legendary.`],
        shard: (o) => [`Beat the *boss of the week*: the first win gives *1 for sure*.`, `Buy it at the *shop*, when it is on the counter, for ${o.price} souls.`, `Scrap a *legendary* item: gives *1 for sure*.`, `With luck, by scrapping Archon (1 in ${o.archon}), Oracle (1 in ${o.oracle}) or Ascendant (1 in ${o.ascendant}) items. Upgraded items have better odds.`],
      }, get: "How to get it", scrap: "Scrap items",
      made: "Forged! It is stored with you.", found: (n) => `You found a Maelstrom Shard! ${n > 3 ? `You have ${n} now` : `${n} of 3`}.`, ready: "You can forge a legendary piece.", legend: "Legendary item", shopShard: "Three of them become the legendary piece of your choice at the forge.",
      open: (n, of) => `${n} of ${of} legendary pieces revealed`, next: (at) => `The next one opens at: ${at}.`, all: "Every piece is revealed.", closed: "Sealed piece", why: "Pieces open as you travel further in the journey, in an order drawn for you.", fresh: (n) => (n === 1 ? "New legendary piece in the forge" : "New legendary pieces in the forge"), test: "Test with the pieces sealed",
    },
  },
  es: {
    ore: { from: "Sale de desarmar objetos", iron: "Hierro ixiano", shard: "Esquirla del Maelstrom", shards: (n) => (n === 1 ? "Esquirla del Maelstrom" : "Esquirlas del Maelstrom") },
    store: {
      title: (n, m) => `Inventario ${n}/${m}`, pack: (n, m) => `Mochila ${n}/${m}`, tidy: "Guardar y desarmar repetidos", tidyHint: "Todo va al inventario y de cada objeto queda el más fuerte de cada rareza. Los bloqueados y legendarios nunca salen.", tidyAsk: (n) => `${n} ${n === 1 ? "repetido se vuelve" : "repetidos se vuelven"}`, tidyNone: "No hay repetidos. Los objetos solo van al inventario.", moveAll: (n) => `Guardar ${n} en el inventario`, yes: "Confirmar", no: "Cancelar",
      have: (n) => `Tienes ${n}`, where: { team: (n) => `${n} en el equipo`, bag: (n) => `${n} en la mochila`, vault: (n) => `${n} en el inventario` }, sell: "Vender", top: "Nivel máximo", gone: "Ya salió", for: (s) => `Guardados: ${s}`, everything: "Todo lo guardado",
    },
    bulk: { open: "Vender varios", title: "Vender o desarmar", where: { all: "Todo", bag: "Mochila", vault: "Inventario", chest: "Del cofre" }, show: "Mostrar", quick: "Marcar", upTo: (x) => `Hasta ${x}`, repeats: "Repetidos", clear: "Ninguno", none: "Haz clic en los objetos para marcarlos.", picked: (n) => `${n} ${n === 1 ? "marcado" : "marcados"}`, sell: (n) => `Vender ${n}`, scrap: (n) => `Desarmar ${n}`, hint: "Vender paga la mitad del precio de la tienda. Desarmar paga un cuarto y da mineral.", rare: "Hay un objeto legendario marcado.", empty: "Nada guardado aquí." },
    forge: {
      tab: "Forja", title: "Forja ixiana", hint: "Elige la pieza legendaria y junta el mineral.", groups: { gear: "Armas y ropa", relic: "Reliquias", jewel: "Joyas", look: "Cosméticos" }, make: "Forjar", owned: "Ya es tuya", full: "Inventario lleno", need: "Necesita", pick: "Elige una pieza para ver qué hace.", ways: {
        iron: (n) => [`Desarma objetos: *todo objeto da hierro*.`, `Cuanto más raro, más hierro: de *${n.low}* en un Initiate a *${n.high}* en un Ascendant y *${n.legend}* en un legendario.`],
        shard: (o) => [`Vence al *jefe de la semana*: la primera victoria da *1 seguro*.`, `Cómpralo en la *tienda*, cuando aparezca en el mostrador, por ${o.price} almas.`, `Desarma un objeto *legendario*: da *1 seguro*.`, `Con suerte, desarmando Archon (1 de cada ${o.archon}), Oracle (1 de cada ${o.oracle}) o Ascendant (1 de cada ${o.ascendant}). Un objeto mejorado tiene más probabilidad.`],
      }, get: "Cómo conseguirlo", scrap: "Desarmar objetos",
      made: "¡Forjado! Ya está guardado contigo.", found: (n) => `¡Encontraste una Esquirla del Maelstrom! ${n > 3 ? `Ahora son ${n}` : `${n} de 3`}.`, ready: "Puedes forjar una pieza legendaria.", legend: "Objeto legendario", shopShard: "Tres de ellas se vuelven, en la forja, la pieza legendaria que elijas.",
      open: (n, of) => `${n} de ${of} piezas legendarias abiertas`, next: (at) => `La siguiente se abre en: ${at}.`, all: "Todas las piezas están abiertas.", closed: "Pieza cerrada", why: "Las piezas se abren a medida que avanzas en el viaje, en un orden sorteado para ti.", fresh: (n) => (n === 1 ? "Nueva pieza legendaria en la forja" : "Nuevas piezas legendarias en la forja"), test: "Probar con las piezas cerradas",
    },
  },
};
