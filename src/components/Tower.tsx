import type React from 'react';
import { DiscComponent } from './Disc';
import type { Tower } from '../types/hanoi';
import './Tower.css';

interface TowerProps {
  tower: Tower;
  selectedDiscId?: number;
  onDiscClick?: (towerName: 'A' | 'B' | 'C') => void;
}

/**
 * 杭コンポーネント♪
 */
export const TowerComponent: React.FC<TowerProps> = ({
  tower,
  selectedDiscId,
  onDiscClick,
}) => {
  // 杭には最大5つの円盤が置ける
  const MAX_DISCS = 5;
  const emptySlots = MAX_DISCS - tower.discs.length;

  return (
    <div className="tower-container">
      <button
        type="button"
        className="tower-column"
        onClick={() => onDiscClick?.(tower.id)}
      >
        {/* 空いているスロットを表示 */}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <div key={`${tower.id}-empty-${i}`} className="disc-slot-empty" />
        ))}

        {/* 円盤を表示（下から順に）*/}
        {tower.discs.length > 0 && (
          <div className="tower-discs">
            {tower.discs.map((disc) => (
              <DiscComponent
                key={disc.id}
                disc={disc}
                isSelected={selectedDiscId === disc.id}
                asButton={false}
              />
            ))}
          </div>
        )}
      </button>

      {/* 杭の名前を表示 */}
      <div className="tower-label">{tower.id}</div>

      {/* 杭の土台を表示 */}
      <div className="tower-base" />
    </div>
  );
};

TowerComponent.displayName = 'Tower';
