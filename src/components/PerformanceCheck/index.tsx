import { useState, useEffect, useCallback } from 'react';
import Counter from './Counter';
import UserList from './UserList';

// ============================================
// 原始有問題的程式碼
// ============================================
interface ProblematicUserListProps {
  enableLogging?: boolean;
}

const ProblematicUserList = ({ enableLogging = false }: ProblematicUserListProps) => {
  const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const mockUsers = [
      { id: 1, name: 'Alice Johnson' },
      { id: 2, name: 'Bob Smith' },
      { id: 3, name: 'Charlie Brown' },
      { id: 4, name: 'Diana Prince' },
      { id: 5, name: 'Eve Williams' },
    ];
    setUsers(mockUsers);
  }, []);

  if (enableLogging) {
    console.log('ProblematicUserList rendered');
  }

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Increment: {count}</button>
      <ul style={{ margin: 0, paddingLeft: '20px' }}>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
};

// ============================================
// 優化後的程式碼
// ============================================
interface OptimizedUserListProps {
  enableLogging?: boolean;
}

const OptimizedUserList = ({ enableLogging = false }: OptimizedUserListProps) => {
  if (enableLogging) {
    console.log('OptimizedUserList rendered');
  }

  return (
    <div>
      <Counter enableLogging={enableLogging} />
      <UserList enableLogging={enableLogging} />
    </div>
  );
};

