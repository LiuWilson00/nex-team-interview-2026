import { useState, useCallback, useMemo } from 'react';

/**
 * 檢查有向圖是否為單一哈密頓環
 *
 * 演算法複雜度：O(N) 時間，O(N) 空間
 *
 * 單一環的充要條件：
 * 1. 每個頂點的出度 = 1
 * 2. 每個頂點的入度 = 1
 * 3. 使用了恰好 N 個頂點（1 到 N）
 * 4. 圖是連通的（從任一點出發可以訪問所有點）
 *
 * @param A - 邊的起點陣列
 * @param B - 邊的終點陣列
 * @returns true 如果圖是單一環，否則 false
 */
function solution(A: number[], B: number[]): boolean {
  const n = A.length;

  // 邊界情況：空陣列
  if (n === 0) return false;

  // 建立鄰接表（每個頂點的下一個頂點）
  const next = new Map<number, number>();

  // 用於度數檢查
  const outDegree = new Array(n + 1).fill(0);
  const inDegree = new Array(n + 1).fill(0);

  // 建立圖並檢查度數
  for (let i = 0; i < n; i++) {
    const from = A[i];
    const to = B[i];

    // 檢查頂點是否在有效範圍內
    if (from < 1 || from > n || to < 1 || to > n) {
      return false;
    }

    outDegree[from]++;
    inDegree[to]++;

    // 提前終止：出度超過 1（同一起點有多條出邊）
    if (outDegree[from] > 1) {
      return false;
    }

    // 提前終止：入度超過 1
    if (inDegree[to] > 1) {
      return false;
    }

    next.set(from, to);
  }

  // 檢查所有頂點 1~N 是否都有恰好入度 1 和出度 1
  for (let v = 1; v <= n; v++) {
    if (outDegree[v] !== 1 || inDegree[v] !== 1) {
      return false;
    }
  }

  // 連通性檢查：從頂點 1 出發，嘗試訪問所有 N 個頂點後回到起點
  let current = 1;
  const visited = new Set<number>();

  for (let step = 0; step < n; step++) {
    if (visited.has(current)) {
      // 提前回到已訪問的點，表示有多個獨立的環
      return false;
    }
    visited.add(current);
    current = next.get(current)!;
  }

  // 走完 N 步後應該回到起點 1
  return current === 1 && visited.size === n;
}

// 測試案例定義
interface TestCase {
  A: number[];
  B: number[];
  expected: boolean;
  description: string;
}

const testCases: TestCase[] = [
  { A: [3, 1, 2], B: [2, 3, 1], expected: true, description: '3→2, 1→3, 2→1 形成單一環' },
  { A: [1, 2, 1], B: [2, 3, 3], expected: false, description: '頂點 1 有 2 條出邊' },
  { A: [1, 2, 3, 4], B: [2, 1, 4, 4], expected: false, description: '頂點 4 入度為 2' },
  { A: [1, 2, 3, 4], B: [2, 1, 4, 3], expected: false, description: '兩個獨立小環（1↔2, 3↔4）' },
  { A: [1, 2, 2, 3, 3], B: [2, 3, 3, 4, 5], expected: false, description: '頂點 2, 3 各有多條出邊' },
  { A: [1], B: [1], expected: true, description: '自環（N=1）' },
  { A: [1, 3, 2, 4], B: [4, 1, 3, 2], expected: true, description: '1→4→2→3→1 長度為 4 的環' },
];

// 共用樣式
const styles = {
  table: {
    borderCollapse: 'collapse' as const,
    width: '100%',
  },
  th: {
    border: '1px solid rgba(150, 150, 150, 0.3)',
    padding: '10px',
    textAlign: 'left' as const,
    backgroundColor: 'rgba(100, 100, 100, 0.2)',
  },
  td: {
    border: '1px solid rgba(150, 150, 150, 0.3)',
    padding: '10px',
  },
  code: {
    fontFamily: 'monospace',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: '2px 6px',
    borderRadius: '3px',
  },
};

