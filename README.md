# Senior Frontend Engineer 面試題 - 解題思路

## 快速開始

```bash
npm install
npm run dev
```

開啟 http://localhost:5173 查看三題的實作成果。

---

# 題目一：倒數計時器

## 1. 問題理解

### 1.1 需求摘要

實作一個 React 倒數計時器，具備以下功能：
- 從使用者輸入的分鐘/秒數開始倒數
- START：開始或重新開始計時
- PAUSE/RESUME：暫停或繼續（同一按鈕）
- RESET：重置輸入和顯示

### 1.2 限制條件

- **只能使用 react 模組**（不能用 lodash、moment 等）
- HTML 結構固定（測試用）
- 支援秒數溢位（1 分 65 秒 = 2 分 5 秒）


## 2. 解題思路

### 2.1 第一步：識別狀態

```mermaid
graph TD
    subgraph "需要追蹤的狀態"
        A[minutes - 輸入的分鐘數]
        B[seconds - 輸入的秒數]
        C[timeLeft - 剩餘總秒數]
        D[isRunning - 是否正在運行]
        E[endTime - 結束時間戳記]
    end
```


**思考過程**：
1. 輸入框需要 controlled input → `minutes`, `seconds`
2. 顯示的時間與輸入分離 → `timeLeft`（用總秒數方便計算）
3. 需要知道計時器狀態 → `isRunning`
4. 為了精確計時 → `endTime`（記錄結束時間點）

### 2.2 第二步：設計狀態機

```mermaid
stateDiagram-v2
    [*] --> IDLE: 初始化

    IDLE --> RUNNING: START (time > 0)
    IDLE --> IDLE: START (time = 0)

    RUNNING --> RUNNING: 每秒 tick
    RUNNING --> IDLE: timeLeft = 0
    RUNNING --> PAUSED: PAUSE
    RUNNING --> RUNNING: START (重新開始)

    PAUSED --> RUNNING: RESUME
    PAUSED --> RUNNING: START (重新開始)
    PAUSED --> IDLE: RESET

    RUNNING --> IDLE: RESET

    note right of IDLE
        顯示 00:00
    end note
    note right of RUNNING
        每秒遞減
    end note
    note right of PAUSED
        時間凍結
    end note
```

### 2.3 第三步：選擇計時方案

```mermaid
flowchart TD
    subgraph "方案比較"
        A[setTimeout 遞迴] --> A1[較複雜]
        B[setInterval + 倒數] --> B1[簡單但有精確度問題]
        C[setInterval + 時間戳記] --> C1[精確且可靠]
    end

    C1 --> D[選擇此方案]
```

#### setInterval 的精確度問題

```mermaid
flowchart TD
    subgraph "setInterval 的問題"
        A["setInterval(fn, 1000)"] --> B["只保證 1 秒後放入 Event Queue"]
        B --> C["不保證何時執行"]
        C --> D["如果主執行緒忙碌"]
        D --> E["實際執行可能延遲"]
    end

    subgraph "累積誤差示意"
        F["第 1 秒：延遲 50ms"] --> G["第 2 秒：延遲 80ms"]
        G --> H["第 3 秒：延遲 30ms"]
        H --> I["60 秒後可能累積數秒誤差"]
    end
```

**問題場景**：
- 使用者裝置效能較差
- 主執行緒有大量運算
- 瀏覽器分頁在背景（節流）

#### 解決方案：時間戳記

```mermaid
flowchart LR
    subgraph "倒數計數（有誤差）"
        A1["初始 timeLeft = 60"] --> B1["每次 interval"]
        B1 --> C1["timeLeft = timeLeft - 1"]
        C1 --> D1["❌ 誤差累積"]
    end

    subgraph "時間戳記（精確）"
        A2["記錄 endTime = now + 60秒"] --> B2["每次 interval"]
        B2 --> C2["remaining = endTime - now"]
        C2 --> D2["✓ 永遠精確"]
    end
```

**核心概念**：不記錄「還剩多少」，而是記錄「什麼時候結束」

### 2.4 第四步：處理 React 陷阱

