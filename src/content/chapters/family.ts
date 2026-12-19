export type Seat = 'Alex' | 'Lia';
type Pair = [string, string];
interface Round {
  title: string;
  setting: string;
  Alex: { thought: string; lines: Pair };
  Lia: { thought: string; lines: Pair };
  prompt: string;
  plans: Pair;
  results: Pair;
}

export const rounds: Round[] = [
  {
    title: 'Uma folha só',
    setting: 'A turma de Lia vai montar um varal de pássaros de papel. Em casa, sobrou uma única folha azul. Tem um mapa desenhado no verso.',
    Alex: {
      thought: 'É o mapa da primeira vez que Lia foi sozinha até a padaria. Guardei até o desvio que ela fez para ver o gato amarelo.',
      lines: ['“Vamos copiar o mapa no caderno antes de dobrar a folha?”', '“E se a gente dobrar de um jeito que dê para ver o caminho?”'],
    },
    Lia: {
      thought: 'Quero usar esse azul. Se eu errar uma dobra, talvez nem pareça um pássaro. E se alguém perguntar por que tem uma padaria na asa?',
      lines: ['“Quero fazer um rascunho antes de mexer na folha.”', '“A padaria podia virar uma das penas. Me ajuda a achar o vinco?”'],
    },
    prompt: 'O que vocês gostariam de preservar ao transformar a folha?',
    plans: ['Copiar o mapa e fazer uma ave de asas azuis.', 'Deixar o caminho à mostra em uma das asas.'],
    results: [
      'Lia copia as ruas. Alex desenha o gato de memória, com três bigodes enormes. O pássaro de papel ganha duas asas bem azuis.',
      'Uma linha sai do bico, dobra a esquina e termina na ponta da asa. A padaria virou uma pena, como se sempre tivesse sido uma.',
    ],
  },
  {
    title: 'Uma rajada no pátio',
    setting: 'O vento vira a primeira fileira do varal. O pássaro de Lia escapa do pregador e aterrissa numa poça. A ponta de uma asa se rasga.',
    Alex: {
      thought: 'Quando eu tinha a idade dela, alguém consertava meus trabalhos sem perguntar. Quase fiz igual. Já estou com a fita na mão.',
      lines: ['“Posso segurar a asa enquanto você cola?”', '“Trouxe um lápis dourado. Você pensou em mudar o desenho?”'],
    },
    Lia: {
      thought: 'O som do papel rasgando ainda está na minha cabeça. Quero tentar de novo, mas minhas mãos estão tremendo um pouco.',
      lines: ['“Quero que a emenda fique bem discreta. Segura aqui?”', '“Se o rasgo virasse um raio de sol, será que ficava bonito?”'],
    },
    prompt: 'De que ajuda Lia precisa agora? Qual parte ela pode escolher fazer?',
    plans: ['Unir a asa pelo verso, com um pedaço de fita.', 'Transformar o rasgo em uma pena dourada.'],
    results: [
      'Alex estica a fita. Lia encosta as duas pontas do papel e passa o polegar sobre a emenda. A asa volta a abrir.',
      'Lia contorna o rasgo com o lápis. Alex aponta uma fresta de luz. Quando o pássaro gira, o dourado aparece e desaparece.',
    ],
  },
  {
    title: 'A história do voo',
    setting: 'A professora oferece um lugar no centro do varal e pergunta se Lia quer contar de onde veio a ideia. A turma se aproxima.',
    Alex: {
      thought: 'Estou com vontade de contar a história do mapa. Mas a professora perguntou a Lia, e ela ainda não respondeu.',
      lines: ['“Se quiser, eu seguro o pássaro enquanto você conta.”', '“Podemos pendurar um bilhete e deixar a turma ler.”'],
    },
    Lia: {
      thought: 'Ensaiar na cozinha foi fácil. Aqui tem tanta gente. Eu queria que conhecessem o gato amarelo, só não sei por onde começar.',
      lines: ['“Posso começar pelo gato? Fica do meu lado?”', '“Quero desenhar uma legenda. Cabe um gato pequenininho aqui.”'],
    },
    prompt: 'Como dividir a história com a turma de um jeito que deixe Lia à vontade?',
    plans: ['Contar a história juntos, com Lia abrindo a conversa.', 'Prender ao fio uma legenda ilustrada por Lia.'],
    results: [
      '“Tudo começou com um gato de três bigodes.” Lia faz uma pausa. Um colega pergunta sobre o quarto bigode. Alex deixa a resposta para ela.',
      'O bilhete fica logo abaixo da asa. Antes do fim do recreio, aparecem mais dois gatos de papel fazendo companhia ao pássaro.',
    ],
  },
];

type Phase = 'intro' | 'handoff' | 'card' | 'together' | 'result' | 'finish';
type Pick = 0 | 1;
type Line = Pick | null;
export interface FamilyGame {
  phase: Phase;
  seat: Seat;
  round: number;
  Alex: Line;
  Lia: Line;
  plans: Pick[];
}
export type FamilyAction =
  | { type: 'begin' | 'reveal' | 'cover' | 'next' | 'again' }
  | { type: 'line'; pick: Line; seat: Seat }
  | { type: 'plan'; pick: Pick };

export const initialFamily: FamilyGame = { phase:'intro', seat:'Alex', round:0, Alex:null, Lia:null, plans:[] };

export function familyStep(game: FamilyGame, action: FamilyAction): FamilyGame {
  const { phase, seat } = game;
  if (action.type === 'begin' && phase === 'intro') return { ...game, phase:'handoff' };
  if (action.type === 'reveal' && phase === 'handoff') return { ...game, phase:'card' };
  if (action.type === 'cover' && phase === 'card') return { ...game, phase:'handoff' };
  if (action.type === 'line' && phase === 'card' && action.seat === seat) {
    return seat === 'Alex' ? { ...game, Alex:action.pick, seat:'Lia', phase:'handoff' }
                           : { ...game, Lia:action.pick, phase:'together' };
  }
  if (action.type === 'plan' && phase === 'together') {
    return { ...game, plans:[...game.plans,action.pick], Alex:null, Lia:null, phase:'result' };
  }
  if (action.type === 'next' && phase === 'result') {
    if (game.round === rounds.length - 1) return { ...game, phase:'finish' };
    return { ...game, phase:'handoff', round:game.round+1, seat:'Alex' };
  }
  if (action.type === 'again' && phase === 'finish') return { ...initialFamily, phase:'handoff' };
  return game;
}

export function recall(plans: Pick[]): string {
  if (!plans.length) return '';
  const wing = plans[0] ? 'O mapa ainda atravessa a asa.' : 'O mapa ficou guardado no caderno.';
  if (plans.length === 1) return wing;
  return wing + (plans[1] ? ' A pena dourada reflete o sol.' : ' Só de perto dá para ver a fita.');
}
