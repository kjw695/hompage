import React, { useState, useMemo } from 'react';
import { Layers, Trash2, MapPin, Users, Truck } from 'lucide-react';

const RegionalManagementPage = ({ groups, setGroups, drivers = [], setDrivers, routes = {}, setRoutes }) => {
  const [newGroup, setNewGroup] = useState({ camp: '', name: '' });

  // 🚀 1. 캠프 목록: 노선관리 데이터 기준 (중복 제거)
  const availableCamps = useMemo(() => {
    if (!routes) return [];
    const camps = Object.values(routes).map(r => r.camp).filter(Boolean);
    return [...new Set(camps)].sort();
  }, [routes]);

  // 🚀 2. 노선/기사를 그룹에 넣다 뺐다 하는 함수
  const toggleItemToGroup = (type, itemId, groupId) => {
    if (type === 'route') {
      const updated = { ...routes };
      if (updated[itemId]) {
        updated[itemId].groupId = updated[itemId].groupId === groupId ? null : groupId;
        setRoutes(updated);
      }
    } else {
      const updated = drivers.map(d => 
        d.id === itemId ? { ...d, groupId: d.groupId === groupId ? null : groupId } : d
      );
      setDrivers(updated);
    }
  };

  const handleAddGroup = () => {
    if (!newGroup.camp || !newGroup.name) return alert("캠프와 권역명을 선택/입력하세요.");
    setGroups([...groups, { ...newGroup, id: Date.now().toString() }]);
    setNewGroup({ ...newGroup, name: '' });
  };

  return (
    <div className="flex-1 p-8 bg-slate-50 overflow-y-auto text-left">
      <div className="max-w-6xl mx-auto space-y-8">
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2 uppercase tracking-tighter">
          <Layers className="text-blue-600" size={28} /> Regional Management
        </h2>

        {/* 권역 등록 구역 (캠프 선택) */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase">소속 캠프 선택</label>
            <select value={newGroup.camp} onChange={e => setNewGroup({...newGroup, camp: e.target.value})} className="w-full px-5 py-3 bg-slate-100 rounded-2xl text-sm font-bold outline-none border-2 border-transparent focus:border-blue-500">
              <option value="">캠프 선택</option>
              {availableCamps.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase">권역(그룹) 이름</label>
            <input value={newGroup.name} onChange={e => setNewGroup({...newGroup, name: e.target.value})} className="w-full px-5 py-3 bg-slate-100 rounded-2xl text-sm font-bold outline-none border-2 border-transparent focus:border-blue-500" placeholder="예: 1권역(불당)" />
          </div>
          <div className="flex items-end">
            <button onClick={handleAddGroup} className="w-full bg-blue-600 text-white py-3.5 rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg">그룹 생성</button>
          </div>
        </div>

        {/* 🚀 권역 게시판 (캠프별 노선 & 기사 배치) */}
        <div className="grid grid-cols-1 gap-8">
          {groups.map(group => (
            <div key={group.id} className="bg-white rounded-[2rem] shadow-md border border-slate-200 overflow-hidden">
              <div className="bg-slate-800 px-8 py-4 flex justify-between items-center text-white font-black">
                <span className="bg-blue-500 px-2 py-0.5 rounded text-[10px] uppercase">{group.camp}</span>
                <span className="text-lg">{group.name}</span>
                <button onClick={() => setGroups(groups.filter(g => g.id !== group.id))} className="text-slate-400 hover:text-red-400"><Trash2 size={18}/></button>
              </div>
              
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 1. 이 캠프의 노선들 */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase"><Truck size={14}/> 소속 노선 설정</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(routes).filter(rn => routes[rn].camp === group.camp).map(rn => (
                      <button key={rn} onClick={() => toggleItemToGroup('route', rn, group.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${routes[rn].groupId === group.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 text-slate-400'}`}>
                        {rn} {routes[rn].groupId === group.id ? '✓' : '+'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. 이 캠프의 기사님들 */}
                <div className="space-y-4 border-l border-slate-50 pl-8">
                  <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase"><Users size={14}/> 소속 기사 설정</div>
                  <div className="flex flex-wrap gap-2">
                    {drivers.filter(d => d.team === group.camp).map(d => (
                      <button key={d.id} onClick={() => toggleItemToGroup('driver', d.id, group.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${d.groupId === group.id ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-100 text-slate-400'}`}>
                        {d.name} {d.groupId === group.id ? '✓' : '+'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RegionalManagementPage;