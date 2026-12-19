import type { GameState, SceneNode, SceneChoice, Ending, Memory } from '../../types';

const lia = { id: 'lia', name: 'Lia', role: '13 anos', avatarStyle: 'sage' };
const alex = { id: 'alex', name: 'Alex', role: 'Cuidador', avatarStyle: 'terracotta' };
const chapterId = 'chapter_return_13';

function choice(id: string, text: string, nextSceneId: string, effects: SceneChoice['effects'] = {}): SceneChoice {
  return { id, text, nextSceneId, effects };
}

function scene(id: string, speaker: typeof lia, location: string, dialogue: string,
  choices: SceneChoice[], detail: Partial<SceneNode>): SceneNode {
  return { id, chapterId, age: 13, location, speaker, dialogue, choices,
    perspective: speaker === lia ? 'child' : 'caregiver', ...detail };
}

function memory(id: string, title: string, description: string, perspective: Memory['perspective'] = 'child'): Omit<Memory, 'createdAt'> {
  return { id, domain: 'trust', title, description, perspective, agePhase: '11-13', polarity: 'positive' };
}

const speak = choice('say_it', '“É uma foto minha. Estão passando de novo no grupo. Queria que parassem.”',
  'return_photo', { relationalDeltas: { truthDisclosureTrust: 1 } });
const ask = choice('need_help', '“Eu queria falar com alguém da escola. Ainda não quero abrir a conversa no celular.”',
  'return_request', { relationalDeltas: { supportedAutonomy: 1 } });

const listen = choice('listen', '“Posso sentar aqui e ouvir como você quer começar?”', 'return_plan',
  { relationalDeltas: { perceivedSafety: 1, accumulatedTension: -1 } });
const hurry = choice('hurry', '“Me passa o celular. Vou resolver isso agora.”', 'return_pause',
  { relationalDeltas: { accumulatedTension: 1 } });
function ending(id: string, type: Ending, title: string, dialogue: string, detail: string) {
  return scene(id, lia, 'Cozinha • Fim da tarde', dialogue, [
    choice('reflect_' + id, 'Terminar a tarde e rever nossas escolhas.', 'chapter_reflection_screen', {
      addMemories: [memory('mem_' + id, title, detail)],
      setFlags: { chapterFinished: true },
    }),
  ], { sensoryDetails: detail, isEnding: true, endingType: type });
}

