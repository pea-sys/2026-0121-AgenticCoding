import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHanoiGame } from './useHanoiGame';

describe('useHanoiGame フック♪', () => {
  describe('ゲーム初期化♪', () => {
    it('デフォルト難易度（easy=3枚）でゲーム状態を初期化できる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      expect(result.current.gameState.discCount).toBe(3);
      expect(result.current.gameState.moveCount).toBe(0);
      expect(result.current.gameState.isComplete).toBe(false);
    });

    it('難易度を指定してゲーム状態を初期化できる♪', () => {
      const { result } = renderHook(() => useHanoiGame('hard'));
      expect(result.current.gameState.discCount).toBe(5);
    });
  });

  describe('ゲーム操作♪', () => {
    it('moveBetweenTowers を呼び出して円盤を移動できる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      act(() => {
        result.current.moveBetweenTowers('A', 'B');
      });
      expect(result.current.gameState.moveCount).toBe(1);
      expect(result.current.gameState.towers[0].discs.length).toBe(2);
      expect(result.current.gameState.towers[1].discs.length).toBe(1);
    });

    it('ゲームをリセットできる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      act(() => {
        result.current.moveBetweenTowers('A', 'B');
        result.current.moveBetweenTowers('A', 'C');
      });
      expect(result.current.gameState.moveCount).toBe(2);
      act(() => {
        result.current.resetGame();
      });
      expect(result.current.gameState.moveCount).toBe(0);
      expect(result.current.gameState.towers[0].discs.length).toBe(3);
      expect(result.current.gameState.towers[1].discs.length).toBe(0);
    });

    it('難易度を変更してゲームをリセットできる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      act(() => {
        result.current.setDifficulty('hard');
      });
      expect(result.current.gameState.discCount).toBe(5);
      expect(result.current.gameState.moveCount).toBe(0);
      expect(result.current.gameState.towers[0].discs.length).toBe(5);
    });
  });

  describe('ゲーム状態の取得♪', () => {
    it('最適な移動回数を計算できる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      expect(result.current.getOptimalMoves()).toBe(7); // 2^3 - 1
    });

    it('移動が可能かチェックできる♪', () => {
      const { result } = renderHook(() => useHanoiGame());
      expect(result.current.canMove('A', 'B')).toBe(true);
      expect(result.current.canMove('B', 'C')).toBe(false);
    });
  });
});
