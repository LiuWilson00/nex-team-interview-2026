import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import RunningClock from './components/RunningClock';
import IsCycleCheck from './components/IsCycleCheck';
import PerformanceCheck from './components/PerformanceCheck';
import './App.css';

function Home() {
  return (
    <div>
      <h1>資深前端工程師面試題目</h1>
      <nav>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ marginBottom: '10px' }}>
            <Link to="/running-clock">題目一：倒數計時器 (RunningClock)</Link>
          </li>
          <li style={{ marginBottom: '10px' }}>
            <Link to="/is-cycle-check">題目二：環檢測 (IsCycle Check)</Link>
          </li>
          <li style={{ marginBottom: '10px' }}>
            <Link to="/performance-check">題目三：效能檢查 (Performance Check)</Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: '20px' }}>
        <nav style={{ marginBottom: '20px' }}>
          <Link to="/">首頁</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/running-clock" element={<RunningClock />} />
          <Route path="/is-cycle-check" element={<IsCycleCheck />} />
          <Route path="/performance-check" element={<PerformanceCheck />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