```mermaid
flowchart TD
    subgraph "陷阱 1: 閉包問題"
        A1["setInterval 內的 state 是舊值"]
        A2["解法：使用 useRef 存 endTime"]
        A3["endTimeRef.current = ..."]
        A1 --> A2 --> A3
    end

    subgraph "陷阱 2: Memory Leak"
        B1["元件卸載時 interval 仍在運行"]
        B2["解法：useEffect cleanup"]
        B3["return () => clearInterval(...)"]
        B1 --> B2 --> B3
    end

    subgraph "陷阱 3: 不必要的 re-render"
        C1["interval ID 存在 state 會觸發渲染"]
        C2["解法：使用 useRef"]
        C3["intervalRef.current = ..."]
        C1 --> C2 --> C3
    end
```

## 3. 核心設計解析

### 3.1 計時器核心邏輯

```mermaid
flowchart TD
    A[startInterval 被呼叫] --> B[建立 setInterval 100ms]
    B --> C[每 100ms 執行一次]
    C --> D["計算 remaining = endTime - now"]
    D --> E{remaining <= 0?}
    E -->|Yes| F[停止計時, 設為 0]
    E -->|No| G[更新 timeLeft]
    G --> C

    H[元件卸載] --> I[執行 cleanup]
    I --> J[clearInterval]
```

### 3.2 暫停/繼續的處理

```mermaid
sequenceDiagram
    participant U as 使用者
    participant T as Timer
    participant S as State

    Note over T: endTime = 10:00:30

    U->>T: 按下 PAUSE (現在 10:00:20)
    T->>S: 保存 timeLeft = 10 秒
    T->>T: 停止 interval

    Note over T: 過了 5 秒...

    U->>T: 按下 RESUME (現在 10:00:25)
    T->>T: 重新計算 endTime = 10:00:25 + 10秒
    Note over T: 新 endTime = 10:00:35
    T->>T: 啟動 interval
```

# 題目二：環檢測 (IsCycle Check) - 解題思路

## 1. 問題理解

### 1.1 題目定義


給定 N 個頂點和 N 條有向邊，判斷這個圖是否構成**單一哈密頓環**。

```mermaid
graph LR
    subgraph "是單一環 ✓"
        A1((1)) --> A2((2))
        A2 --> A3((3))
        A3 --> A1
    end

    subgraph "不是單一環 ✗"
        B1((1)) --> B2((2))
        B2 --> B1
        B3((3)) --> B4((4))
        B4 --> B3
    end
```


### 1.2 關鍵觀察

| 特性 | 說明 |
|------|------|
| N 個頂點 | 編號 1 到 N |
| N 條邊 | 恰好 N 條（不多不少） |
| 有向圖 | 邊有方向 |
| 可能有自環 | A[i] = B[i] |
| 可能有重複邊 | 同一對頂點多條邊 |

---

## 2. 解題思路

### 2.1 第一步：思考「環」的定義

```mermaid
flowchart TD
    A[什麼是單一環?] --> B[從任一點出發]
    B --> C[沿著邊走]
    C --> D[訪問所有其他點各一次]
    D --> E[最後回到起點]

    F[數學性質] --> G[每個點恰好有 1 條出邊]
    F --> H[每個點恰好有 1 條入邊]
    F --> I[圖必須是連通的]
```

### 2.2 第二步：推導充要條件

**如果一個圖是單一哈密頓環，則：**

```mermaid
graph TD
    A[單一環的充要條件] --> B["1. 每個頂點 outDegree = 1"]
    A --> C["2. 每個頂點 inDegree = 1"]
    A --> D["3. 使用恰好 N 個頂點 (1~N)"]
    A --> E["4. 圖是連通的"]

    B --> F[從每個點只能走一條路]
    C --> G[每個點只被訪問一次]
    D --> H[沒有遺漏任何頂點]
    E --> I[不是多個獨立的小環]
```

### 2.3 第三步：設計演算法

