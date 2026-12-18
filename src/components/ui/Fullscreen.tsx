import { useEffect, useState } from 'react';

let offered = false;
export function enterOnPlay() {
  if (offered) return;
  offered = true;
  if (document.fullscreenEnabled && !document.fullscreenElement) {
    // An embed may block native fullscreen. The game already fills its viewport.
    void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
}

export function Fullscreen({ className }: { className: string }) {
  const [active, setActive] = useState(Boolean(document.fullscreenElement));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const sync = () => { setActive(Boolean(document.fullscreenElement)); setFailed(false); };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  if (!document.fullscreenEnabled) return null;
  async function toggle() {
    offered = true;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch { setFailed(true); }
  }
  return <button type="button" className={className} aria-pressed={active} onClick={toggle}>
    {failed ? 'Tela cheia indisponível' : active ? 'Sair da tela cheia' : 'Entrar em tela cheia'}
  </button>;
}
