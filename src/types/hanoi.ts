/**
 * ハノイの塔の基本型定義♪
 */

export type DiscSize = 1 | 2 | 3 | 4 | 5;

/**
 * 円盤を表す型♪
 */
export interface Disc {
  id: number;
  size: DiscSize;
  color: string;
}

/**
 * 杭を表す型♪
 */
export interface Tower {
  id: 'A' | 'B' | 'C';
  discs: Disc[];
}

/**
 * ゲーム状態を表す型♪
 */
export interface GameState {
  towers: [Tower, Tower, Tower];
  moveCount: number;
  moves: Array<{ from: 'A' | 'B' | 'C'; to: 'A' | 'B' | 'C' }>;
  isComplete: boolean;
  discCount: number;
}

/**
 * ゲーム難易度♪
 */
export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_TO_DISC_COUNT: Record<Difficulty, number> = {
  easy: 3,
  normal: 4,
  hard: 5,
};
