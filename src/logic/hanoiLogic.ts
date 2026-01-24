import type {
  Disc,
  GameState,
  DiscSize,
} from '../types/hanoi';

/**
 * 初期ゲーム状態を作成する♪
 */
export function createInitialGameState(discCount: number): GameState {
  const discs: Disc[] = [];
  for (let i = discCount; i >= 1; i--) {
    discs.push({
      id: discCount - i,
      size: i as DiscSize,
      color: getColorBySize(i as DiscSize),
    });
  }

  return {
    towers: [
      { id: 'A', discs },
      { id: 'B', discs: [] },
      { id: 'C', discs: [] },
    ],
    moveCount: 0,
    moves: [],
    isComplete: false,
    discCount,
  };
}

/**
 * 円盤のサイズから色を決定する♪
 */
function getColorBySize(size: DiscSize): string {
  const colors: Record<DiscSize, string> = {
    1: '#FF6B6B', // 赤
    2: '#FFA500', // オレンジ
    3: '#FFD93D', // 黄色
    4: '#6BCB77', // 緑
    5: '#4D96FF', // 青
  };
  return colors[size];
}

/**
 * 2つの杭の間で移動が可能かチェックする♪
 */
export function canMoveBetweenTowers(
  state: GameState,
  from: 'A' | 'B' | 'C',
  to: 'A' | 'B' | 'C',
): boolean {
  if (from === to) return false;

  const fromIndex = getTowerIndex(from);
  const toIndex = getTowerIndex(to);

  const fromTower = state.towers[fromIndex];
  const toTower = state.towers[toIndex];

  // 元の杭が空の場合は移動不可
  if (fromTower.discs.length === 0) {
    return false;
  }

  // 移動する円盤
  const discToMove = fromTower.discs[fromTower.discs.length - 1];

  // 先の杭が空の場合は常に移動可能
  if (toTower.discs.length === 0) {
    return true;
  }

  // 先の杭の一番上の円盤
  const topDiscOfToTower = toTower.discs[toTower.discs.length - 1];

  // 移動する円盤が先の一番上の円盤より小さい場合のみ移動可能
  return discToMove.size < topDiscOfToTower.size;
}

/**
 * 2つの杭の間で円盤を移動する♪
 */
export function moveBetweenTowers(
  state: GameState,
  from: 'A' | 'B' | 'C',
  to: 'A' | 'B' | 'C',
): boolean {
  if (!canMoveBetweenTowers(state, from, to)) {
    return false;
  }

  const fromIndex = getTowerIndex(from);
  const toIndex = getTowerIndex(to);

  // 移動を実行
  const disc = state.towers[fromIndex].discs.pop();
  if (disc) {
    state.towers[toIndex].discs.push(disc);
    state.moveCount++;
    state.moves.push({ from, to });

    // ゲーム完了をチェック
    state.isComplete = isGameComplete(state);

    return true;
  }

  return false;
}

/**
 * ゲームが完了したかをチェックする♪
 */
export function isGameComplete(state: GameState): boolean {
  // 全ての円盤がC塔にある場合、完了
  return (
    state.towers[0].discs.length === 0 &&
    state.towers[1].discs.length === 0 &&
    state.towers[2].discs.length === state.discCount
  );
}

/**
 * 杭のIDからインデックスに変換する♪
 */
function getTowerIndex(id: 'A' | 'B' | 'C'): number {
  return id.charCodeAt(0) - 'A'.charCodeAt(0);
}

/**
 * 最適な移動回数を計算する♪
 */
export function calculateOptimalMoves(discCount: number): number {
  return 2 ** discCount - 1;
}
