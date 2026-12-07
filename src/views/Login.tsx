import { motion } from "motion/react";
import { useEffect } from "react";
import { useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { TwitchIcon } from "../components/Account";
import { signInWithGoogle, signInWithTwitch } from "../lib/authClient";
import { pageTitle } from "../lib/ui";

const S = strings({
  pt: {
    twitch: "Entrar com Twitch", google: "Entrar com Google", home: "Voltar para o Cardslock", back: "Voltar ao site",
    why: "Entre para guardar as cartas que você resgata nas lives, montar sua carta de perfil e abrir packs. É de graça.",
    privacy: "Privacidade", terms: "Termos",
    gate: { settings: ["Configurações", "Entre para ver e vincular suas contas."], art: ["Enviar arte", "Entre para enviar uma arte para as cartas."] },
  },
  en: {
    twitch: "Sign in with Twitch", google: "Sign in with Google", home: "Back to Cardslock", back: "Back to the site",
    why: "Sign in to keep the cards you redeem on stream, build your profile card and open packs. It's free.",
    privacy: "Privacy", terms: "Terms",
    gate: { settings: ["Settings", "Sign in to see and link your accounts."], art: ["Submit art", "Sign in to submit art for the cards."] },
  },
  es: {
    twitch: "Ingresar con Twitch", google: "Ingresar con Google", home: "Volver a Cardslock", back: "Volver al sitio",
    why: "Ingresa para guardar las cartas que canjeas en los directos, armar tu carta de perfil y abrir packs. Es gratis.",
    privacy: "Privacidad", terms: "Términos",
    gate: { settings: ["Configuración", "Ingresa para ver y vincular tus cuentas."], art: ["Enviar arte", "Ingresa para enviar un arte para las cartas."] },
  },
});

/** Tela que exige login (Configurações, Enviar arte) aberta sem conta: título da tela, o motivo e os botões de entrar, em vez de uma página vazia. */
export function SignInGate({ page }: { page: "settings" | "art" }) {
  const t = useT(S);
  const [title, text] = t.gate[page];
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h1 className={pageTitle}>{title}</h1>
        <p className="mt-1.5 text-xs text-zinc-400">{text}</p>
      </div>
      <div className="max-w-sm"><SignInOptions /></div>
    </section>
  );
}

export function SignInOptions() {
  const t = useT(S);
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={signInWithTwitch}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9146ff] py-3 text-sm font-bold tracking-wider text-white uppercase shadow-[0_0_24px_rgba(145,70,255,0.45)] transition hover:bg-[#a970ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
      >
        <TwitchIcon /> {t.twitch}
      </button>
      <button
        type="button"
        onClick={signInWithGoogle}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold tracking-wider text-zinc-900 uppercase shadow-[0_0_24px_rgba(255,255,255,0.2)] transition hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
      >
        <span className="text-base leading-none font-black" aria-hidden="true">G</span> {t.google}
      </button>
    </div>
  );
}

const footLink = "inline-flex min-h-11 items-center rounded-md px-2 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100";

export function Login() {
  const t = useT(S);
  const { me } = useData();
  useEffect(() => { if (me) location.replace("/"); }, [me]);
  if (me) return null;
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4">
      <motion.div
        className="noir-glass-strong flex w-full max-w-sm flex-col gap-6 rounded-3xl p-8 text-center"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 22 }}
      >
        <h1>
          <a href="/" aria-label={t.home} className="inline-flex min-h-11 items-center rounded-md font-display text-xl font-extrabold tracking-[0.18em] text-zinc-100 uppercase transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-100">Cardslock</a>
        </h1>
        <p className="text-sm text-balance text-zinc-300">{t.why}</p>
        <SignInOptions />
      </motion.div>
      <nav className="flex flex-wrap items-center justify-center gap-x-2 text-xs text-zinc-400">
        <a href="/" className={footLink}>← {t.back}</a>
        <a href="/privacy" className={footLink}>{t.privacy}</a>
        <a href="/terms" className={footLink}>{t.terms}</a>
      </nav>
    </div>
  );
}
