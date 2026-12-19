import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { enterOnPlay, Fullscreen } from '../ui/Fullscreen';
import { familyStep, initialFamily, recall, rounds, type FamilyGame } from '../../content/chapters/family';

const action = 'min-h-12 px-5 py-3 rounded-xl border border-navy bg-navy text-white font-semibold hover:bg-navy-dark';
const option = 'min-h-12 p-4 text-left bg-white border border-warm-300 rounded-xl hover:border-sage hover:bg-sage/10';
const quiet = 'px-3 min-h-12 underline underline-offset-4';

function PaperBird({ plans }: Pick<FamilyGame, 'plans'>) {
  const [flying, setFlying] = useState(false);
  return (
    <button type="button" className="paper-play mx-auto block" aria-label="Brincar com o pássaro de papel"
      aria-pressed={flying} onClick={() => setFlying(value => !value)}>
    <svg viewBox="0 0 320 132" aria-hidden="true" className="family-bird mx-auto">
      <path d="M0 10 Q160 54 320 10" fill="none" stroke="#99795e" strokeWidth="2"/>
      <path d="M40 20 l-4 23 20 -8 14 14 -4 -24Z" fill="#d9906f"/>
      <path d="M248 25 l4 32 14 -18 19 9 -5 -28Z" fill="#91a590"/>
      <g className="paper-flight">
        <path d="M155 30 L152 70" stroke="#957657" strokeWidth="1.5"/>
        <path className="paper-back" d="M165 79 L110 12 177 50 199 86Z" fill="#81b7ce"/>
        <path d="M222 62 L205 51 186 68 132 82 71 65 126 111 196 95Z" fill="#4985a1"/>
        <path d="M71 65 L109 89 88 93 129 99Z" fill="#77a8b7"/>
        <path d="M207 53 L222 62 236 62 221 70Z" fill="#df9260"/>
        <circle cx="207" cy="63" r="2.7" fill="#293241"/>
        <g className="paper-wing">
        <path d="M154 94 L93 31 193 69Z" fill="#b2dbe5"/>
        <path d="M154 94 L116 62 126 111Z" fill="#699db6"/>
        {plans[0] === 1 && <g stroke="#37596a" fill="none" strokeWidth="2">
          <path d="M204 73 H176 L164 64 153 72 128 54" strokeDasharray="4 3"/>
          <path d="M119 50 v-7 l6 -3 6 7 v7Z" fill="#fff5db"/>
        </g>}
        {plans.length >= 2 && (plans[1] === 1
          ? <path d="M97 34 L147 81 133 58Z" fill="#e7a22e" stroke="#fff0cb"/>
          : <path d="M110 42 l6 6 -8 9 -6 -7Z" fill="#fff4db" opacity=".9"/>)}
        </g>
        {flying && <g stroke="#b87547" fill="none" strokeLinecap="round" strokeWidth="2">
          <path d="M61 65 Q50 75 30 66 M73 82 Q60 93 42 85 M90 99 Q76 108 63 103"/>
          <path d="M235 38 q-19 -21 0 -13 q18 -14 0 13" fill="#d9906f"/>
        </g>}
        {plans.length === 3 && (plans[2] === 1
          ? <g transform="translate(237 80) rotate(8)">
              <path d="M0 0 H49 V37 H0Z" fill="#fcf1d0" stroke="#bc9d76"/>
              <path d="M13 8 L21 14 28 14 36 8 V23 Q25 35 13 23Z" fill="#e5a33e"/>
              <path d="M19 19 h2 M28 19 h2 M7 23 l9 -1 M33 22 l9 1" stroke="#293241" strokeWidth="2"/>
            </g>
          : <path d="M243 52 l13 -8 M246 62 h15 M243 72 l13 8" stroke="#c77452" strokeWidth="3" strokeLinecap="round"/>)}
      </g>
    </svg>
    </button>
  );
}

