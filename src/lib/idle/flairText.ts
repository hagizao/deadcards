import type { FlairId, FlairKind } from "./flair";
import type { Title } from "./front";
import type { Mark } from "./goals";

/** Textos do perfil montado no jogo: peças, títulos, a tela de personalizar e a vitrine. Entram em `IDLE` por text.ts. Títulos sem gênero, porque valem para qualquer pessoa. */
export type StudioTab = FlairKind | "title" | "marks";
export type FlairText = {
  flair: Record<FlairId, string>; titles: Record<Title, string>; earn: Record<Title, string>; /** O que cada conquista conta, sem o número. */ marks: Record<Mark, string>;
  studio: {
    open: string; title: string; tabs: Record<StudioTab, string>; hint: Record<StudioTab, string>; using: string; yours: string; locked: string; owned: (n: number, of: number) => string;
    place: (name: string) => string; drop: string; forge: string; make: string; cost: (shards: string, iron: string) => string; view: string; guest: string; saved: string; found: string; again: string;
  };
  show: { title: string; record: string; level: string; play: string; edit: string; invite: string; inviteText: string; start: string; scene: (place: string) => string };
};

const PT: FlairText = {
  marks: { wave: "Ondas vencidas na jornada", level: "Maior nível", bosses: "Chefões derrotados", kills: "Inimigos abatidos", items: "Itens achados", looks: "Cosméticos", jewels: "Joias", chests: "Baús abertos", contracts: "Contratos cumpridos" },
  flair: {
    "bg:roof": "Telhados ao Entardecer", "bg:snow": "Neve no Parque", "bg:aurora": "Aurora sobre a Ponte", "bg:maelstrom": "Olho do Maelstrom",
    "fx:dust": "Poeira de Palco", "fx:leaves": "Folhas de Outono", "fx:rain": "Chuva Fina", "fx:snowfall": "Nevasca", "fx:embers": "Brasas", "fx:petals": "Pétalas", "fx:bats": "Revoada de Morcegos", "fx:souls": "Almas em Volta", "fx:storm": "Tempestade", "fx:ravens": "Bando de Corvos",
    "frame:wood": "Madeira", "frame:film": "Rolo de Filme", "frame:brass": "Latão", "frame:bulbs": "Luzes de Camarim", "frame:vine": "Trepadeira", "frame:cogs": "Engrenagens", "frame:bone": "Ossos", "frame:glass": "Vitral", "frame:crown": "Coroa", "frame:kraken": "Tentáculos",
  },
  titles: { sewer: "Terror dos Esgotos", square: "Letreiro da Broadway", station: "Última Estação", theater: "Bis no Teatro", chinatown: "Lenda de Chinatown", lot: "Pesadelo de Jersey", avenue: "Juízo da Avenida", docks: "Maré Alta", cemetery: "Insônia da Lich", maelstrom: "Coração do Maelstrom", hunt: "Caça à Coroa", veteran: "Mãos Calejadas", legend: "Lenda Viva", reborn: "De Volta à Semente", kills: "Tempestade de Golpes", bosses: "Pavor dos Chefões", chests: "Faro para Tesouro", contracts: "Palavra Cumprida", looks: "Guarda-Roupa Cheio", jewels: "Porta-Joias" },
  earn: { sewer: "Vença o chefão do local 1", square: "Vença o chefão do local 2", station: "Vença o chefão do local 3", theater: "Vença o chefão do local 4", chinatown: "Vença o chefão do local 5", lot: "Vença o chefão do local 6", avenue: "Vença o chefão do local 7", docks: "Vença o chefão do local 8", cemetery: "Vença o chefão do local 9", maelstrom: "Chegue à onda 100 do último local", hunt: "Vença um chefão da semana", veteran: "Leve uma carta ao nível 50", legend: "Leve uma carta ao nível 100", reborn: "Recomece uma carta", kills: "Abata 100 mil inimigos", bosses: "Derrote 500 chefões", chests: "Abra 50 Baús de Aventura", contracts: "Cumpra 100 contratos", looks: "Junte 30 cosméticos", jewels: "Junte 15 joias" },
  studio: {
    open: "Meu perfil", title: "Personalizar o perfil", tabs: { bg: "Fundo", fx: "Efeito", frame: "Moldura", title: "Título", marks: "Vitrine" },
    hint: { bg: "O cenário atrás da sua ficha.", fx: "O que acontece em volta da sua carta.", frame: "A moldura da sua foto.", title: "Aparece ao lado do seu nome. Só se ganha jogando.", marks: "Escolha até três conquistas para mostrar com o seu time." },
    using: "Em uso", yours: "É sua", locked: "Ainda não é sua", owned: (n, of) => `${n} de ${of}`, place: (n) => `Vença o chefão: ${n}`, drop: "Cai na luta ou aparece na loja", forge: "Sai da forja, com Estilhaços do Maelstrom", make: "Forjar", cost: (s, i) => `${s} estilhaços e ${i} de ferro`,
    view: "Ver meu perfil", guest: "Entre na sua conta para isto aparecer no seu perfil.", saved: "Guardado. Dá para usar em Meu perfil.", found: "Peça de perfil nova!", again: "Peças de perfil",
  },
  show: { title: "No Cards Game", record: "Recorde", level: "Maior nível", play: "Jogar", edit: "Personalizar", invite: "Seu time cabe aqui", inviteText: "Jogue o Cards Game e seu perfil ganha uma vitrine: seus três heróis em pixel art, no lugar mais longe a que chegaram.", start: "Começar a jogar", scene: (p) => `O time em ${p}` },
};
const EN: FlairText = {
  marks: { wave: "Journey waves cleared", level: "Top level", bosses: "Bosses beaten", kills: "Enemies taken down", items: "Items found", looks: "Cosmetics", jewels: "Jewels", chests: "Chests opened", contracts: "Contracts finished" },
  flair: {
    "bg:roof": "Rooftops at Dusk", "bg:snow": "Snow in the Park", "bg:aurora": "Aurora over the Bridge", "bg:maelstrom": "Eye of the Maelstrom",
    "fx:dust": "Stage Dust", "fx:leaves": "Autumn Leaves", "fx:rain": "Light Rain", "fx:snowfall": "Snowfall", "fx:embers": "Embers", "fx:petals": "Petals", "fx:bats": "Bat Swarm", "fx:souls": "Circling Souls", "fx:storm": "Storm", "fx:ravens": "Flock of Ravens",
    "frame:wood": "Wood", "frame:film": "Film Reel", "frame:brass": "Brass", "frame:bulbs": "Dressing Room Lights", "frame:vine": "Vine", "frame:cogs": "Cogs", "frame:bone": "Bones", "frame:glass": "Stained Glass", "frame:crown": "Crown", "frame:kraken": "Tentacles",
  },
  titles: { sewer: "Terror of the Sewers", square: "Name in Lights", station: "Last Stop", theater: "Encore", chinatown: "Chinatown Legend", lot: "Jersey's Nightmare", avenue: "Judgment on the Avenue", docks: "High Tide", cemetery: "The Lich's Insomnia", maelstrom: "Heart of the Maelstrom", hunt: "Crown Hunter", veteran: "Calloused Hands", legend: "Living Legend", reborn: "Back to the Seed", kills: "Storm of Blows", bosses: "Bane of Bosses", chests: "Nose for Treasure", contracts: "Word Kept", looks: "Full Wardrobe", jewels: "Jewel Box" },
  earn: { sewer: "Beat the boss of place 1", square: "Beat the boss of place 2", station: "Beat the boss of place 3", theater: "Beat the boss of place 4", chinatown: "Beat the boss of place 5", lot: "Beat the boss of place 6", avenue: "Beat the boss of place 7", docks: "Beat the boss of place 8", cemetery: "Beat the boss of place 9", maelstrom: "Reach wave 100 of the last place", hunt: "Beat a weekly boss", veteran: "Take a card to level 50", legend: "Take a card to level 100", reborn: "Restart a card", kills: "Take down 100,000 enemies", bosses: "Beat 500 bosses", chests: "Open 50 Adventure Chests", contracts: "Finish 100 contracts", looks: "Collect 30 cosmetics", jewels: "Collect 15 jewels" },
  studio: {
    open: "My profile", title: "Customize your profile", tabs: { bg: "Background", fx: "Effect", frame: "Frame", title: "Title", marks: "Showcase" },
    hint: { bg: "The scene behind your file.", fx: "What happens around your card.", frame: "The frame of your photo.", title: "Shown next to your name. Only earned by playing.", marks: "Pick up to three achievements to show with your team." },
    using: "In use", yours: "Yours", locked: "Not yours yet", owned: (n, of) => `${n} of ${of}`, place: (n) => `Beat the boss: ${n}`, drop: "Drops in battle or shows up in the shop", forge: "Made at the forge with Maelstrom Shards", make: "Forge", cost: (s, i) => `${s} shards and ${i} iron`,
    view: "See my profile", guest: "Sign in for this to show on your profile.", saved: "Stored. You can use it in My profile.", found: "New profile piece!", again: "Profile pieces",
  },
  show: { title: "In the Cards Game", record: "Best", level: "Top level", play: "Play", edit: "Customize", invite: "Your team fits here", inviteText: "Play the Cards Game and your profile gets a showcase: your three heroes in pixel art, in the furthest place they reached.", start: "Start playing", scene: (p) => `The team at ${p}` },
};
const ES: FlairText = {
  marks: { wave: "Oleadas de la aventura", level: "Nivel más alto", bosses: "Jefes derrotados", kills: "Enemigos abatidos", items: "Objetos encontrados", looks: "Cosméticos", jewels: "Joyas", chests: "Cofres abiertos", contracts: "Contratos cumplidos" },
  flair: {
    "bg:roof": "Azoteas al Atardecer", "bg:snow": "Nieve en el Parque", "bg:aurora": "Aurora sobre el Puente", "bg:maelstrom": "Ojo del Maelstrom",
    "fx:dust": "Polvo de Escenario", "fx:leaves": "Hojas de Otoño", "fx:rain": "Lluvia Fina", "fx:snowfall": "Nevada", "fx:embers": "Brasas", "fx:petals": "Pétalos", "fx:bats": "Bandada de Murciélagos", "fx:souls": "Almas Alrededor", "fx:storm": "Tormenta", "fx:ravens": "Bandada de Cuervos",
    "frame:wood": "Madera", "frame:film": "Rollo de Película", "frame:brass": "Latón", "frame:bulbs": "Luces de Camerino", "frame:vine": "Enredadera", "frame:cogs": "Engranajes", "frame:bone": "Huesos", "frame:glass": "Vitral", "frame:crown": "Corona", "frame:kraken": "Tentáculos",
  },
  titles: { sewer: "Terror de las Alcantarillas", square: "Letrero de Broadway", station: "Última Estación", theater: "Bis en el Teatro", chinatown: "Leyenda de Chinatown", lot: "Pesadilla de Jersey", avenue: "Juicio de la Avenida", docks: "Marea Alta", cemetery: "Insomnio de la Lich", maelstrom: "Corazón del Maelstrom", hunt: "Caza de la Corona", veteran: "Manos Curtidas", legend: "Leyenda Viva", reborn: "De Vuelta a la Semilla", kills: "Tormenta de Golpes", bosses: "Pavor de los Jefes", chests: "Olfato para Tesoros", contracts: "Palabra Cumplida", looks: "Guardarropa Lleno", jewels: "Joyero" },
  earn: { sewer: "Vence al jefe del lugar 1", square: "Vence al jefe del lugar 2", station: "Vence al jefe del lugar 3", theater: "Vence al jefe del lugar 4", chinatown: "Vence al jefe del lugar 5", lot: "Vence al jefe del lugar 6", avenue: "Vence al jefe del lugar 7", docks: "Vence al jefe del lugar 8", cemetery: "Vence al jefe del lugar 9", maelstrom: "Llega a la oleada 100 del último lugar", hunt: "Vence a un jefe de la semana", veteran: "Lleva una carta al nivel 50", legend: "Lleva una carta al nivel 100", reborn: "Reinicia una carta", kills: "Abate a 100 mil enemigos", bosses: "Derrota a 500 jefes", chests: "Abre 50 Cofres de Aventura", contracts: "Cumple 100 contratos", looks: "Junta 30 cosméticos", jewels: "Junta 15 joyas" },
  studio: {
    open: "Mi perfil", title: "Personalizar el perfil", tabs: { bg: "Fondo", fx: "Efecto", frame: "Marco", title: "Título", marks: "Vitrina" },
    hint: { bg: "El escenario detrás de tu ficha.", fx: "Lo que pasa alrededor de tu carta.", frame: "El marco de tu foto.", title: "Aparece junto a tu nombre. Solo se gana jugando.", marks: "Elige hasta tres logros para mostrar con tu equipo." },
    using: "En uso", yours: "Es tuya", locked: "Todavía no es tuya", owned: (n, of) => `${n} de ${of}`, place: (n) => `Vence al jefe: ${n}`, drop: "Cae en la pelea o aparece en la tienda", forge: "Sale de la forja, con Esquirlas del Maelstrom", make: "Forjar", cost: (s, i) => `${s} esquirlas y ${i} de hierro`,
    view: "Ver mi perfil", guest: "Inicia sesión para que esto aparezca en tu perfil.", saved: "Guardado. Puedes usarlo en Mi perfil.", found: "¡Nueva pieza de perfil!", again: "Piezas de perfil",
  },
  show: { title: "En el Cards Game", record: "Récord", level: "Nivel más alto", play: "Jugar", edit: "Personalizar", invite: "Tu equipo cabe aquí", inviteText: "Juega al Cards Game y tu perfil gana una vitrina: tus tres héroes en pixel art, en el lugar más lejano al que llegaron.", start: "Empezar a jugar", scene: (p) => `El equipo en ${p}` },
};
export const FLAIR_TEXT: Record<"pt" | "en" | "es", FlairText> = { pt: PT, en: EN, es: ES };
