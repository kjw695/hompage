// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AdminDashboard from './pages/Admin/AdminDashboard';

function App() {
  return (
    <Router>
      <Routes>
        {/* 관리자 루트 */}
        <Route path="/admin" element={<AdminDashboard />} />
        
        {/* 메인 루트 (기사 로그인 화면 예정) */}
        <Route path="/" element={
          <div className="flex flex-col items-center justify-center h-screen bg-slate-100">
            <h1 className="text-4xl font-black text-slate-800 mb-4 tracking-tighter">
              휴무 관리 시스템 <span className="text-blue-600">PRO</span>
            </h1>
            <p className="text-slate-500 mb-8 font-medium">8,000명 기사님과 40명의 관리자를 위한 솔루션</p>
            <a href="/admin" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-xl shadow-slate-200">
              관리자 모드 시작하기
            </a>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