```mermaid
flowchart TD
    START[開始] --> A[建立圖結構]
    A --> B[統計每個頂點的入度和出度]

    B --> C{所有頂點<br>入度=出度=1?}
    C -->|No| FAIL1[return false]
    C -->|Yes| D[連通性檢查]

    D --> E[從頂點 1 出發]
    E --> F[沿著邊走 N 步]
    F --> G{訪問了 N 個<br>不同的頂點?}
    G -->|No| FAIL2[return false]
    G -->|Yes| H{回到頂點 1?}
    H -->|No| FAIL3[return false]
    H -->|Yes| SUCCESS[return true]
```

---

## 3. 為何需要連通性檢查？

### 3.1 只檢查度數的陷阱

```mermaid
graph LR
    subgraph "測試案例 4: A=[1,2,3,4], B=[2,1,4,3]"
        direction LR
        C1((1)) --> C2((2))
        C2 --> C1
        C3((3)) --> C4((4))
        C4 --> C3
    end
```

| 頂點 | 出度 | 入度 |
|------|------|------|
| 1 | 1 | 1 |
| 2 | 1 | 1 |
| 3 | 1 | 1 |
| 4 | 1 | 1 |

**度數檢查通過，但這是兩個獨立的小環，不是單一環！**

### 3.2 連通性檢查的過程

```mermaid
flowchart LR
    subgraph "從頂點 1 出發走 4 步"
        S1["Step 0: 在 1"] --> S2["Step 1: 走到 2"]
        S2 --> S3["Step 2: 走到 1 (回來了!)"]
        S3 --> S4["只訪問了 2 個頂點"]
        S4 --> S5["visited.size = 2 ≠ 4"]
        S5 --> FAIL["return false ✓"]
    end
```


# 題目三：效能檢查 (Performance Check) - 解題思路



## 1. 問題程式碼

```javascript
const UserList = () => {
  const [users, setUsers] = useState([]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    fetch("https://api.example.com/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <div>
      <h2>User List</h2>
      <button onClick={() => setCount(count + 1)}>Increment: {count}</button>
      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
};
```

---

## 2. 問題分析

### 2.1 React 渲染機制

```mermaid
flowchart TD
    A[State 變化] --> B[觸發 Re-render]
    B --> C[執行整個 Function Component]
    C --> D[產生新的 Virtual DOM]
    D --> E[Diff 比較]
    E --> F[更新真實 DOM]
```

### 2.2 問題一：不必要的重新渲染

```mermaid
flowchart TD
    A["點擊 Increment 按鈕"] --> B["setCount(count + 1)"]
    B --> C["count 狀態改變"]
    C --> D["整個 UserList 重新渲染"]

    D --> E["問題 1: users.map() 重新執行"]
    D --> F["問題 2: 所有 <li> 重新建立"]
    D --> G["問題 3: 即使 users 沒變"]

    E --> H["❌ 浪費 CPU"]
    F --> H
    G --> H
```

**影響**：如果 users 有 1000 筆，每次點擊按鈕都要重新渲染 1000 個 `<li>`

### 2.3 問題二：Inline 函數

```mermaid
flowchart LR
    A["每次渲染"] --> B["建立新的箭頭函數"]
    B --> C["onClick={() => setCount(count + 1)}"]

    C --> D["函數參考變化"]
    D --> E["如果傳給子元件"]
    E --> F["子元件認為 props 改變"]
    F --> G["❌ 觸發不必要的渲染"]
```

### 2.4 問題三：閉包問題

```mermaid
flowchart TD
    A["setCount(count + 1)"] --> B["count 是閉包中的值"]
    B --> C["快速連續點擊"]

    C --> D["第一次點擊: count=0"]
    C --> E["第二次點擊: count=0 (還沒更新!)"]
    C --> F["第三次點擊: count=0"]

    D --> G["結果可能是 1，不是 3"]
    E --> G
    F --> G

    G --> H["❌ 非預期行為"]
```

### 2.5 問題四：缺少錯誤處理

```mermaid
flowchart TD
    A["fetch 呼叫"] --> B{網路錯誤?}
    B -->|Yes| C["沒有 catch"]
    C --> D["❌ 錯誤被吞掉"]

    A --> E{元件卸載?}
    E -->|Yes| F["fetch 還在進行"]
    F --> G["setUsers 在已卸載的元件"]
    G --> H["❌ Memory Leak 警告"]
```



