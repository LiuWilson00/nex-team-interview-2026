import { useState, useEffect, memo } from 'react';

interface User {
  id: number;
  name: string;
}

interface UserListProps {
  enableLogging?: boolean;
}

interface UserItemProps {
  name: string;
  enableLogging?: boolean;
}

/**
 * 單一使用者項目元件
 * 使用 React.memo 避免不必要的重新渲染
 *
 * memo 在這裡有效是因為：
 * - 它接收 props (name)
 * - 如果父元件 re-render 但 name 沒變，memo 會阻止重新渲染
 */
const UserItem = memo(({ name, enableLogging }: UserItemProps) => {
  if (enableLogging) {
    console.log(`UserItem "${name}" rendered`);
  }
  return <li>{name}</li>;
});

UserItem.displayName = 'UserItem';

/**
 * 獨立的使用者列表元件
 * - 狀態隔離：users 狀態與其他元件無關
 * - 完整的錯誤處理
 * - 使用 AbortController 避免 memory leak
 */
const UserList = memo(({ enableLogging = false }: UserListProps) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 使用 AbortController 處理元件卸載時的請求取消
    const controller = new AbortController();
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        // 模擬 API 呼叫（實際環境中替換為真實 API）
        // const res = await fetch('https://api.example.com/users', {
        //   signal: controller.signal
        // });
        //
        // if (!res.ok) {
        //   throw new Error(`HTTP error! status: ${res.status}`);
        // }
        //
        // const data = await res.json();

        // 模擬延遲和資料
        await new Promise((resolve) => setTimeout(resolve, 500));

        const mockUsers: User[] = [
          { id: 1, name: 'Alice Johnson' },
          { id: 2, name: 'Bob Smith' },
          { id: 3, name: 'Charlie Brown' },
          { id: 4, name: 'Diana Prince' },
          { id: 5, name: 'Eve Williams' },
        ];

        // 檢查是否已被取消
        if (isMounted && !controller.signal.aborted) {
          setUsers(mockUsers);
          setLoading(false);
        }
      } catch (err) {
        // 忽略 AbortError（元件卸載導致的取消）
        if (isMounted && err instanceof Error && err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      }
    };

    fetchUsers();

    // Cleanup：元件卸載時取消請求
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  if (enableLogging) {
    console.log('UserList rendered');
  }

  if (loading) {
    return <p style={{ opacity: 0.6 }}>Loading users...</p>;
  }

  if (error) {
    return <p style={{ color: '#ff6b6b' }}>Error: {error}</p>;
  }

  return (
    <ul style={{ margin: 0, paddingLeft: '20px' }}>
      {users.map((user) => (
        <UserItem key={user.id} name={user.name} enableLogging={enableLogging} />
      ))}
    </ul>
  );
});

UserList.displayName = 'UserList';

export default UserList;
