import type React from 'react';
import { TowerComponent } from './Tower';
import type { GameState } from '../types/hanoi';
import './Board.css';

interface BoardProps {
  gameState: GameState;
  selectedTowerId?: 'A' | 'B' | 'C';
  onTowerClick?: (towerId: 'A' | 'B' | 'C') => void;
}

/**
 * ハノイの塔ゲームボードコンポーネント♪
 */
export const BoardComponent: React.FC<BoardProps> = ({
  gameState,
  selectedTowerId,
  onTowerClick,
}) => {
  // 選択された杭から移動する円盤の ID を取得
  const getSelectedDiscId = (): number | undefined => {
    if (!selectedTowerId) return undefined;
    const towerIndex =
      selectedTowerId.charCodeAt(0) - 'A'.charCodeAt(0);
    const tower = gameState.towers[towerIndex];
    if (tower.discs.length === 0) return undefined;
    return tower.discs[tower.discs.length - 1].id;
  };

  const selectedDiscId = getSelectedDiscId();

  return (
    <div className="board-container">
      <div className="towers-display">
        {gameState.towers.map((tower) => (
          <TowerComponent
            key={tower.id}
            tower={tower}
            selectedDiscId={
              selectedTowerId === tower.id ? selectedDiscId : undefined
            }
            onDiscClick={onTowerClick}
          />
        ))}
      </div>
    </div>
  );
};

BoardComponent.displayName = 'Board';
