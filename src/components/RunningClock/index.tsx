import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * 將總秒數格式化為 mm:ss 格式
 */
const formatTime = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * 計算輸入的分鐘和秒數的總秒數
 * 支援秒數溢位（如 1 分 65 秒 = 125 秒）
 */
const calculateTotalSeconds = (minutes: number, seconds: number): number => {
  return minutes * 60 + seconds;
};

/**
 * 自訂 Hook：封裝倒數計時器邏輯
 *
 * 使用時間戳記方式計算剩餘時間，避免 setInterval 不精確的問題
 * - 記錄結束時間點（endTime）
 * - 每次 interval 用 Date.now() 計算真實剩餘時間
 * - 即使 interval 延遲執行，顯示時間仍然準確
 */
const useCountdown = () => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const endTimeRef = useRef<number>(0);  // 記錄結束時間戳記

  // 清除計時器
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // 啟動 interval（使用時間戳記計算剩餘時間）
  const startInterval = useCallback(() => {
    clearTimer();
    // 使用較短的間隔（100ms）讓顯示更即時，因為計算很輕量
    intervalRef.current = window.setInterval(() => {
      const now = Date.now();
      const remaining = Math.ceil((endTimeRef.current - now) / 1000);

      if (remaining <= 0) {
        clearTimer();
        setIsRunning(false);
        setTimeLeft(0);
      } else {
        setTimeLeft(remaining);
      }
    }, 100);
  }, [clearTimer]);

  // 元件卸載時清除 interval
  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  // 開始計時：設定結束時間戳記
  const start = useCallback((totalSeconds: number) => {
    clearTimer();
    if (totalSeconds > 0) {
      // 計算結束時間 = 現在時間 + 總秒數
      endTimeRef.current = Date.now() + (totalSeconds * 1000);
      setTimeLeft(totalSeconds);
      setIsRunning(true);
      startInterval();
    } else {
      setTimeLeft(0);
      setIsRunning(false);
    }
  }, [clearTimer, startInterval]);

  // 暫停/繼續
  const togglePause = useCallback(() => {
    if (timeLeft > 0) {
      if (isRunning) {
        // 暫停：停止 interval，timeLeft 保持當前值
        clearTimer();
        setIsRunning(false);
      } else {
        // 繼續：根據當前 timeLeft 重新計算結束時間
        endTimeRef.current = Date.now() + (timeLeft * 1000);
        startInterval();
        setIsRunning(true);
      }
    }
  }, [timeLeft, isRunning, clearTimer, startInterval]);

  // 重置
  const reset = useCallback(() => {
    clearTimer();
    endTimeRef.current = 0;
    setTimeLeft(0);
    setIsRunning(false);
  }, [clearTimer]);

  return {
    timeLeft,
    isRunning,
    start,
    togglePause,
    reset,
  };
};

const RunningClock = () => {
  // 輸入框狀態（controlled inputs）
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  // 使用自訂 Hook 管理計時器
  const { timeLeft, isRunning, start, togglePause, reset } = useCountdown();

  // 使用 useCallback 穩定函數參考
  const handleMinutesChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setMinutes(Number(e.target.value) || 0);
  }, []);

  const handleSecondsChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSeconds(Number(e.target.value) || 0);
  }, []);

  const handleStart = useCallback(() => {
    const total = calculateTotalSeconds(minutes, seconds);
    start(total);
  }, [minutes, seconds, start]);

  const handleReset = useCallback(() => {
    setMinutes(0);
    setSeconds(0);
    reset();
  }, [reset]);

  return (
    <div>
      <h2>題目一：倒數計時器 (RunningClock)</h2>

      <div style={{ marginBottom: '20px' }}>
        <label>
          <input
            type="number"
            value={minutes}
            onChange={handleMinutesChange}
            style={{ width: '60px', marginRight: '5px' }}
          />
          Minutes
        </label>
        <label style={{ marginLeft: '15px' }}>
          <input
            type="number"
            value={seconds}
            onChange={handleSecondsChange}
            style={{ width: '60px', marginRight: '5px' }}
          />
          Seconds
        </label>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={handleStart}>START</button>
        <button onClick={togglePause}>PAUSE / RESUME</button>
        <button onClick={handleReset}>RESET</button>
      </div>

      <h1
        data-testid="running-clock"
        style={{
          fontFamily: 'monospace',
          fontSize: '3rem',
          color: isRunning ? '#51cf66' : timeLeft > 0 ? '#ffd43b' : undefined,
        }}
      >
        {formatTime(timeLeft)}
      </h1>

      {/* 狀態指示器 */}
      <p style={{ opacity: 0.6, fontSize: '14px' }}>
        狀態：{isRunning ? '運行中' : timeLeft > 0 ? '已暫停' : '待命'}
      </p>
    </div>
  );
};

export default RunningClock;
