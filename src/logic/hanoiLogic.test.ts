import { describe, it, expect, beforeEach } from 'vitest';
import {
  createInitialGameState,
  canMoveBetweenTowers,
  moveBetweenTowers,
  isGameComplete,
} from './hanoiLogic';
import type { GameState } from '../types/hanoi';

describe('ハノイの塔のゲームロジック♪', () => {
  let gameState: GameState;

  beforeEach(() => {
    gameState = createInitialGameState(3);
  });

  describe('createInitialGameState♪', () => {
    it('3枚の円盤で初期状態を作成できる♪', () => {
      const state = createInitialGameState(3);
      expect(state.towers[0].discs).toHaveLength(3);
      expect(state.towers[1].discs).toHaveLength(0);
      expect(state.towers[2].discs).toHaveLength(0);
      expect(state.moveCount).toBe(0);
      expect(state.discCount).toBe(3);
    });

    it('最大5枚の円盤で初期状態を作成できる♪', () => {
      const state = createInitialGameState(5);
      expect(state.towers[0].discs).toHaveLength(5);
    });

    it('初期状態のA塔の円盤は大きさ順に並んでいる♪', () => {
      const state = createInitialGameState(3);
      const discs = state.towers[0].discs;
      expect(discs[0].size).toBe(3); // 一番下（最大）
      expect(discs[1].size).toBe(2);
      expect(discs[2].size).toBe(1); // 一番上（最小）
    });
  });

  describe('canMoveBetweenTowers♪', () => {
    it('空の杭から円盤は移動できない♪', () => {
      expect(canMoveBetweenTowers(gameState, 'B', 'C')).toBe(false);
    });

    it('より大きい円盤の上には、より小さい円盤を置けない♪', () => {
      // A から最小の円盤(size=1)をBに移動
      moveBetweenTowers(gameState, 'A', 'B');
      // A から中くらいの円盤(size=2)をCに移動
      moveBetweenTowers(gameState, 'A', 'C');
      // B から最小の円盤をCに移動 → size=2 の上に size=1 を置く（OK）
      expect(canMoveBetweenTowers(gameState, 'B', 'C')).toBe(true);
      // C から size=2 をBに移動 → size=1 の上に size=2 を置く（NG）
      expect(canMoveBetweenTowers(gameState, 'C', 'B')).toBe(false);
    });

    it('ハノイの塔のルール：大きい円盤は小さい円盤の上に置けない♪', () => {
      moveBetweenTowers(gameState, 'A', 'B'); // size=1をAからBに移動
      moveBetweenTowers(gameState, 'A', 'C'); // size=2をAからCに移動
      // size=2(Cの一番上)をBに移動 → size=1の上に size=2を置くことはできない
      expect(canMoveBetweenTowers(gameState, 'C', 'B')).toBe(false);
    });

    it('空の杭には、どんな円盤でも置ける♪', () => {
      expect(canMoveBetweenTowers(gameState, 'A', 'B')).toBe(true); // Bは空
      moveBetweenTowers(gameState, 'A', 'B');
      expect(canMoveBetweenTowers(gameState, 'A', 'C')).toBe(true); // Cも空
    });
  });

  describe('moveBetweenTowers♪', () => {
    it('正常な移動を実行できる♪', () => {
      moveBetweenTowers(gameState, 'A', 'B');
      expect(gameState.towers[0].discs).toHaveLength(2);
      expect(gameState.towers[1].discs).toHaveLength(1);
      expect(gameState.towers[1].discs[0].size).toBe(1);
      expect(gameState.moveCount).toBe(1);
    });

    it('移動の履歴を記録できる♪', () => {
      moveBetweenTowers(gameState, 'A', 'B');
      moveBetweenTowers(gameState, 'A', 'C');
      expect(gameState.moves).toHaveLength(2);
      expect(gameState.moves[0]).toEqual({ from: 'A', to: 'B' });
      expect(gameState.moves[1]).toEqual({ from: 'A', to: 'C' });
    });

    it('無効な移動でもエラーは出さず、何もしない♪', () => {
      const initialState = JSON.stringify(gameState);
      moveBetweenTowers(gameState, 'B', 'C'); // B は空
      expect(JSON.stringify(gameState)).toBe(initialState);
    });
  });

  describe('isGameComplete♪', () => {
    it('最初は完了していない♪', () => {
      expect(isGameComplete(gameState)).toBe(false);
    });

    it('全ての円盤がC塔に移動したら完了♪', () => {
      // 3枚の円盤をAからCに移動する最小ステップ
      moveBetweenTowers(gameState, 'A', 'C');
      moveBetweenTowers(gameState, 'A', 'B');
      moveBetweenTowers(gameState, 'C', 'B');
      moveBetweenTowers(gameState, 'A', 'C');
      moveBetweenTowers(gameState, 'B', 'A');
      moveBetweenTowers(gameState, 'B', 'C');
      moveBetweenTowers(gameState, 'A', 'C');
      expect(isGameComplete(gameState)).toBe(true);
    });
  });
});
