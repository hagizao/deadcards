import { strings, useLocale, useT } from "../lib/i18n";

type Items = [string, string][];
type Page = { title: string; items: Items };

const S = strings<{ updated: (date: string) => string; privacy: Page; terms: Page }>({
  pt: {
    updated: (d) => `Atualizado em ${d}`,
    privacy: {
      title: "Privacidade",
      items: [
        ["O que coletamos", "Só ao entrar com Twitch ou Google: nome, e-mail, foto de perfil e o ID da conta, fornecidos pelo próprio serviço. Da Twitch, lemos seu nick. Guardamos também as cartas que você resgatou, a carta que você montar no perfil e, se você jogar o Cards Game, o seu progresso nele."],
        ["Para que usamos", "Para manter você logado, mostrar seu perfil, guardar seu progresso no Cards Game e montar o ranking dele. Não vendemos e não usamos para anúncios."],
        ["Perfil público", "Seu perfil tem um link público. Qualquer pessoa com o link vê seu nome, sua foto de perfil, a carta que você montou e as cartas que você resgatou. Seu @ (nick da Twitch ou do canal do YouTube) aparece no link. E-mail e ID da conta nunca aparecem. Se você vincular uma conta da Twitch e uma do Google, elas viram um perfil só, com as cartas das duas."],
        ["Cards Game", "Sem login, o progresso fica só no seu navegador. Com login, ele também é guardado na sua conta, junto com a sua maior onda de cada semana. Quem joga logado entra no ranking da semana, que qualquer visitante pode ver: os dez primeiros aparecem com o @ (ou, para quem não tem, o primeiro nome e a inicial do último), a foto de perfil e a maior onda. Seu perfil público também mostra o time, os equipamentos, o visual e os números do seu jogo."],
        ["Link do OBS", "Se você criar o link do Cards Game para o OBS, guardamos o estado mais recente da sua luta. Qualquer pessoa com o link vê a luta, com as cartas do time, os níveis, o recorde e as almas. Seu nome e sua foto não vão junto. Gerar um link novo desativa o anterior."],
        ["Cookies", "Usamos apenas cookies essenciais: o de sessão, para o login, e o cookie \"lang\", que guarda o idioma escolhido. Não há cookies de rastreamento nem analytics."],
        ["Idioma e país", "Na primeira visita, usamos o país, derivado do seu IP pela Cloudflare, só para sugerir o idioma do site. Esse dado não é armazenado."],
        ["Onde fica", "Os dados ficam na Cloudflare, que hospeda o site. Estatísticas de jogo vêm da API pública deadlock-api."],
        ["Seus direitos (LGPD)", "Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento abrindo uma issue no GitHub do projeto."],
      ],
    },
    terms: {
      title: "Termos de uso",
      items: [
        ["O projeto", "Cardslock é um projeto de fã, gratuito e feito por diversão. Não é afiliado à Valve nem ao Deadlock."],
        ["Cartas", "As cartas são colecionáveis digitais sem valor monetário. Não podem ser vendidas nem trocadas por dinheiro."],
        ["Seu perfil", "Você define o nome e os atributos da sua carta, e ela fica pública no seu perfil. Ela não entra na tier list nem em rankings. Nomes ofensivos ou que se passem por outra pessoa podem ser removidos."],
        ["Uso justo", "Não tente burlar códigos de resgate, automatizar acessos ou atrapalhar o site. Contas que fizerem isso podem ser removidas."],
        ["Sem garantias", "O site é oferecido como está e pode mudar, ficar fora do ar ou ser encerrado a qualquer momento."],
        ["Mudanças", "Estes termos podem ser atualizados. Usar o site depois de uma mudança significa aceitar a nova versão."],
      ],
    },
  },
  en: {
    updated: (d) => `Updated on ${d}`,
    privacy: {
      title: "Privacy",
      items: [
        ["What we collect", "Only when you sign in with Twitch or Google: your name, email, profile picture and account ID, provided by the service itself. From Twitch, we read your username. We also store the cards you have redeemed, the card you build on your profile and, if you play the Cards Game, your progress in it."],
        ["What we use it for", "To keep you signed in, show your profile, save your Cards Game progress and build its ranking. We don't sell it or use it for ads."],
        ["Public profile", "Your profile has a public link. Anyone with the link can see your name, your profile picture, the card you built and the cards you have redeemed. Your @ (Twitch username or YouTube channel handle) shows in the link. Your email and account ID are never shown. If you link a Twitch and a Google account, they become a single profile with the cards from both."],
        ["Cards Game", "Without signing in, your progress stays only in your browser. When you are signed in, it is also stored in your account, along with your highest wave of each week. Anyone who plays signed in enters the weekly ranking, which any visitor can see: the top ten appear with their @ (or, for those without one, their first name and last initial), profile picture and highest wave. Your public profile also shows your game's team, gear, look and stats."],
        ["OBS link", "If you create the Cards Game link for OBS, we store the latest state of your fight. Anyone with the link can see the fight, with the team's cards, their levels, your record and your souls. Your name and picture are not included. Creating a new link disables the previous one."],
        ["Cookies", "We only use essential cookies: the session cookie, for sign-in, and the \"lang\" cookie, which stores the language you picked. There are no tracking cookies and no analytics."],
        ["Language and country", "On your first visit, we use your country, derived from your IP by Cloudflare, only to suggest the site's language. This data is not stored."],
        ["Where it lives", "The data is kept on Cloudflare, which hosts the site. Game stats come from the public deadlock-api."],
        ["Your rights (LGPD)", "You can ask for access to, correction of or deletion of your data at any time by opening an issue on the project's GitHub. LGPD is Brazil's data protection law."],
      ],
    },
    terms: {
      title: "Terms of use",
      items: [
        ["The project", "Cardslock is a free fan project made for fun. It is not affiliated with Valve or Deadlock."],
        ["Cards", "Cards are digital collectibles with no monetary value. They can't be sold or exchanged for money."],
        ["Your profile", "You set the name and attributes of your card, and it is public on your profile. It doesn't enter the tier list or any ranking. Offensive names or names that impersonate someone else may be removed."],
        ["Fair use", "Don't try to bypass redeem codes, automate access or disrupt the site. Accounts that do so may be removed."],
        ["No warranties", "The site is provided as is and may change, go offline or be shut down at any time."],
        ["Changes", "These terms may be updated. Using the site after a change means you accept the new version."],
      ],
    },
  },
  es: {
    updated: (d) => `Actualizado el ${d}`,
    privacy: {
      title: "Privacidad",
      items: [
        ["Qué recopilamos", "Solo cuando inicias sesión con Twitch o Google: nombre, correo, foto de perfil e ID de la cuenta, que nos da el propio servicio. De Twitch, leemos tu nick. También guardamos las cartas que canjeaste, la carta que armes en tu perfil y, si juegas al Cards Game, tu progreso en él."],
        ["Para qué lo usamos", "Para mantenerte con la sesión iniciada, mostrar tu perfil, guardar tu progreso en el Cards Game y armar su ranking. No lo vendemos y no lo usamos para anuncios."],
        ["Perfil público", "Tu perfil tiene un enlace público. Cualquiera con el enlace ve tu nombre, tu foto de perfil, la carta que armaste y las cartas que canjeaste. Tu @ (nick de Twitch o del canal de YouTube) aparece en el enlace. El correo y el ID de la cuenta nunca aparecen. Si vinculas una cuenta de Twitch y una de Google, se convierten en un solo perfil con las cartas de ambas."],
        ["Cards Game", "Sin iniciar sesión, el progreso queda solo en tu navegador. Con la sesión iniciada, también se guarda en tu cuenta, junto con tu oleada más alta de cada semana. Quien juega con la sesión iniciada entra en el ranking de la semana, que cualquier visitante puede ver: los diez primeros aparecen con su @ (o, si no tienen, el primer nombre y la inicial del último), la foto de perfil y la oleada más alta. Tu perfil público también muestra el equipo, el equipamiento, el aspecto y los números de tu juego."],
        ["Enlace de OBS", "Si creas el enlace del Cards Game para OBS, guardamos el estado más reciente de tu pelea. Cualquiera con el enlace ve la pelea, con las cartas del equipo, sus niveles, tu récord y tus almas. Tu nombre y tu foto no se incluyen. Crear un enlace nuevo desactiva el anterior."],
        ["Cookies", "Solo usamos cookies esenciales: la de sesión, para el inicio de sesión, y la cookie \"lang\", que guarda el idioma que elegiste. No hay cookies de rastreo ni analíticas."],
        ["Idioma y país", "En tu primera visita usamos el país, que Cloudflare deriva de tu IP, solo para sugerirte el idioma del sitio. Ese dato no se almacena."],
        ["Dónde se guarda", "Los datos están en Cloudflare, que aloja el sitio. Las estadísticas de juego vienen de la API pública deadlock-api."],
        ["Tus derechos (LGPD)", "Puedes pedir acceso, corrección o eliminación de tus datos en cualquier momento abriendo un issue en el GitHub del proyecto. La LGPD es la ley de protección de datos de Brasil."],
      ],
    },
    terms: {
      title: "Términos de uso",
      items: [
        ["El proyecto", "Cardslock es un proyecto de fans, gratuito y hecho por diversión. No está afiliado a Valve ni a Deadlock."],
        ["Cartas", "Las cartas son coleccionables digitales sin valor monetario. No se pueden vender ni cambiar por dinero."],
        ["Tu perfil", "Tú defines el nombre y los atributos de tu carta, y queda pública en tu perfil. No entra en la tier list ni en ningún ranking. Los nombres ofensivos o que suplanten a otra persona pueden eliminarse."],
        ["Uso justo", "No intentes saltarte los códigos de canje, automatizar accesos ni perjudicar el sitio. Las cuentas que lo hagan pueden ser eliminadas."],
        ["Sin garantías", "El sitio se ofrece tal cual y puede cambiar, quedar fuera de línea o cerrarse en cualquier momento."],
        ["Cambios", "Estos términos pueden actualizarse. Usar el sitio después de un cambio significa aceptar la nueva versión."],
      ],
    },
  },
});

const UPDATED = { privacy: new Date(2026, 11, 29), terms: new Date(2026, 10, 16) };

export function Legal({ page }: { page: "privacy" | "terms" }) {
  const t = useT(S);
  const locale = useLocale();
  const { title, items } = t[page];
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold tracking-wider text-area uppercase title-depth">{title}</h1>
      <p className="mt-1 text-xs text-zinc-500">{t.updated(UPDATED[page].toLocaleDateString(locale))}</p>
      {items.map(([h, p]) => (
        <section key={h} className="mt-5">
          <h2 className="text-sm font-bold tracking-wider text-zinc-200 uppercase">{h}</h2>
          <p className="mt-1 text-sm/relaxed text-zinc-400">{p}</p>
        </section>
      ))}
    </article>
  );
}
