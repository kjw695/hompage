import React, { useState } from 'react';
import { Search, Edit2, Trash2, X, Check, ShieldCheck } from 'lucide-react';

const DriverManagementPage = ({ drivers, setDrivers, routes }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);

  const handleDelete = (id, name) => {
    if (window.confirm(`${name} 기사님을 삭제하시겠습니까?`)) {
      setDrivers(drivers.filter(d => d.id !== id));
    }
  };

  const startEdit = (driver) => {
    // 🚀 [수정] team 데이터가 배열이 아닐 경우를 대비해 배열로 초기화
    setEditingDriver({ 
      ...driver, 
      team: Array.isArray(driver.team) ? driver.team : [driver.team],
      mainRoute: driver.mainRoute || "", 
      isBackup: driver.isBackup || false 
    });
    setIsEditModalOpen(true);
  };

  // 🚀 [추가] 캠프 중복 선택 토글 함수
  const toggleTeam = (campName) => {
    const currentTeams = editingDriver.team || [];
    if (currentTeams.includes(campName)) {
      // 이미 선택된 캠프면 제거 (최소 1개는 유지되도록 로직 구성 가능)
      setEditingDriver({
        ...editingDriver,
        team: currentTeams.filter(t => t !== campName)
      });
    } else {
      // 선택 안 된 캠프면 추가
      setEditingDriver({
        ...editingDriver,
        team: [...currentTeams, campName]
      });
    }
  };

  const handleUpdate = () => {
    setDrivers(drivers.map(d => d.id === editingDriver.id ? editingDriver : d));
    setIsEditModalOpen(false);
  };

  const filteredDrivers = drivers.filter(d => 
    d.name.includes(searchTerm) || d.id.includes(searchTerm)
  );

  return (
    <div className="flex-1 bg-white flex flex-col h-full overflow-hidden text-left font-sans">
      {/* 상단 헤더 */}
      <div className="p-4 md:p-6 border-b bg-slate-50 shrink-0 flex justify-between items-center gap-4">
        <div className="min-w-fit">
          <h2 className="text-lg md:text-xl font-black text-slate-800 tracking-tighter italic uppercase whitespace-nowrap">기사 관리</h2>
          <p className="text-[10px] md:text-xs text-slate-500 font-bold mt-1 whitespace-nowrap">
            전체 등록 기사: <span className="text-blue-600">{drivers.length}</span>명
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="기사 검색..." 
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 📊 가로 스크롤 영역 */}
      <div className="flex-1 overflow-auto bg-slate-50/30">
        <div className="inline-block min-w-full align-middle">
          <table className="min-w-[800px] w-full border-collapse bg-white">
            <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm">
              <tr className="text-[11px] font-black text-slate-500 border-b uppercase">
                <th className="px-6 py-4 text-left w-16 whitespace-nowrap">NO.</th>
                <th className="px-6 py-4 text-left whitespace-nowrap">캠프명</th>
                <th className="px-6 py-4 text-left whitespace-nowrap">기사 ID</th>
                <th className="px-6 py-4 text-left whitespace-nowrap">성명</th>
                <th className="px-6 py-4 text-left whitespace-nowrap">배정 노선</th>
                <th className="px-6 py-4 text-right whitespace-nowrap">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDrivers.map((driver, index) => (
                <tr key={driver.id} className={`hover:bg-blue-50/30 transition-colors group ${driver.isNew ? 'bg-red-50/50' : ''}`}>
                  <td className="px-6 py-4 text-xs font-bold text-slate-400 whitespace-nowrap">{index + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1">
                      {/* 🚀 중복 캠프가 모두 배지로 표시되도록 기존 UI 유지 */}
                      {(Array.isArray(driver.team) ? driver.team : [driver.team]).map(t => (
                        <span key={t} className="bg-slate-800 text-white px-2 py-0.5 rounded text-[10px] font-black">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-slate-900 font-mono whitespace-nowrap">{driver.id}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-700 whitespace-nowrap">
                    {driver.name}
                    {driver.isNew && <span className="ml-2 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded font-black">NEW</span>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black ${driver.mainRoute ? 'text-blue-600' : 'text-slate-300 italic'}`}>
                        {driver.mainRoute || "미배정"}
                      </span>
                      {driver.isBackup && (
                        <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-black border border-emerald-200 uppercase">Backup</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => startEdit(driver)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit2 size={14}/></button>
                      <button onClick={() => handleDelete(driver.id, driver.name)} className="p-2 text-slate-400 hover:text-rose-600 transition-colors"><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 모달 */}
      {isEditModalOpen && editingDriver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm md:max-w-md overflow-hidden animate-in zoom-in duration-200 text-left">
            <div className="bg-[#0f172a] p-4 text-white flex justify-between items-center shrink-0 font-black italic uppercase">
              <h3 className="text-sm">Edit Driver Info</h3>
              <button onClick={() => setIsEditModalOpen(false)}><X size={20}/></button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">성명 (ID: {editingDriver.id})</label>
                <p className="text-base font-black text-slate-800">{editingDriver.name}</p>
              </div>

              {/* 🚀 [해결] 캠프 중복 선택 영역 추가 (기존 UI 스타일 유지) */}
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">소속 캠프 중복 선택</label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(routes).map(camp => (
                    <button
                      key={camp}
                      onClick={() => toggleTeam(camp)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all border ${
                        editingDriver.team?.includes(camp)
                          ? 'bg-slate-800 text-white border-slate-800 shadow-md'
                          : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {camp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">배정 노선</label>
                <select 
                  value={editingDriver.mainRoute}
                  onChange={(e) => setEditingDriver({...editingDriver, mainRoute: e.target.value})}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-black outline-none focus:border-blue-500 bg-slate-50"
                >
                  <option value="">노선 선택</option>
                  {(Array.isArray(editingDriver.team) ? editingDriver.team : [editingDriver.team]).map(t => 
                    (routes[t] || []).map(r => <option key={`${t}-${r}`} value={r}>{`[${t}] ${r}`}</option>)
                  )}
                </select>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-xs font-black text-slate-700">백업 기사 설정</span>
                <button 
                  onClick={() => setEditingDriver({...editingDriver, isBackup: !editingDriver.isBackup})}
                  className={`w-10 h-5 rounded-full transition-all flex items-center px-1 ${editingDriver.isBackup ? 'bg-emerald-500' : 'bg-slate-300'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${editingDriver.isBackup ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-50 mt-4">
                <button onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3 text-xs font-bold text-slate-500">취소</button>
                <button onClick={handleUpdate} className="flex-1 py-3 text-xs font-black bg-blue-600 text-white rounded-xl shadow-lg">저장 완료</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverManagementPage;