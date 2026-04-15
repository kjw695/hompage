import React, { useState } from 'react';
import { Lock, MapPin, CalendarDays, Save, Search, Users, CalendarOff, ChevronDown, ChevronUp } from 'lucide-react';

const FixedHolidayPage = ({ drivers, setDrivers }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedCamps, setCollapsedCamps] = useState({});

  const daysOfWeek = ["일", "월", "화", "수", "목", "금", "토"];

  const groupedByCamp = drivers.reduce((acc, driver) => {
    if (searchTerm && !driver.name.includes(searchTerm) && !driver.id.includes(searchTerm)) {
      return acc;
    }
    const teams = Array.isArray(driver.team) ? driver.team : [driver.team || "미지정"];
    teams.forEach(team => {
      if (!acc[team]) acc[team] = [];
      acc[team].push(driver);
    });
    return acc;
  }, {});

  const camps = Object.keys(groupedByCamp).sort();

  const handleFixedDayChange = (driverId, day) => {
    const updatedDrivers = drivers.map(d => 
      d.id === driverId ? { ...d, fixedHoliday: day } : d
    );
    setDrivers(updatedDrivers);
  };

  const handleWorkDaysChange = (driverId, days) => {
    const updatedDrivers = drivers.map(d => 
      d.id === driverId ? { ...d, workDays: days } : d
    );
    setDrivers(updatedDrivers);
  };

  const toggleCamp = (camp) => {
    setCollapsedCamps(prev => ({
      ...prev,
      [camp]: !prev[camp]
    }));
  };

  return (
    <div 
      className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden text-left text-slate-700"
      style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', sans-serif" }}
    >
      {/* 헤더 섹션 */}
      <div className="p-6 bg-white border-b flex justify-between items-end shrink-0 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tighter uppercase flex items-center gap-2">
            <Lock className="text-amber-500" size={24} /> 고정 휴무 & 근무 일수 설정
          </h2>
          <p className="text-xs text-slate-500 font-bold mt-1 uppercase">
            등록 기사 {drivers.length}명 연동 중 / 주말 휴무, 휴가자 및 주 단위 근무 일수 관리
          </p>
        </div>
        <button 
          onClick={() => alert("설정한 고정권 및 근무 일수 정보가 저장되었습니다.")}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
        >
          <Save size={18} /> 설정 확정하기
        </button>
      </div>

      {/* 검색 바 */}
      <div className="p-4 bg-white border-b border-slate-100 shrink-0">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="기사 성명 또는 ID 검색..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white outline-none transition-all font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 기사 카드 목록 영역 */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
        <div className="w-full space-y-10">
          {drivers.length > 0 ? (
            camps.map(camp => {
              const sortedDrivers = [...groupedByCamp[camp]].sort((a, b) => {
                const aTeams = Array.isArray(a.team) ? a.team.length : 1;
                const bTeams = Array.isArray(b.team) ? b.team.length : 1;
                return bTeams - aTeams; 
              });

              const isCollapsed = collapsedCamps[camp];

              return (
                <div key={camp} className="flex flex-col gap-4 text-left">
                  <div 
                    className="flex items-center gap-4 cursor-pointer group select-none"
                    onClick={() => toggleCamp(camp)}
                  >
                    <div className="flex items-center gap-2 bg-slate-800 text-white px-4 py-1.5 rounded-full shadow-md group-hover:bg-slate-700 transition-colors">
                      <MapPin size={14} className="text-emerald-400" />
                      <span className="font-extrabold text-xs uppercase tracking-widest">{camp}</span>
                      <span className="text-[10px] text-slate-400 font-bold ml-1 bg-slate-900 px-1.5 py-0.5 rounded-md">
                        {sortedDrivers.length}명
                      </span>
                    </div>
                    <div className="flex-1 h-px bg-slate-200 group-hover:bg-slate-300 transition-colors"></div>
                    <div className="text-slate-400 group-hover:text-slate-600 transition-colors">
                      {isCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                  </div>

                  {!isCollapsed && (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 animate-in fade-in duration-200">
                      {sortedDrivers.map(driver => {
                        const isMultiTeam = Array.isArray(driver.team) && driver.team.length >= 2;
                        const isWeekend = driver.fixedHoliday === '일' || driver.fixedHoliday === '토';
                        const isVacation = driver.fixedHoliday === '휴가';

                        return (
                          <div 
                            key={`${camp}-${driver.id}`} 
                            className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col gap-4 shadow-sm text-left relative ${
                              isVacation
                                ? 'border-slate-300 bg-slate-100 opacity-70 grayscale-[30%]' 
                                : driver.fixedHoliday 
                                  ? 'border-amber-400 bg-white ring-4 ring-amber-50' 
                                  : isMultiTeam 
                                    ? 'border-blue-300 bg-blue-50' 
                                    : 'border-white bg-white hover:border-blue-200'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <div className="text-left flex-1 min-w-0">
                                <p className={`text-sm font-extrabold flex flex-wrap items-center gap-1 ${isVacation ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                                  <span className="break-keep">{driver.name}</span> 
                                  <span className="text-slate-400 font-mono text-[12px] no-underline">[{driver.id}]</span>
                                </p>
                                {isMultiTeam && !isVacation && (
                                  <p className="text-[10px] text-blue-600 font-bold uppercase mt-0.5 tracking-tight break-keep">
                                    다수 지역 ({driver.team.join(', ')})
                                  </p>
                                )}
                                {isVacation && (
                                  <p className="text-[10px] text-rose-500 font-bold uppercase mt-0.5 tracking-tight break-keep">
                                    이번 주 배정 제외 대상
                                  </p>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-1.5 shrink-0">
                                {/* 🚀 [추가됨] parseFloat로 변경하여 5.5(격주 5일) 값도 받을 수 있게 처리 */}
                                <select
                                  value={driver.workDays || 6}
                                  onChange={(e) => handleWorkDaysChange(driver.id, parseFloat(e.target.value))}
                                  disabled={isVacation}
                                  className={`text-xs font-extrabold px-1.5 py-1 rounded-lg outline-none border cursor-pointer transition-all shadow-sm ${
                                    isVacation 
                                      ? 'bg-slate-200 text-slate-400 border-slate-300' 
                                      : (driver.workDays && driver.workDays < 6) 
                                        ? 'bg-blue-50 text-blue-700 border-blue-200 ring-2 ring-blue-100' 
                                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                                  }`}
                                >
                                  <option value={6}>주 6일</option>
                                  {/* 🚀 격주 5일 옵션 추가됨 */}
                                  <option value={5.5}>격주 5일</option>
                                  <option value={5}>주 5일</option>
                                  <option value={4}>주 4일</option>
                                  <option value={3}>주 3일</option>
                                  <option value={2}>주 2일</option>
                                  <option value={1}>주 1일</option>
                                </select>

                                {isVacation ? (
                                  <div className="bg-slate-500 text-white p-1 rounded-lg shrink-0 shadow-sm">
                                    <CalendarOff size={14} />
                                  </div>
                                ) : driver.fixedHoliday ? (
                                  <div className="bg-amber-500 text-white p-1 rounded-lg animate-bounce shrink-0 shadow-sm">
                                    <Lock size={14} />
                                  </div>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex flex-col gap-3 mt-auto pt-2">
                              <div className="space-y-2 text-left">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                  <CalendarDays size={10} /> 고정 휴무 요일 설정
                                </label>
                                
                                <select 
                                  value={driver.fixedHoliday || ""}
                                  onChange={(e) => handleFixedDayChange(driver.id, e.target.value)}
                                  className={`w-full border rounded-xl px-3 py-2.5 text-[13px] font-bold outline-none transition-all cursor-pointer appearance-none shadow-sm ${
                                    isVacation
                                      ? 'border-slate-300 bg-slate-200 text-slate-500'
                                      : driver.fixedHoliday 
                                        ? 'border-amber-400 bg-white' 
                                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                                  } ${
                                    isWeekend && !isVacation ? 'text-red-500' : (isVacation ? 'text-slate-600' : 'text-slate-900')
                                  }`}
                                >
                                  <option value="" className="text-slate-500">고정권 없음 (랜덤 배정)</option>
                                  {daysOfWeek.map(day => (
                                    <option 
                                      key={day} 
                                      value={day}
                                      style={{ color: (day === '일' || day === '토') ? '#ef4444' : '#0f172a' }}
                                    >
                                      {day}요일 고정 휴무
                                    </option>
                                  ))}
                                  <option value="휴가" className="text-rose-500 bg-rose-50 font-bold">
                                    🏖️ 장기 휴무/휴가 (배정 제외)
                                  </option>
                                </select>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-slate-300">
              <Users size={48} className="opacity-20 mb-4" />
              <p className="font-bold text-sm uppercase tracking-widest text-center">등록된 기사가 없습니다.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FixedHolidayPage;