export function FamilyModeModal({ onClose }: { onClose: () => void }) {
  const [game, send] = useReducer(familyStep, initialFamily);
  const [leaving, setLeaving] = useState(false);
  const { phase, seat, round, plans } = game;
  const scene = rounds[round];
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = round === rounds.length - 1;
  const choices = [0, 1] as const;
  const title = leaving ? 'Encerrar a partida?' : {
    intro: 'O varal de pássaros', handoff: scene.title, card: 'Carta de ' + seat,
    together: 'O que cada um viu?', result: scene.title, finish: 'No fio, ao lado das outras aves',
  }[phase];

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const cover = () => send({ type: 'cover' });
    const hide = () => { if (document.hidden) cover(); };
    window.addEventListener('blur', cover);
    window.addEventListener('pagehide', cover);
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('blur', cover);
      window.removeEventListener('pagehide', cover);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== 'intro') heading.current?.focus({ preventScroll: true });
    panel.current?.scrollTo(0, 0);
  }, [phase, seat, leaving]);

  function exit() {
    if (phase === 'intro' || phase === 'finish') return onClose();
    send({ type: 'cover' });
    setLeaving(true);
  }

  return (
    <div className="story-view fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-warm-50 text-navy"
      role="dialog" aria-modal="true" aria-label="Modo Família" ref={panel}>
      <div className="flex flex-wrap gap-x-2 items-center justify-between px-3 sm:px-8 py-1 text-sm">
        {leaving ? <button className={quiet} onClick={() => setLeaving(false)}>Continuar jogando</button>
          : <button className={quiet} onClick={exit}>Sair</button>}
        <span className="font-semibold">{phase === 'intro' ? 'Modo Família' : 'Cena ' + (round + 1) + ' de ' + rounds.length}</span>
        <Fullscreen className={quiet}/>
      </div>
      <div className="m-auto w-full max-w-3xl px-5 pt-1 pb-7 sm:px-10 space-y-4 text-center">
        {!leaving && phase !== 'card' && <PaperBird key={plans.length} plans={plans}/>}
        <h2 tabIndex={-1} ref={heading} className="outline-none font-serif font-bold text-3xl sm:text-4xl">{title}</h2>
        {leaving ? <>
          <p>As escolhas desta dupla serão esquecidas. A história solo continua salva como estava.</p>
          <button className={action} onClick={onClose}>Encerrar e voltar ao início</button>
        </> : phase === 'intro' ? <>
          <p className="text-lg">Uma folha azul, um mapa no verso e um pássaro para levar à escola. Quem vai fazer as dobras?</p>
          <p>Uma pessoa joga como Alex e a outra como Lia. Passem o aparelho para ler as cartas em segredo. Depois, escolham juntos como a história continua.</p>
          <p className="text-sm">Três cenas no mesmo aparelho. As escolhas duram só esta partida.</p>
          <button className={action} onClick={() => { enterOnPlay(); send({ type: 'begin' }); }}>Começar em dupla</button>
        </> : phase === 'handoff' ? <>
          {plans.length > 0 && <p className="font-serif italic">{recall(plans)}</p>}
          <p className="text-lg">{scene.setting}</p>
          <p>Passem a tela para quem interpreta <strong>{seat}</strong>. A outra pessoa pode desviar o olhar.</p>
          <button className={action} onClick={() => send({ type: 'reveal' })}>Ver carta de {seat}</button>
        </> : phase === 'card' ? <>
          <blockquote className="text-xl font-serif text-left border-l-4 border-sage pl-4">{scene[seat].thought}</blockquote>
          <p>Escolha uma fala para mostrar à dupla ou passe a vez. O pensamento acima fica na carta.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {choices.map(pick => <button key={pick} className={option} onClick={() => send({ type: 'line', seat, pick })}>{scene[seat].lines[pick]}</button>)}
          </div>
          <button className={quiet} onClick={() => send({ type: 'line', seat, pick: null })}>Passar sem mostrar uma fala</button>
        </> : phase === 'together' ? <>
          {(['Alex', 'Lia'] as const).map(name => {
            const pick = game[name];
            return pick === null ? null : <p key={name}><strong>{name}</strong> {scene[name].lines[pick]}</p>;
          })}
          <p className="text-lg">{scene.prompt}</p>
          <p className="font-semibold">Escolham juntos</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {choices.map(pick => <button key={pick} className={option} onClick={() => send({ type: 'plan', pick })}>{scene.plans[pick]}</button>)}
          </div>
        </> : phase === 'result' ? <>
          <p className="text-lg">{scene.results[plans[round]]}</p>
          <button className={action} onClick={() => send({ type: 'next' })}>{last ? 'Ver o varal' : 'Próxima cena'}</button>
        </> : <>
          <p className="text-lg">{recall(plans)} {plans[2] ? 'O gato do bilhete acompanha a ave a cada rajada.' : 'Até no corredor se ouvem as teorias sobre o quarto bigode.'}</p>
          <p>Na volta, Lia puxa Alex pela mão. “Vamos pelo caminho mais comprido? Vai que ele ainda está lá.”</p>
          <button className={action} onClick={() => send({ type: 'again' })}>Trocar de papéis e jogar de novo</button>
        </>}
      </div>
    </div>
  );
}
