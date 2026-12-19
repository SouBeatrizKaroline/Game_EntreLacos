import type { SceneNode } from '../../types';
import { CHAPTER_DOOR_13_SCENES } from './door_13';
import { RETURN_SCENES } from './return_13';

export const SCENES: Record<string, SceneNode> = { ...CHAPTER_DOOR_13_SCENES, ...RETURN_SCENES };
