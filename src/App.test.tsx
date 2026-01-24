import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the title", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", {
        name: /react \+ vue \+ typescript bootstrap/i,
      })
    ).toBeInTheDocument();
  });

  it("displays initial count as 0", () => {
    render(<App />);
    expect(screen.getByText(/カウント: 0/)).toBeInTheDocument();
  });

  it("increments count when button is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    const incrementButton = screen.getByRole("button", { name: /増やす/ });
    await user.click(incrementButton);

    expect(screen.getByText(/カウント: 1/)).toBeInTheDocument();
  });

  it("resets count when reset button is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    const incrementButton = screen.getByRole("button", { name: /増やす/ });
    const resetButton = screen.getByRole("button", { name: /リセット/ });

    await user.click(incrementButton);
    await user.click(incrementButton);
    expect(screen.getByText(/カウント: 2/)).toBeInTheDocument();

    await user.click(resetButton);
    expect(screen.getByText(/カウント: 0/)).toBeInTheDocument();
  });
});
