import type React from "react";
import { useState } from "react";
import "./App.css";

function App(): React.ReactElement {
  const [count, setCount] = useState(0);

  const incrementCount = (): void => {
    setCount(prev => prev + 1);
  };

  const resetCount = (): void => {
    setCount(0);
  };

  return (
    <div className="app">
      <h1>React + Vue + TypeScript Bootstrap</h1>
      <p>カウント: {count}</p>
      <div className="button-group">
        <button type="button" onClick={incrementCount}>
          増やす
        </button>
        <button type="button" onClick={resetCount}>
          リセット
        </button>
      </div>
    </div>
  );
}

export default App;
