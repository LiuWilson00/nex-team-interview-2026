import { useState, useCallback } from 'react';

interface CounterProps {
  enableLogging?: boolean;
}

/**
 * 獨立的計數器元件
 * - 狀態隔離：count 狀態變化不會影響其他元件
 * - 使用 useCallback 穩定函數參考
 * - 使用函數式更新避免閉包問題
 *
 * 注意：此元件不使用 React.memo，因為：
 * 1. 它是獨立元件，沒有從父元件接收會變化的 props
 * 2. memo 只在父元件 re-render 但 props 不變時有效
 * 3. 這裡的重點是「狀態隔離」，不是 memo
 */
const Counter = ({ enableLogging = false }: CounterProps) => {
  const [count, setCount] = useState(0);

  // 使用 useCallback 確保函數參考穩定
  // 使用函數式更新 (prev => prev + 1) 避免閉包問題
  const handleIncrement = useCallback(() => {
    setCount((prev) => prev + 1);
  }, []);

  if (enableLogging) {
    console.log('Counter rendered');
  }

  return (
    <button onClick={handleIncrement}>
      Increment: {count}
    </button>
  );
};

export default Counter;
