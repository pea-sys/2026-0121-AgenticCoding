import type React from 'react';
import type { Disc } from '../types/hanoi';
import './Disc.css';

interface DiscProps {
  disc: Disc;
  isSelected?: boolean;
  onClick?: () => void;
  asButton?: boolean;
}

/**
 * 円盤コンポーネント♪
 */
export const DiscComponent: React.FC<DiscProps> = ({
  disc,
  isSelected = false,
  onClick,
  asButton = true,
}) => {
  const widthPercentages: Record<number, number> = {
    1: 40,
    2: 50,
    3: 60,
    4: 70,
    5: 80,
  };

  const width = widthPercentages[disc.size];

  const element = (
    <div
      className={`disc ${isSelected ? 'selected' : ''}`}
      style={{
        width: `${width}%`,
        backgroundColor: disc.color,
      }}
    >
      <span className="disc-size">{disc.size}</span>
    </div>
  );

  if (asButton) {
    return (
      <button
        type="button"
        className={`disc ${isSelected ? 'selected' : ''}`}
        style={{
          width: `${width}%`,
          backgroundColor: disc.color,
        }}
        onClick={onClick}
      >
        <span className="disc-size">{disc.size}</span>
      </button>
    );
  }

  return element;
};

DiscComponent.displayName = 'Disc';