const nodes: SceneNode[] = [
  scene('return_corner', lia, 'A esquina • Na volta da escola', 'Você veio mesmo! Achei que ia esquecer.',
    [speak, ask], {
      sensoryDetails: 'O sinal abre e fecha. Alex espera junto ao muro, no lugar combinado de manhã. Lia solta uma das alças da mochila.',
      internalMonologue: 'Se eu falar enquanto a gente anda, talvez fique mais fácil.',
      soundCue: '[Passos no mesmo ritmo]',
    }),
  scene('return_gate', lia, 'O portão • Na volta da escola', 'Alex? Espera um pouquinho aqui comigo?',
    [ask, speak], {
      sensoryDetails: 'De manhã, Alex parou bem aqui quando Lia pediu. Agora é ela quem segura o portão aberto.',
      internalMonologue: 'Ontem eu queria que aquela porta não abrisse nunca. Hoje quero poder escolher quando entrar.',
      soundCue: '[A chave gira na fechadura]',
    }),
  scene('return_note', lia, 'A mesa • Na volta da escola', 'Você esperou pra ler comigo. Eu escrevi isso ontem e hoje aconteceu de novo.',
    [speak, ask], {
      sensoryDetails: 'O envelope está intacto. Lia abre o bilhete dobrado em quatro e alisa as marcas com o polegar.',
      internalMonologue: 'Posso dizer a primeira frase e deixar o resto no papel.',
      soundCue: '[Papel se desdobrando]',
    }),
  scene('return_drawing', lia, 'A mesa • Na volta da escola', 'Lembra das cadeiras que eu desenhei? Essa é a minha. Senta aqui na outra?',
    [ask, speak], {
      sensoryDetails: 'Lia tira o envelope da mochila. No desenho, agora há uma mesa e um pequeno retângulo entre as duas cadeiras.',
      internalMonologue: 'O celular até que ficou parecendo uma torrada. Quase consigo rir.',
      soundCue: '[Uma cadeira desliza no piso]',
    }),
  scene('return_photo', alex, 'Cozinha • Ao lado de Lia', 'Você não devia ter passado por isso. Obrigado por me contar.',
    [listen, hurry], {
      sensoryDetails: 'Lia vira o celular com a tela para baixo. Uma notificação faz o aparelho vibrar sobre a mesa.',
      internalMonologue: 'Quero que a foto pare de circular. Minha mão já está indo na direção do celular.',
      soundCue: '[Uma vibração curta]',
    }),
  scene('return_request', alex, 'Cozinha • Ao lado de Lia', 'Eu vou com você. A gente pode pedir uma conversa em particular.',
    [listen, hurry], {
      sensoryDetails: 'O celular continua no bolso da mochila. Lia arrasta a cadeira até encostar o ombro no de Alex.',
      internalMonologue: 'Ela está pedindo companhia. Consigo ficar aqui mesmo sem saber todos os detalhes?',
    }),
  scene('return_pause', alex, 'Cozinha • Uma pausa', 'Lia? Eu vi que você se afastou.',
    [
      { ...choice('repair', '“Desculpa, me adiantei. O celular fica com você. Vamos decidir juntos?”', 'return_plan', {
        relationalDeltas: { repairCapability: 1, accumulatedTension: -1 },
        addMemories: [memory('mem_return_repair', 'A mão que voltou atrás', 'Alex percebeu o recuo de Lia, pediu desculpas e deixou o celular com ela.', 'caregiver')],
      }), isRepairAction: true },
      choice('wait', 'Dar espaço e combinar uma hora para retomar o assunto ainda hoje.', 'return_time',
        { relationalDeltas: { predictability: 1 } }),
    ], {
      isRepairOpportunity: true,
      sensoryDetails: 'A cadeira range. Lia esconde as mãos entre os joelhos.',
      internalMonologue: 'Pedi o celular antes de perguntar o que ela queria de mim.',
    }),
  scene('return_plan', lia, 'Cozinha • Uma folha em branco', 'Tem uma professora em quem confio. Eu queria falar só com ela primeiro.',
    [
      choice('letter', '“Vamos escrever agora? Quero escolher as palavras com você.”', 'return_letter'),
      choice('meeting', '“Me leva até a sala dela amanhã? Quero fazer a pergunta.”', 'return_meeting'),
      { ...choice('note_again', '“Como no bilhete, eu escrevo. A gente lê junto e só depois decide.”', 'return_rehearse', {
          addMemories: [memory('mem_return_read', 'Ler comigo', 'Lia virou a folha para Alex. Pela segunda vez, foi ela quem escolheu a hora de ler.')],
        }),
        condition: { type: 'memory', id: 'mem_lia_wrote_note' } },
      { ...choice('corner_again', '“Podemos dar uma volta até o portão e ensaiar no caminho?”', 'return_rehearse', {
          addMemories: [memory('mem_return_walk', 'No mesmo passo', 'Lia escolheu treinar a conversa andando lado a lado com Alex.')],
        }),
        condition: { type: 'memory', id: 'mem_morning_walk' } },
    ], {
      sensoryDetails: 'Alex puxa uma folha limpa para perto. Lia começa a desenhar uma espiral na margem.',
      internalMonologue: 'Se eu travar, posso combinar um sinal.',
    }),
  scene('return_rehearse', alex, 'Ensaio • No ritmo de Lia', 'Eu faço o papel da professora. “Oi, Lia! Pode falar.”',
    [
      choice('rehearse_letter', 'Lia para no meio da frase. Oferecer o papel para escreverem uma mensagem.', 'return_letter'),
      choice('rehearse_signal', 'Lia consegue começar, mas olha para Alex. Combinar um sinal para pedir ajuda.', 'return_meeting'),
    ], {
      sensoryDetails: 'Lia respira fundo. “Professora, eu queria…”. Alex conta até três em silêncio.',
      internalMonologue: 'Quando foi a última vez que a gente brincou de escolinha?',
    }),
  ending('return_letter', 'written_together', 'Uma mensagem a quatro mãos',
    'Professora, você tem um minuto amanhã? Preciso conversar em particular. Acho que assim ficou com a minha cara.',
    'Lia lê em voz alta, troca uma palavra e concorda em enviar o pedido. Alex fica ao lado dela. A foto não acompanha a mensagem.'),
  ending('return_meeting', 'side_by_side', 'Até a sala da professora',
    'Quando eu puxar a manga do seu casaco, você me ajuda a começar. Vamos ensaiar?',
    'Lia faz o sinal duas vezes, só para testar. Alex espera o segundo puxão. Os dois marcam a hora de sair para a escola.'),
  ending('return_time', 'evening_promise', 'Um horário na geladeira',
    'Às sete, depois do jantar. Pode ser aqui mesmo? Eu ainda quero que você vá comigo à escola.',
    'Alex anota o horário num papel e coloca um ímã por cima. Lia guarda o celular e deixa as duas cadeiras juntas.'),
];

export const RETURN_SCENES: Record<string, SceneNode> = Object.fromEntries(nodes.map(node => [node.id, node]));

export function beginReturn(state: GameState): GameState {
  if (!state.chapterFinished || !state.currentEnding || Object.hasOwn(RETURN_SCENES, state.currentSceneId)) return state;
  const morning = state.flags.morningChoice;
  if (morning !== 'walk' && morning !== 'write') return state;
  const opening = morning === 'walk'
    ? state.currentEnding === 'distant_guarded' ? 'return_gate' : 'return_corner'
    : state.memories.some(m => m.id === 'mem_lia_wrote_note') ? 'return_note' : 'return_drawing';
  return {
    ...state, currentSceneId: opening, perspective: RETURN_SCENES[opening].perspective,
    chapterFinished: false, currentEnding: null,
    flags: { ...state.flags, doorEnding: state.currentEnding, chapterFinished: false },
    seenSceneIds: Array.from(new Set([...state.seenSceneIds, opening])),
  };
}
