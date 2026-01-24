import { useState, useCallback } from 'react';
import type { GameState, Difficulty } from '../types/hanoi';
import {
  createInitialGameState,
  canMoveBetweenTowers,
  moveBetweenTowers,
  calculateOptimalMoves,
} from '../logic/hanoiLogic';
import { DIFFICULTY_TO_DISC_COUNT } from '../types/hanoi';

/**
 * ハノイの塔のゲーム状態を管理する React フック♪
 */
export function useHanoiGame(initialDifficulty: Difficulty = 'easy') {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(DIFFICULTY_TO_DISC_COUNT[initialDifficulty]),
  );
  const [difficulty, setDifficultyState] = useState<Difficulty>(
    initialDifficulty,
  );

  /**
   * 2つの杭の間で円盤を移動する♪
   */
  const move = useCallback(
    (from: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C') => {
      setGameState((prevState) => {
        const newState = JSON.parse(JSON.stringify(prevState)) as GameState;
        moveBetweenTowers(newState, from, to);
        return newState;
      });
    },
    [],
  );

  /**
   * ゲームをリセットする♪
   */
  const reset = useCallback(() => {
    setGameState(
      createInitialGameState(DIFFICULTY_TO_DISC_COUNT[difficulty]),
    );
  }, [difficulty]);

  /**
   * 難易度を変更してゲームをリセットする♪
   */
  const changeDifficulty = useCallback((newDifficulty: Difficulty) => {
    setDifficultyState(newDifficulty);
    setGameState(
      createInitialGameState(DIFFICULTY_TO_DISC_COUNT[newDifficulty]),
    );
  }, []);

  /**
   * 2つの杭の間で移動が可能かチェックする♪
   */
  const canMove = useCallback(
    (from: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C'): boolean => {
      return canMoveBetweenTowers(gameState, from, to);
    },
    [gameState],
  );

  /**
   * 最適な移動回数を取得する♪
   */
  const getOptimalMoves = useCallback((): number => {
    return calculateOptimalMoves(gameState.discCount);
  }, [gameState.discCount]);

  return {
    gameState,
    difficulty,
    moveBetweenTowers: move,
    resetGame: reset,
    setDifficulty: changeDifficulty,
    canMove,
    getOptimalMoves,
  };
}