// ============================================
// 主頁面元件
// ============================================
const PerformanceCheck = () => {
  const [showConsoleHint, setShowConsoleHint] = useState(true);
  const [enableLogging, setEnableLogging] = useState(true);

  const toggleLogging = useCallback(() => {
    setEnableLogging((prev) => !prev);
  }, []);

  return (
    <div>
      <h2>題目三：效能檢查 (Performance Check)</h2>

      {/* 控制面板 */}
      <div style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '20px',
        flexWrap: 'wrap',
      }}>
        {showConsoleHint && (
          <div style={{
            flex: 1,
            minWidth: '300px',
            backgroundColor: 'rgba(255, 193, 7, 0.2)',
            border: '1px solid #ffc107',
            padding: '10px 15px',
            borderRadius: '4px',
            color: '#ffc107',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span>
              <strong>提示：</strong>開啟 Console 觀察渲染行為差異
            </span>
            <button onClick={() => setShowConsoleHint(false)}>
              關閉
            </button>
          </div>
        )}

        <button
          onClick={toggleLogging}
          style={{
            padding: '10px 16px',
            backgroundColor: enableLogging ? '#51cf66' : '#868e96',
            color: enableLogging ? '#000' : '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
          }}
        >
          Console Log: {enableLogging ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* 問題分析 */}
      <section style={{ marginBottom: '30px' }}>
        <h3>問題分析</h3>
        <div style={{
          backgroundColor: 'rgba(100, 100, 100, 0.2)',
          padding: '15px',
          borderRadius: '4px',
          border: '1px solid rgba(150, 150, 150, 0.3)'
        }}>
          <h4 style={{ color: '#ff6b6b', marginTop: 0 }}>原始程式碼的效能問題：</h4>
          <ol style={{ lineHeight: '1.8', margin: 0 }}>
            <li>
              <strong style={{ color: '#ffd43b' }}>不必要的重新渲染：</strong>
              <span style={{ opacity: 0.9 }}>
                點擊 Increment 按鈕時，count 狀態改變導致整個元件重新渲染
              </span>
            </li>
            <li>
              <strong style={{ color: '#ffd43b' }}>Inline 函數每次重新建立：</strong>
              <code style={{
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                padding: '2px 6px',
                borderRadius: '3px',
                color: '#69db7c'
              }}>{'onClick={() => setCount(count + 1)}'}</code>
            </li>
            <li>
              <strong style={{ color: '#ffd43b' }}>閉包問題：</strong>
              <span style={{ opacity: 0.9 }}>
                直接使用 <code style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  color: '#69db7c'
                }}>count + 1</code> 而非函數式更新
              </span>
            </li>
            <li>
              <strong style={{ color: '#ffd43b' }}>缺少錯誤處理：</strong>
              <span style={{ opacity: 0.9 }}>
                fetch 沒有 catch 處理，也沒有處理元件卸載時的 memory leak
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* 對比展示 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* 原始版本 */}
        <section style={{
          border: '2px solid #ff6b6b',
          padding: '15px',
          borderRadius: '8px',
          backgroundColor: 'rgba(255, 107, 107, 0.1)'
        }}>
          <h3 style={{ color: '#ff6b6b', marginTop: 0 }}>
            原始版本（有問題）
          </h3>
          <p style={{ fontSize: '14px', opacity: 0.7, margin: '0 0 15px 0' }}>
            點擊按鈕 → 整個列表重新渲染
          </p>
          <ProblematicUserList enableLogging={enableLogging} />
        </section>

        {/* 優化版本 */}
        <section style={{
          border: '2px solid #51cf66',
          padding: '15px',
          borderRadius: '8px',
          backgroundColor: 'rgba(81, 207, 102, 0.1)'
        }}>
          <h3 style={{ color: '#51cf66', marginTop: 0 }}>
            優化版本
          </h3>
          <p style={{ fontSize: '14px', opacity: 0.7, margin: '0 0 15px 0' }}>
            點擊按鈕 → 只有 Counter 重新渲染
          </p>
          <OptimizedUserList enableLogging={enableLogging} />
        </section>
      </div>

      {/* 優化方案說明 */}
      <section style={{ marginTop: '30px' }}>
        <h3>優化方案</h3>
        <div style={{
          backgroundColor: 'rgba(100, 100, 100, 0.2)',
          padding: '15px',
          borderRadius: '4px',
          border: '1px solid rgba(150, 150, 150, 0.3)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>1. 元件拆分（核心優化）</h4>
              <p style={{ opacity: 0.9, fontSize: '14px' }}>
                將 Counter 和 UserList 拆成獨立元件，彼此狀態互不影響。
              </p>
            </div>

            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>2. useCallback 穩定函數</h4>
              <pre style={{
                backgroundColor: '#1e1e1e',
                color: '#d4d4d4',
                padding: '10px',
                borderRadius: '4px',
                overflow: 'auto',
                border: '1px solid #333',
                fontSize: '12px',
                margin: 0,
              }}>
{`const handleIncrement = useCallback(() => {
  setCount(prev => prev + 1);
}, []);`}
              </pre>
            </div>

            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>3. 函數式更新</h4>
              <pre style={{
                backgroundColor: '#1e1e1e',
                color: '#d4d4d4',
                padding: '10px',
                borderRadius: '4px',
                overflow: 'auto',
                border: '1px solid #333',
                fontSize: '12px',
                margin: 0,
              }}>
{`// ✗ 閉包問題
setCount(count + 1)

// ✓ 函數式更新
setCount(prev => prev + 1)`}
              </pre>
            </div>

            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>4. AbortController</h4>
              <pre style={{
                backgroundColor: '#1e1e1e',
                color: '#d4d4d4',
                padding: '10px',
                borderRadius: '4px',
                overflow: 'auto',
                border: '1px solid #333',
                fontSize: '12px',
                margin: 0,
              }}>
{`useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal });
  return () => controller.abort();
}, []);`}
              </pre>
            </div>

            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>5. React.memo</h4>
              <pre style={{
                backgroundColor: '#1e1e1e',
                color: '#d4d4d4',
                padding: '10px',
                borderRadius: '4px',
                overflow: 'auto',
                border: '1px solid #333',
                fontSize: '12px',
                margin: 0,
              }}>
{`// 用於接收 props 的子元件
const UserItem = memo(({ name }) => (
  <li>{name}</li>
));`}
              </pre>
            </div>

            <div>
              <h4 style={{ color: '#74c0fc', marginTop: 0 }}>6. memo 使用時機</h4>
              <p style={{ opacity: 0.9, fontSize: '14px', margin: 0 }}>
                <strong style={{ color: '#ffd43b' }}>何時用：</strong>接收 props 的子元件<br />
                <strong style={{ color: '#ff6b6b' }}>何時不用：</strong>自己管理狀態的頂層元件
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PerformanceCheck;
