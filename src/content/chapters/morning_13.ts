import type { GameState } from '../../types';
import { createMemory } from '../../engine/memoryStore';

export type MorningChoice = 'walk' | 'write';

export function kitchenScene(state: GameState) {
  const has = (id: string) => state.memories.some(memory => memory.id === id);
  const detail = has('mem_lia_wrote_note')
    ? 'Lia dobra uma página do caderno em quatro. O bilhete cabe inteiro na palma da mão.'
    : has('mem_lia_hid_phone')
      ? 'O celular vibra no bolso de Lia. Ela olha para Alex antes de silenciar a tela.'
      : 'Uma colher bate de leve na caneca. Do lado de fora, o ônibus faz a curva.';
  const distant = state.currentEnding === 'distant_guarded';
  const greeting = distant
    ? '“Ontem eu te pressionei. Sinto muito, Lia.” Alex solta o puxador da cadeira. Lia continua de mochila nas costas.'
    : state.currentEnding === 'repaired_boundary'
      ? '“Ainda vale o que a gente combinou ontem?”, Lia pergunta. Alex confirma e abre espaço à mesa.'
      : '“Lembra da mensagem que eu te contei ontem?” Lia puxa a cadeira para mais perto.';
  const choices = [
    {
      id: 'walk', text: '“Posso ir com você até a esquina? A gente pode ir em silêncio.”',
      reply: distant
        ? '“Só até o portão.” Alex para ali, como ela pediu. Antes de dobrar a esquina, Lia olha para trás e acena.'
        : 'Na esquina, Lia diminui o passo. “Na volta, você pode me esperar aqui?” Alex confirma. O sinal abre.',
      title: 'Companhia no caminho',
    },
    {
      id: 'write', text: '“Se preferir escrever, deixo um envelope aqui. Você decide quando entregar.”',
      reply: has('mem_lia_wrote_note')
        ? 'Lia guarda o bilhete no envelope e escreve do lado de fora “Ler comigo”. Alex deixa o envelope fechado.'
        : '“Pode ser um desenho?” Lia pega um lápis, rabisca duas cadeiras lado a lado e leva o envelope na mochila.',
      title: 'Um envelope na mesa',
    },
  ] as const;
  return { detail, greeting, choices, selected: choices.find(c => c.id === state.flags.morningChoice) };
}

export function playMorning(state: GameState, id: MorningChoice): GameState {
  const scene = kitchenScene(state);
  if (!state.chapterFinished || scene.selected) return state;
  const choice = scene.choices.find(c => c.id === id);
  if (!choice) return state;
  return {
    ...state,
    flags: { ...state.flags, morningChoice: id },
    memories: [...state.memories, createMemory({
      id: 'mem_morning_' + id, domain: 'trust', perspective: 'child',
      agePhase: '11-13', title: choice.title, description: choice.reply, polarity: 'neutral',
    })],
  };
}