const IsCycleCheck = () => {
  const [inputA, setInputA] = useState<string>('[3, 1, 2]');
  const [inputB, setInputB] = useState<string>('[2, 3, 1]');
  const [result, setResult] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [batchResults, setBatchResults] = useState<(boolean | null)[]>([]);

  const handleCheck = useCallback(() => {
    try {
      setError(null);
      const A = JSON.parse(inputA);
      const B = JSON.parse(inputB);

      if (!Array.isArray(A) || !Array.isArray(B)) {
        throw new Error('輸入必須是陣列');
      }
      if (A.length !== B.length) {
        throw new Error('陣列 A 和 B 的長度必須相同');
      }

      const isCycle = solution(A, B);
      setResult(isCycle);
    } catch (err) {
      setError(err instanceof Error ? err.message : '請輸入有效的陣列格式，例如：[1, 2, 3]');
      setResult(null);
    }
  }, [inputA, inputB]);

  const runTestCase = useCallback((testCase: TestCase) => {
    setInputA(JSON.stringify(testCase.A));
    setInputB(JSON.stringify(testCase.B));
    const isCycle = solution(testCase.A, testCase.B);
    setResult(isCycle);
    setError(null);
  }, []);

  // 批次執行所有測試
  const runAllTests = useCallback(() => {
    const results = testCases.map((tc) => solution(tc.A, tc.B));
    setBatchResults(results);
  }, []);

  // 計算批次測試結果
  const batchSummary = useMemo(() => {
    if (batchResults.length === 0) return null;

    const passed = batchResults.filter((r, i) => r === testCases[i].expected).length;
    const total = testCases.length;
    const allPassed = passed === total;

    return { passed, total, allPassed };
  }, [batchResults]);

  return (
    <div>
      <h2>題目二：環檢測 (IsCycle Check)</h2>

      {/* 輸入區塊 */}
      <div style={{
        backgroundColor: 'rgba(100, 100, 100, 0.2)',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px',
        border: '1px solid rgba(150, 150, 150, 0.3)'
      }}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', color: '#74c0fc' }}>
            陣列 A（邊的起點）：
          </label>
          <input
            type="text"
            value={inputA}
            onChange={(e) => setInputA(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid rgba(150, 150, 150, 0.3)',
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              color: 'inherit',
              fontFamily: 'monospace',
            }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', color: '#74c0fc' }}>
            陣列 B（邊的終點）：
          </label>
          <input
            type="text"
            value={inputB}
            onChange={(e) => setInputB(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid rgba(150, 150, 150, 0.3)',
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              color: 'inherit',
              fontFamily: 'monospace',
            }}
          />
        </div>
        <button
          onClick={handleCheck}
          style={{
            padding: '10px 20px',
            backgroundColor: '#228be6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          檢查是否為環
        </button>
      </div>

      {/* 錯誤訊息 */}
      {error && (
        <div style={{
          color: '#ff6b6b',
          backgroundColor: 'rgba(255, 107, 107, 0.1)',
          padding: '10px 15px',
          borderRadius: '4px',
          marginBottom: '20px',
          border: '1px solid rgba(255, 107, 107, 0.3)'
        }}>
          錯誤：{error}
        </div>
      )}

      {/* 結果顯示 */}
      {result !== null && (
        <div style={{
          padding: '15px 20px',
          borderRadius: '8px',
          marginBottom: '20px',
          backgroundColor: result ? 'rgba(81, 207, 102, 0.15)' : 'rgba(255, 107, 107, 0.15)',
          border: `2px solid ${result ? '#51cf66' : '#ff6b6b'}`,
        }}>
          <h3 style={{ margin: 0, color: result ? '#51cf66' : '#ff6b6b' }}>
            結果：{result ? 'true (是單一環)' : 'false (不是單一環)'}
          </h3>
        </div>
      )}

      <hr style={{ margin: '30px 0', borderColor: 'rgba(150, 150, 150, 0.3)' }} />

      {/* 測試案例區塊 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ margin: 0 }}>測試案例</h3>
        <button
          onClick={runAllTests}
          style={{
            padding: '8px 16px',
            backgroundColor: '#fab005',
            color: '#000',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          執行所有測試
        </button>
      </div>

      {/* 批次測試結果摘要 */}
      {batchSummary && (
        <div style={{
          padding: '10px 15px',
          borderRadius: '4px',
          marginBottom: '15px',
          backgroundColor: batchSummary.allPassed ? 'rgba(81, 207, 102, 0.15)' : 'rgba(255, 107, 107, 0.15)',
          border: `1px solid ${batchSummary.allPassed ? '#51cf66' : '#ff6b6b'}`,
        }}>
          測試結果：{batchSummary.passed} / {batchSummary.total} 通過
          {batchSummary.allPassed && ' ✓ 全部通過！'}
        </div>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>A</th>
            <th style={styles.th}>B</th>
            <th style={styles.th}>預期</th>
            <th style={styles.th}>實際</th>
            <th style={styles.th}>說明</th>
            <th style={styles.th}>操作</th>
          </tr>
        </thead>
        <tbody>
          {testCases.map((tc, idx) => {
            const actual = batchResults[idx];
            const isCorrect = actual === tc.expected;

            return (
              <tr key={idx}>
                <td style={{ ...styles.td, ...styles.code }}>
                  {JSON.stringify(tc.A)}
                </td>
                <td style={{ ...styles.td, ...styles.code }}>
                  {JSON.stringify(tc.B)}
                </td>
                <td style={{
                  ...styles.td,
                  color: tc.expected ? '#51cf66' : '#ff6b6b',
                  fontWeight: 'bold'
                }}>
                  {tc.expected ? 'true' : 'false'}
                </td>
                <td style={{
                  ...styles.td,
                  fontWeight: 'bold',
                  color: actual === null ? 'inherit' : isCorrect ? '#51cf66' : '#ff6b6b',
                }}>
                  {actual === null ? '-' : actual ? 'true' : 'false'}
                  {actual !== null && (isCorrect ? ' ✓' : ' ✗')}
                </td>
                <td style={{ ...styles.td, fontSize: '14px', opacity: 0.8 }}>
                  {tc.description}
                </td>
                <td style={styles.td}>
                  <button onClick={() => runTestCase(tc)}>測試</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default IsCycleCheck;
