import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DiscComponent } from './Disc';
import { TowerComponent } from './Tower';
import { BoardComponent } from './Board';
import type { Disc, Tower, GameState } from '../types/hanoi';

describe('ビジュアルコンポーネント♪', () => {
  describe('DiscComponent♪', () => {
    const mockDisc: Disc = {
      id: 0,
      size: 1,
      color: '#FF6B6B',
    };

    it('円盤を正しく描画できる♪', () => {
      render(<DiscComponent disc={mockDisc} />);
      const disc = screen.getByText('1');
      expect(disc).toBeInTheDocument();
    });

    it('クリック時にコールバックが発火する♪', () => {
      const onClick = vi.fn();
      const { container } = render(
        <DiscComponent disc={mockDisc} onClick={onClick} />,
      );
      const disc = container.querySelector('.disc') as HTMLButtonElement;
      disc?.click();
      expect(onClick).toHaveBeenCalled();
    });

    it('selected クラスが正しく適用される♪', () => {
      const { container } = render(
        <DiscComponent disc={mockDisc} isSelected={true} />,
      );
      const disc = container.querySelector('.disc');
      expect(disc).toHaveClass('selected');
    });
  });

  describe('TowerComponent♪', () => {
    const mockTower: Tower = {
      id: 'A',
      discs: [
        { id: 0, size: 3, color: '#FFD93D' },
        { id: 1, size: 2, color: '#FFA500' },
        { id: 2, size: 1, color: '#FF6B6B' },
      ],
    };

    it('杭を正しく描画できる♪', () => {
      render(<TowerComponent tower={mockTower} />);
      const label = screen.getByText('A');
      expect(label).toBeInTheDocument();
    });

    it('杭に含まれる全ての円盤を描画できる♪', () => {
      render(<TowerComponent tower={mockTower} />);
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('クリック時にコールバックが発火する♪', () => {
      const onClick = vi.fn();
      const { container } = render(
        <TowerComponent tower={mockTower} onDiscClick={onClick} />,
      );
      const column = container.querySelector('.tower-column') as HTMLButtonElement;
      column?.click();
      expect(onClick).toHaveBeenCalledWith('A');
    });

    it('空の杭を描画できる♪', () => {
      const emptyTower: Tower = { id: 'B', discs: [] };
      const { container } = render(<TowerComponent tower={emptyTower} />);
      const emptySlots = container.querySelectorAll('.disc-slot-empty');
      expect(emptySlots.length).toBe(5);
    });
  });

  describe('BoardComponent♪', () => {
    const mockGameState: GameState = {
      towers: [
        {
          id: 'A',
          discs: [
            { id: 0, size: 3, color: '#FFD93D' },
            { id: 1, size: 2, color: '#FFA500' },
            { id: 2, size: 1, color: '#FF6B6B' },
          ],
        },
        { id: 'B', discs: [] },
        { id: 'C', discs: [] },
      ],
      moveCount: 0,
      moves: [],
      isComplete: false,
      discCount: 3,
    };

    it('3つの杭を全て描画できる♪', () => {
      render(<BoardComponent gameState={mockGameState} />);
      expect(screen.getByText('A')).toBeInTheDocument();
      expect(screen.getByText('B')).toBeInTheDocument();
      expect(screen.getByText('C')).toBeInTheDocument();
    });

    it('杭クリック時にコールバックが発火する♪', () => {
      const onClick = vi.fn();
      render(
        <BoardComponent gameState={mockGameState} onTowerClick={onClick} />,
      );
      const towers = screen.getByText('A').closest('.tower-label');
      const column = towers?.parentElement?.querySelector('.tower-column') as HTMLButtonElement;
      column?.click();
      expect(onClick).toHaveBeenCalled();
    });
  });
});
