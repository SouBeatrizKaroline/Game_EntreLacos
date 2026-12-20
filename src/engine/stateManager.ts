import { z } from 'zod';
import { ENDINGS, type AccessibilitySettings, type GameState } from '../types';
import { SCENES } from '../content/chapters/scenes';

export const SAVE_KEY = 'entre_lacos_save_v1';
const perspective = z.enum(['caregiver', 'child', 'echo_past']);
const score = z.number().finite().min(0).max(10);
const accessibilitySchema = z.object({
  fontSize: z.enum(['sm', 'normal', 'large', 'extra-large']),
  textSpeed: z.enum(['slow', 'normal', 'instant']),
  highContrast: z.boolean(), reducedMotion: z.boolean(), dyslexicFont: z.boolean(), soundIndicators: z.boolean(),
});
const sceneId = z.string().refine(id => Object.hasOwn(SCENES, id));
const saveSchema = z.object({
  version: z.literal(1), currentSceneId: sceneId, perspective,
  relationalState: z.object({
    perceivedSafety: score, truthDisclosureTrust: score, admitMistakeTrust: score,
    supportedAutonomy: score, predictability: score, caregiverLoad: score,
    accumulatedTension: score, repairCapability: score,
  }),
  accessibility: accessibilitySchema,
  memories: z.array(z.object({
    id: z.string(), domain: z.string(), title: z.string(), description: z.string(),
    perspective, agePhase: z.string(), polarity: z.enum(['positive', 'neutral', 'strained']), createdAt: z.number().finite(),
  })),
  flags: z.record(z.union([z.boolean(), z.string(), z.number().finite()])),
  chapterFinished: z.boolean(),
  currentEnding: z.enum(ENDINGS).nullable(),
  seenSceneIds: z.array(sceneId),
  history: z.array(z.object({ sceneId, speakerName: z.string(), text: z.string(), chosenOptionText: z.string() })),
}).refine(state => !state.chapterFinished || Boolean(SCENES[state.currentSceneId]?.endingType));

export function createInitialState(): GameState {
  return {
    version: 1, currentSceneId: 'door_01_corridor_arrival', perspective: 'caregiver',
    relationalState: { perceivedSafety: 5, truthDisclosureTrust: 5, admitMistakeTrust: 5, supportedAutonomy: 5, predictability: 5, caregiverLoad: 5, accumulatedTension: 3, repairCapability: 5 },
    accessibility: { fontSize: 'normal', textSpeed: 'normal', highContrast: false, reducedMotion: false, dyslexicFont: false, soundIndicators: true },
    memories: [], flags: {}, chapterFinished: false, currentEnding: null,
    seenSceneIds: ['door_01_corridor_arrival'], history: [],
  };
}

type StorageProvider = () => Pick<Storage, 'getItem' | 'setItem'>;
export function createStateManager(getStorage: StorageProvider = () => window.localStorage) {
  let state = createInitialState();
  let readBlocked = false;
  let raw: string | null = null;
  try { raw = getStorage().getItem(SAVE_KEY); }
  catch { readBlocked = true; }
  try {
    const parsed = raw ? saveSchema.safeParse(JSON.parse(raw)) : null;
    if (parsed?.success) {
      state = parsed.data;
      const scene = SCENES[state.currentSceneId];
      state.perspective = scene.perspective;
      state.currentEnding = scene.endingType ?? null;
    }
  } catch { /* Malformed JSON uses the initial state. */ }
  const listeners = new Set<(state: GameState) => void>();
  let unsaved = readBlocked;
  const save = () => {
    try {
      const disk = getStorage();
      // An accessibility change or a restart can trigger a save before
      // the player has seen the story on disk. Only fill an empty slot.
      if (readBlocked && disk.getItem(SAVE_KEY) === null) readBlocked = false;
      if (!readBlocked) disk.setItem(SAVE_KEY, JSON.stringify(state));
      unsaved = readBlocked;
    } catch {
      unsaved = true;
    }
    listeners.forEach(listener => listener(state));
  };
  const updateState = (update: (previous: GameState) => GameState) => {
    state = update(state);
    save();
  };
  return {
    getState: () => state,
    hasUnsavedChanges: () => unsaved,
    hasUnreadStory: () => readBlocked,
    retrySave() { if (unsaved) save(); },
    subscribe(listener: (state: GameState) => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    updateState,
    updateAccessibility(settings: Partial<AccessibilitySettings>) {
      updateState(previous => ({ ...previous, accessibility: accessibilitySchema.parse({ ...previous.accessibility, ...settings }) }));
    },
    resetGame() { updateState(previous => ({ ...createInitialState(), accessibility: previous.accessibility })); },
    clearAll() { updateState(() => createInitialState()); },
  };
}

export const stateManager = createStateManager();
