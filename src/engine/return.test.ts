import { describe, expect, it } from 'vitest';
import type { GameState } from '../types';
import { playMorning } from '../content/chapters/morning_13';
import { beginReturn, RETURN_SCENES } from '../content/chapters/return_13';
import { evaluateCondition } from './conditionEvaluator';
import { createInitialState, createStateManager } from './stateManager';

const door: GameState = { ...createInitialState(), currentEnding: 'safe_connection',
  currentSceneId: 'door_ending_safe_connection', chapterFinished: true };

function reload(state: GameState) {
  const disk = { getItem: () => JSON.stringify(state), setItem: () => {} };
  return createStateManager(() => disk).getState();
}

describe('Na volta da escola', () => {
  it('continua um save anterior sem perder a escolha de manhã nem duplicar lembranças', () => {
    expect(beginReturn(door)).toBe(door);
    const oldSave = reload(playMorning(door, 'walk'));
    const fresh = beginReturn(oldSave);
    expect(fresh.currentSceneId).toBe('return_corner');
    expect(beginReturn(fresh)).toBe(fresh);
    expect(reload(fresh)).toEqual(fresh);
    expect(fresh.flags.doorEnding).toEqual(oldSave.currentEnding);
    expect(fresh.memories).toEqual(oldSave.memories);
    expect(fresh.chapterFinished).toBe(false);
    expect(oldSave.chapterFinished).toBe(true);
  });

  it('distingue o portão, a esquina, o desenho e o bilhete e permite concluir cada ramo', () => {
    const reached = new Set<string>();
    const endings = new Set<string>();
    const openings = new Set<string>();
    function visit(state: GameState, path: string[] = []) {
      const scene = RETURN_SCENES[state.currentSceneId];
      expect(scene).toBeDefined();
      expect(path).not.toContain(scene.id);
      reached.add(scene.id);
      const options = scene.choices.filter(c => evaluateCondition(c.condition, state));
      expect(options.length).toBeGreaterThan(0);
      expect(options.length).toBeLessThanOrEqual(4);
      for (const option of options) {
        if (option.nextSceneId === 'chapter_reflection_screen') {
          expect(scene.endingType).toBeDefined();
          endings.add(scene.endingType!);
        } else {
          visit({ ...state, currentSceneId: option.nextSceneId }, [...path, scene.id]);
        }
      }
    }
    for (const currentEnding of ['safe_connection', 'repaired_boundary', 'distant_guarded'] as const) {
      for (const morning of ['walk', 'write'] as const) {
        for (const note of [false, true]) {
          const state = playMorning({ ...door, currentEnding, currentSceneId: 'door_ending_' + currentEnding }, morning);
          if (note) state.memories.push({ ...state.memories[0], id: 'mem_lia_wrote_note' });
          const start = beginReturn(state);
          openings.add(start.currentSceneId);
          const plan = RETURN_SCENES.return_plan.choices.filter(c => evaluateCondition(c.condition, start)).map(c => c.id);
          expect(plan.includes('note_again')).toBe(note);
          expect(plan.includes('corner_again')).toBe(morning === 'walk');
          visit(start);
        }
      }
    }
    expect(openings.size).toBe(4);
    expect(reached.size).toBe(Object.keys(RETURN_SCENES).length);
    expect(endings).toEqual(new Set(['written_together', 'side_by_side', 'evening_promise']));
  });

  it('restaura qualquer cena nova com a perspectiva e o desfecho corretos', () => {
    const start = beginReturn(playMorning(door, 'write'));
    for (const scene of Object.values(RETURN_SCENES)) {
      const next = reload({ ...start, currentSceneId: scene.id, chapterFinished: Boolean(scene.isEnding) });
      expect(next.currentSceneId).toBe(scene.id);
      expect(next.perspective).toBe(scene.perspective);
      expect(next.currentEnding).toBe(scene.endingType ?? null);
      if (scene.isEnding) expect(beginReturn(next)).toBe(next);
    }
  });
});
