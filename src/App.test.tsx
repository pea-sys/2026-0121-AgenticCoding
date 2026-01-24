import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App component♪', () => {
  it('ハノイの塔ゲーム画面が表示される♪', () => {
    render(<App />);
    expect(screen.getByText(/ハノイの塔へようこそ/i)).toBeInTheDocument();
    expect(screen.getByText(/全ての円盤をA塔からC塔に移動させよう/i)).toBeInTheDocument();
  });

  it('難易度ボタンが表示される♪', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /かんたん/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ふつう/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /むずかしい/i })).toBeInTheDocument();
  });

  it('ゲーム統計が表示される♪', () => {
    render(<App />);
    const labels = screen.getAllByText(/移動回数:/);
    expect(labels.length).toBeGreaterThan(0);
    const optimalLabels = screen.getAllByText(/最小移動回数:/);
    expect(optimalLabels.length).toBeGreaterThan(0);
  });

  it('リセットボタンが表示される♪', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /リセット/i })).toBeInTheDocument();
  });

  it('難易度を変更できる♪', async () => {
    const user = userEvent.setup();
    render(<App />);

    const hardButton = screen.getByRole('button', { name: /むずかしい/i });
    await user.click(hardButton);

    expect(hardButton).toHaveClass('active');
  });
});
