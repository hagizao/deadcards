import { useEffect, useState } from "react";
import { api, useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { profilePlayer, profileUrl, type ProfilePreferences } from "../lib/profile";
import { pill } from "../lib/ui";
import { Card } from "./Card";
import { ProfileAvatar } from "./ProfileAvatar";

const S = strings({
  pt: { title: "Imagem do perfil", hint: "Use a própria carta criada no perfil como imagem da conta. A miniatura acompanha as alterações da carta.", login: "Imagem do login", card: "Minha carta", create: "Montar minha carta", required: "Crie sua carta no perfil para usar esta opção.", loading: "Carregando imagem do perfil…", saving: "Salvando…", saved: "Imagem do perfil atualizada.", failed: "Não foi possível atualizar a imagem do perfil.", retry: "Tentar novamente" },
  en: { title: "Profile image", hint: "Use the card you created on your profile as your account image. The thumbnail follows changes to your card.", login: "Sign-in image", card: "My card", create: "Create my card", required: "Create your profile card to use this option.", loading: "Loading profile image…", saving: "Saving…", saved: "Profile image updated.", failed: "Couldn't update the profile image.", retry: "Try again" },
  es: { title: "Imagen del perfil", hint: "Usa la carta que creaste en tu perfil como imagen de la cuenta. La miniatura sigue los cambios de la carta.", login: "Imagen del inicio de sesión", card: "Mi carta", create: "Crear mi carta", required: "Crea tu carta de perfil para usar esta opción.", loading: "Cargando imagen del perfil…", saving: "Guardando…", saved: "Imagen del perfil actualizada.", failed: "No se pudo actualizar la imagen del perfil.", retry: "Reintentar" },
});

export function ProfileImageSettings() {
  const t = useT(S);
  const { me, refreshMe } = useData();
  const [preferences, setPreferences] = useState<ProfilePreferences>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [revision, setRevision] = useState(0);
  const userId = me?.id;
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    api.profilePreferences(controller.signal).then((value) => { if (!controller.signal.aborted) setPreferences(value); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [userId, revision]);
  const choose = async (cardAvatar: boolean) => {
    setBusy(true); setSaved(false); setFailed(false);
    try { setPreferences(await api.saveProfilePreferences(cardAvatar)); await refreshMe(); setSaved(true); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  if (!me) return null;
  return (
    <section aria-labelledby="settings-profile-image" className="flex flex-col gap-4 border-t border-zinc-200/15 pt-6">
      <h2 id="settings-profile-image" className="font-display text-lg font-black text-area title-depth">{t.title}</h2>
      <p className="text-sm text-zinc-400">{t.hint}</p>
      {!preferences && !failed && <p role="status" className="text-sm text-zinc-400">{t.loading}</p>}
      {preferences && <>
        <div className="flex flex-wrap items-center gap-5"><ProfileAvatar name={me.name} image={me.image} card={preferences.cardAvatar ? preferences.card : undefined} size={96} />
          <div role="group" aria-label={t.title} className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} aria-pressed={!preferences.cardAvatar} className={`${pill(!preferences.cardAvatar)} disabled:opacity-50`} onClick={() => { void choose(false); }}>{t.login}</button>
            <button type="button" disabled={busy || !preferences.card} aria-pressed={preferences.cardAvatar} className={`${pill(preferences.cardAvatar)} disabled:cursor-not-allowed disabled:opacity-50`} onClick={() => { void choose(true); }}>{t.card}</button>
          </div>
        </div>
        {preferences.card ? <div className="w-fit max-w-full"><Card player={profilePlayer(preferences.card)} variant="medium" /></div> : <p className="text-sm text-zinc-300">{t.required} <a href={profileUrl(me.handle ?? me.id)} className="inline-flex min-h-11 items-center rounded-md px-2 text-dl-text underline hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.create}</a></p>}
      </>}
      {busy && <p role="status" className="text-sm text-zinc-400">{t.saving}</p>}
      {saved && <p role="status" className="text-sm text-emerald-300">{t.saved}</p>}
      {failed && <div role="alert" className="flex flex-wrap items-center gap-2"><p className="text-sm text-red-300">{t.failed}</p><button type="button" className={pill(false)} onClick={() => { setFailed(false); setRevision((value) => value + 1); }}>{t.retry}</button></div>}
    </section>
  );
}
