import type React from 'react';
import { useState } from 'react';
import { BoardComponent } from './components/Board';
import { useHanoiGame } from './hooks/useHanoiGame';
import type { Difficulty } from './types/hanoi';
import './App.css';

/**
 * ハノイの塔のメインアプリケーション♪
 */
function App(): React.ReactElement {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [selectedTower, setSelectedTower] = useState<'A' | 'B' | 'C' | undefined>();
  const {
    gameState,
    moveBetweenTowers,
    resetGame,
    setDifficulty: changeDifficulty,
    getOptimalMoves,
    canMove,
  } = useHanoiGame(difficulty);

  /**
   * 杭をクリックした時の処理♪
   */
  const handleTowerClick = (tower: 'A' | 'B' | 'C'): void => {
    // 最初に杭をクリック
    if (!selectedTower) {
      if (gameState.towers[tower.charCodeAt(0) - 'A'.charCodeAt(0)].discs.length > 0) {
        setSelectedTower(tower);
      }
      return;
    }

    // 同じ杭をクリック（選択解除）
    if (selectedTower === tower) {
      setSelectedTower(undefined);
      return;
    }

    // 異なる杭をクリック（移動試行）
    if (canMove(selectedTower, tower)) {
      moveBetweenTowers(selectedTower, tower);
      setSelectedTower(undefined);
    } else {
      // 移動不可能な場合、選択を変更
      if (
        gameState.towers[tower.charCodeAt(0) - 'A'.charCodeAt(0)].discs
          .length > 0
      ) {
        setSelectedTower(tower);
      } else {
        setSelectedTower(undefined);
      }
    }
  };

  /**
   * 難易度を変更した時の処理♪
   */
  const handleDifficultyChange = (newDifficulty: Difficulty): void => {
    setDifficulty(newDifficulty);
    changeDifficulty(newDifficulty);
    setSelectedTower(undefined);
  };

  /**
   * ゲームをリセットした時の処理♪
   */
  const handleReset = (): void => {
    resetGame();
    setSelectedTower(undefined);
  };

  const optimalMoves = getOptimalMoves();
  const isGameWon = gameState.isComplete;

  return (
    <div className="app">
      <h1>🗼 ハノイの塔へようこそ♪</h1>

      {/* ゲーム説明 */}
      <div className="game-info">
        <p>全ての円盤をA塔からC塔に移動させよう!</p>
        <p className="rules">
          📏 ルール: 大きい円盤の上に小さい円盤を乗せることはできません
        </p>
      </div>

      {/* 難易度選択 */}
      <div className="difficulty-panel">
        <h2>難易度を選択♪</h2>
        <div className="difficulty-buttons">
          <button
            type="button"
            className={`difficulty-btn ${difficulty === 'easy' ? 'active' : ''}`}
            onClick={() => handleDifficultyChange('easy')}
          >
            かんたん (3枚)
          </button>
          <button
            type="button"
            className={`difficulty-btn ${difficulty === 'normal' ? 'active' : ''}`}
            onClick={() => handleDifficultyChange('normal')}
          >
            ふつう (4枚)
          </button>
          <button
            type="button"
            className={`difficulty-btn ${difficulty === 'hard' ? 'active' : ''}`}
            onClick={() => handleDifficultyChange('hard')}
          >
            むずかしい (5枚)
          </button>
        </div>
      </div>

      {/* ゲーム統計 */}
      <div className="game-stats">
        <div className="stat-item">
          <span className="stat-label">移動回数:</span>
          <span className="stat-value">{gameState.moveCount}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">最小移動回数:</span>
          <span className="stat-value">{optimalMoves}</span>
        </div>
        {isGameWon && (
          <div className="stat-item win-message">
            🎉 クリア! おめでとう!
          </div>
        )}
      </div>

      {/* ゲームボード */}
      <div className="game-board">
        <BoardComponent
          gameState={gameState}
          selectedTowerId={selectedTower}
          onTowerClick={handleTowerClick}
        />
      </div>

      {/* コントロールパネル */}
      <div className="control-panel">
        <button type="button" className="reset-btn" onClick={handleReset}>
          リセット
        </button>
        {isGameWon && (
          <button
            type="button"
            className="next-btn"
            onClick={handleReset}
          >
            次のステージへ
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