## 3. 解決方案

### 3.1 核心策略：元件拆分

```mermaid
flowchart TD
    subgraph "Before: 單一元件"
        A1[UserList] --> B1[count state]
        A1 --> C1[users state]
        B1 --> D1["任一 state 變化 = 全部重新渲染"]
        C1 --> D1
    end

    subgraph "After: 元件拆分"
        A2[App] --> B2[Counter]
        A2 --> C2[UserList]
        B2 --> D2[count state]
        C2 --> E2[users state]
        D2 --> F2["count 變化只影響 Counter"]
        E2 --> G2["users 變化只影響 UserList"]
    end
```

### 3.2 優化後的架構

```mermaid
graph TD
    subgraph "優化後的元件結構"
        App["OptimizedUserList"]
        Counter["Counter<br/>(獨立狀態)"]
        UserList["UserList<br/>(獨立狀態)"]
        UserItem["UserItem<br/>(React.memo)"]

        App --> Counter
        App --> UserList
        UserList --> UserItem
    end
```



## 4. 各優化技術詳解

### 4.1 useCallback

```mermaid
flowchart TD
    A["沒有 useCallback"] --> B["每次渲染建立新函數"]
    B --> C["函數參考改變"]
    C --> D["傳給子元件 = 子元件重新渲染"]

    E["有 useCallback"] --> F["函數被快取"]
    F --> G["依賴不變 = 同一個函數參考"]
    G --> H["子元件 props 不變 = 不重新渲染"]
```

```typescript
// ❌ 每次渲染都是新函數
<button onClick={() => setCount(count + 1)}>

// ✅ 函數參考穩定
const handleIncrement = useCallback(() => {
  setCount(prev => prev + 1);
}, []);

<button onClick={handleIncrement}>
```

### 4.2 函數式更新

```mermaid
flowchart LR
    subgraph "直接更新"
        A1["setCount(count + 1)"]
        A1 --> B1["使用閉包中的 count"]
        B1 --> C1["可能是過期的值"]
    end

    subgraph "函數式更新"
        A2["setCount(prev => prev + 1)"]
        A2 --> B2["React 傳入最新的 prev"]
        B2 --> C2["永遠正確"]
    end
```

### 4.3 React.memo

```mermaid
flowchart TD
    A["父元件重新渲染"] --> B["子元件接收 props"]

    B --> C{使用 memo?}
    C -->|No| D["子元件一律重新渲染"]
    C -->|Yes| E{"props 改變?"}

    E -->|Yes| F["重新渲染"]
    E -->|No| G["跳過渲染 ✓"]
```


### 4.4 AbortController

```mermaid
sequenceDiagram
    participant C as Component
    participant F as fetch
    participant S as Server

    C->>F: 發起請求
    F->>S: HTTP Request

    Note over C: 元件卸載

    C->>F: controller.abort()
    F-->>C: AbortError

    Note over C: 不會呼叫 setState
```

---

## 5. 最終架構

```mermaid
graph TD
    subgraph "優化後的元件結構"
        App["PerformanceCheck"]
        Counter["Counter<br/>(獨立狀態)"]
        UserList["UserList<br/>(獨立狀態 + memo)"]
        UserItem["UserItem<br/>(memo)"]

        App --> Counter
        App --> UserList
        UserList --> UserItem
    end
```

## 6. 設計決策總結

| 決策 | 理由 |
|------|------|
| Counter 獨立成元件 | count 狀態變化不影響 UserList 渲染 |
| UserList 獨立成元件 | users 狀態變化不影響 Counter 渲染 |
| UserItem 使用 memo | 列表項目多時，避免全部重新渲染 |
| useCallback 包裝 handler | 保持函數參考穩定，搭配 memo 才有效 |
| 函數式更新 setState | 避免閉包捕捉過期的 state 值 |
| AbortController | 元件卸載時取消請求，避免 memory leak |
