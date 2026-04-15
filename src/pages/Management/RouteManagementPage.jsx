import React, { useState } from 'react';
import { Truck, MapPin, Hash, Plus, Check, Layers, Trash2, X, ChevronRight, LayoutGrid } from 'lucide-react';

const RouteManagementPage = ({ routes, routeGroups, setRouteGroups }) => {
  const [selectedUnits, setSelectedUnits] = useState([]); // 현재 선택 중인 노선 조각들
  const [activeCamp, setActiveCamp] = useState(null); // 현재 편집 중인 캠프명

  const camps = Object.keys(routes).sort();

  // 1. 🚀 신규 그룹 추가 (정렬 로직 포함)
  const handleAddGroup = (camp) => {
    if (selectedUnits.length === 0) return alert("선택된 노선이 없습니다.");
    
    // 알파벳/숫자 순 정렬로 데이터 일관성 유지
    const groupString = [...selectedUnits].sort().join(',');
    const currentGroups = routeGroups[camp] || [];
    
    if (currentGroups.includes(groupString)) {
      return alert("이미 동일한 조합의 그룹이 존재합니다.");
    }

    setRouteGroups({
      ...routeGroups,
      [camp]: [...currentGroups, groupString]
    });
    
    setSelectedUnits([]); 
    setActiveCamp(null);
  };

  // 2. 🗑️ 그룹 삭제 (UI 피드백 강화)
  const handleDeleteGroup = (camp, groupToDelete) => {
    if (window.confirm("이 운행 그룹을 삭제하시겠습니까? 배정된 기사 정보에 영향을 줄 수 있습니다.")) {
      const updatedGroups = routeGroups[camp].filter(g => g !== groupToDelete);
      setRouteGroups({
        ...routeGroups,
        [camp]: updatedGroups
      });
    }
  };

  // 노선 선택 토글
  const toggleUnit = (unit) => {
    setSelectedUnits(prev => 
      prev.includes(unit) ? prev.filter(u => u !== unit) : [...prev, unit]
    );
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden text-left font-sans">
      {/* 1. 상단 헤더 */}
      <div className="p-8 bg-white border-b shrink-0 flex justify-between items-center shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Truck size={24} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter italic uppercase italic">노선 관리</h2>
          </div>
          <p className="text-sm text-slate-400 font-bold uppercase tracking-widest pl-12">운행 노선 그룹화 및 편성 관리</p>
        </div>
      </div>

      {/* 2. 메인 콘텐츠 영역 */}
      <div className="flex-1 overflow-auto p-6 md:p-10 scrollbar-hide">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-7xl mx-auto">
          {camps.map((camp) => (
            <div key={camp} className="space-y-6">
              
              {/* --- [섹션 1] 현재 편성된 운행 그룹 카드 --- */}
              <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col transition-all hover:shadow-blue-100/50">
                <div className="bg-slate-900 p-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <span className="font-black text-white text-lg tracking-tight uppercase">{camp} CAMP</span>
                      <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Active Fleet Units</p>
                    </div>
                  </div>
                  <div className="bg-white/10 px-4 py-1.5 rounded-full border border-white/10">
                    <span className="text-white text-xs font-black">{routeGroups[camp]?.length || 0} GROUPS</span>
                  </div>
                </div>

                <div className="p-6 space-y-3 max-h-[380px] overflow-y-auto min-h-[150px]">
                  {routeGroups[camp] && routeGroups[camp].length > 0 ? (
                    routeGroups[camp].map((group, idx) => (
                      <div key={idx} className="group relative flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-blue-50/50 hover:border-blue-200">
                        <div className="flex items-center gap-4 overflow-hidden">
                          <div className="w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-all shadow-sm">
                            <Layers size={14} />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {group.split(',').map((unit, uIdx) => (
                              <React.Fragment key={uIdx}>
                                <span className="text-[13px] font-black text-slate-700 uppercase tracking-tighter">{unit}</span>
                                {uIdx < group.split(',').length - 1 && <ChevronRight size={12} className="text-slate-300 self-center" />}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteGroup(camp, group)}
                          className="ml-4 p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                          title="그룹 삭제"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl">
                      <LayoutGrid size={32} className="text-slate-200 mb-2" />
                      <p className="text-xs text-slate-300 font-black uppercase italic">No active groups yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* --- [섹션 2] 개별 노선 선택 & 편성 도구 --- */}
              <div className={`p-8 rounded-[2.5rem] transition-all duration-500 border-2 ${
                activeCamp === camp ? 'bg-blue-50 border-blue-200 shadow-xl' : 'bg-white border-slate-100 shadow-md'
              }`}>
                <div className="flex justify-between items-center mb-6">
                  <div className="space-y-1">
                    <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Hash size={14} className="text-blue-500" /> 노선
                    </h3>
                  </div>
                  
                  {activeCamp === camp ? (
                    <div className="flex gap-2 animate-in slide-in-from-right-4">
                       <button 
                        onClick={() => {setActiveCamp(null); setSelectedUnits([]);}} 
                        className="px-4 py-2 text-xs font-black text-slate-400 hover:text-slate-600 transition-colors"
                       >
                         취소
                       </button>
                       <button 
                        onClick={() => handleAddGroup(camp)} 
                        className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black text-xs shadow-lg shadow-blue-200 flex items-center gap-2 hover:bg-blue-700 active:scale-95 transition-all"
                       >
                        <Check size={16}/> 그룹 생성 확정
                       </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setActiveCamp(camp)} 
                      className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-slate-800 shadow-lg shadow-slate-200 transition-all active:scale-95"
                    >
                      <Plus size={16} /> 신규 그룹 편성
                    </button>
                  )}
                </div>

                {/* 노선 조각(Chips) 나열 */}
                <div className="flex flex-wrap gap-2">
                  {routes[camp]?.map((unit) => {
                    const isSelected = activeCamp === camp && selectedUnits.includes(unit);
                    return (
                      <button
                        key={unit}
                        disabled={activeCamp !== camp}
                        onClick={() => toggleUnit(unit)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border whitespace-nowrap shadow-sm ${
                          isSelected 
                            ? 'bg-blue-600 border-blue-600 text-white translate-y-[-2px] shadow-blue-200' 
                            : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-500'
                        } ${activeCamp !== camp ? 'opacity-40 cursor-not-allowed scale-95' : 'cursor-pointer'}`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>

                {/* 선택된 내역 미리보기 애니메이션 */}
                {activeCamp === camp && selectedUnits.length > 0 && (
                  <div className="mt-8 p-5 bg-white rounded-2xl border-2 border-dashed border-blue-200 animate-in zoom-in-95 duration-300">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Plus size={12} /> New Fleet Composition Preview
                    </p>
                    <div className="flex flex-wrap gap-2 items-center">
                      {selectedUnits.map((u, i) => (
                        <div key={u} className="flex items-center gap-2">
                          <span className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-black shadow-md">{u}</span>
                          {i < selectedUnits.length - 1 && <span className="text-blue-300 font-black">+</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RouteManagementPage;