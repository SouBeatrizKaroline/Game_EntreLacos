import { describe, expect, it } from 'vitest';
import { familyStep, initialFamily, recall, rounds } from '../content/chapters/family';

describe('O varal de pássaros', () => {
  it('exige a entrega do aparelho e não aceita respostas adiantadas ou repetidas', () => {
    const handoff = familyStep(initialFamily, { type: 'begin' });
    expect(familyStep(handoff, { type: 'plan', pick: 0 })).toBe(handoff);
    const alex = familyStep(handoff, { type: 'reveal' });
    expect(familyStep(alex, { type: 'cover' })).toEqual(handoff);
    const answer = { type: 'line', seat: 'Alex', pick: 0 } as const;
    const passed = familyStep(alex, answer);
    expect(passed).toMatchObject({ phase: 'handoff', seat: 'Lia' });
    expect(familyStep(passed, answer)).toBe(passed);
    const lia = familyStep(passed, { type: 'reveal' });
    expect(familyStep(lia, answer)).toBe(lia);
    expect(familyStep(lia, { type: 'cover' })).toEqual(passed);
  });

  it('permite passar todas as cartas e guarda apenas os planos até o fim', () => {
    const endings = new Set<string>();
    for (let route = 0; route < 8; route++) {
      let game = familyStep(initialFamily, { type: 'begin' });
      for (let i = 0; i < rounds.length; i++) {
        for (const seat of ['Alex', 'Lia'] as const) {
          expect(game).toMatchObject({ seat, phase: 'handoff', round: i });
          game = familyStep(game, { type: 'reveal' });
          game = familyStep(game, { type: 'line', seat, pick: null });
        }
        expect(game.phase).toBe('together');
        const pick = (route >> i) & 1 ? 1 : 0;
        game = familyStep(game, { type: 'plan', pick });
        expect(game).toMatchObject({ phase: 'result', Alex: null, Lia: null });
        expect(game.plans[i]).toBe(pick);
        game = familyStep(game, { type: 'next' });
      }
      expect(game.phase).toBe('finish');
      endings.add(recall(game.plans) + rounds[2].results[game.plans[2]]);
      expect(familyStep(game, { type: 'again' })).toEqual({ ...initialFamily, phase: 'handoff' });
    }
    expect(endings.size).toBe(8);
  });
});
