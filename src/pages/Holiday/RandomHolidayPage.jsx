import React, { useState } from 'react';
import { Shuffle, Play, Save, ShieldAlert, ArrowRightLeft, UserCheck } from 'lucide-react';

const RandomHolidayPage = ({ drivers, setDrivers, setActiveTab }) => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [week, setWeek] = useState(1);
  const [tempResults, setTempResults] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const daysOfWeek = ["일", "월", "화", "수", "목", "금", "토"];

  // 🚀 [핵심] 일반 달력 기준으로 주차 범위 계산 (1일이 포함된 주의 일요일이 1주차 시작)
  const getTargetDateRange = (y, m, w) => {
    const numY = Number(y);
    const numM = Number(m);
    const numW = Number(w);

    // 해당 월의 1일
    const firstDayOfMonth = new Date(numY, numM - 1, 1);
    
    // 달력의 첫째 줄(1주차) 일요일 찾기
    const firstSunday = new Date(firstDayOfMonth);
    firstSunday.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());

    // 선택한 주차(week)만큼 더하기
    const targetSunday = new Date(firstSunday);
    targetSunday.setDate(firstSunday.getDate() + (numW - 1) * 7);
    
    const targetSaturday = new Date(targetSunday);
    targetSaturday.setDate(targetSunday.getDate() + 6);
    
    return {
      start: targetSunday.toLocaleDateString(),
      end: targetSaturday.toLocaleDateString()
    };
  };

  const getCamps = () => {
    const campSet = new Set();
    if (drivers) {
      drivers.forEach(d => {
        const teams = Array.isArray(d.team) ? d.team : [d.team || "미지정"];
        teams.forEach(t => campSet.add(t));
      });
    }
    return Array.from(campSet).sort();
  };

  const handleSmartGenerate = () => {
    if (!drivers || drivers.length === 0) return alert("기사 데이터가 없습니다.");
    setIsGenerating(true);

    setTimeout(() => {
      let results = drivers.map(d => {
        const teamArray = Array.isArray(d.team) ? d.team : [d.team || "미지정"];
        return { 
          ...d, 
          team: teamArray,
          primaryCamp: teamArray[0], 
          assignedHolidays: [],
          backupMapping: {}, 
          deployedOn: {}     
        };
      });

      const allCamps = getCamps();
      const campDailyOff = {};
      allCamps.forEach(camp => {
        campDailyOff[camp] = { "일":0, "월":0, "화":0, "수":0, "목":0, "금":0, "토":0 };
      });

      results.forEach(d => {
        if (d.fixedHoliday === '휴가') d.targetOffDays = 0;
        else if (d.workDays === 5.5) d.targetOffDays = Number(week) % 2 === 1 ? 1 : 2;
        else d.targetOffDays = 7 - (Number(d.workDays) || 6);
      });

      results.forEach(d => {
        if (d.fixedHoliday && d.fixedHoliday !== '휴가' && daysOfWeek.includes(d.fixedHoliday)) {
          d.assignedHolidays.push(d.fixedHoliday);
          if (campDailyOff[d.primaryCamp]) campDailyOff[d.primaryCamp][d.fixedHoliday]++;
          d.targetOffDays = Math.max(0, d.targetOffDays - 1);
        }
      });

      results.sort(() => Math.random() - 0.5).forEach(d => {
        if (d.fixedHoliday === '휴가') return;
        let attempts = 0;
        while(d.targetOffDays > 0 && attempts < 15) {
          attempts++;
          const sortedDays = [...daysOfWeek].sort((a, b) => campDailyOff[d.primaryCamp][a] - campDailyOff[d.primaryCamp][b]);
          const chosenDay = sortedDays.find(day => !d.assignedHolidays.includes(day));
          if (chosenDay) {
            d.assignedHolidays.push(chosenDay);
            if (campDailyOff[d.primaryCamp]) campDailyOff[d.primaryCamp][chosenDay]++;
            d.targetOffDays--;
          }
        }
      });

      daysOfWeek.forEach(day => {
        allCamps.forEach(camp => {
          const needBackup = results.filter(d => !d.isBackup && d.primaryCamp === camp && d.assignedHolidays.includes(day));
          needBackup.forEach(mainDriver => {
            const availableBackup = results.find(b => 
              b.isBackup && b.team.includes(camp) && !b.assignedHolidays.includes(day) && !b.deployedOn[day]
            );
            if (availableBackup) {
              mainDriver.backupMapping[day] = availableBackup.name; 
              availableBackup.deployedOn[day] = camp;               
            }
          });
        });
      });

      setTempResults(results);
      setIsGenerating(false);
    }, 800);
  };

  const handleSaveToSystem = () => {
    if (tempResults.length === 0) return;
    const scheduleKey = `${Number(year)}-${Number(month)}-${Number(week)}`;
    const updatedDrivers = drivers.map(d => {
      const matched = tempResults.find(t => t.id === d.id);
      if (matched) {
        return {
          ...d,
          weeklySchedules: {
            ...(d.weeklySchedules || {}),
            [scheduleKey]: {
              holidays: matched.assignedHolidays,
              backupMapping: matched.backupMapping,
              deployedOn: matched.deployedOn
            }
          }
        };
      }
      return d;
    });

    setDrivers(updatedDrivers);
    alert(`${month}월 ${week}주차 배정이 저장되었습니다.`);
    if (setActiveTab) setActiveTab('캘린더');
  };

  const dateRange = getTargetDateRange(year, month, week);

  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden text-left text-slate-700" style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', sans-serif" }}>
      <div className="p-4 md:p-6 bg-white border-b shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-lg md:text-xl font-extrabold text-slate-800 tracking-tighter uppercase flex items-center gap-2">
              <Shuffle className="text-blue-600" size={20} /> 스마트 주간 배정 (일반 달력 기준)
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1">
                <select value={year} onChange={e => setYear(Number(e.target.value))} className="pl-2 pr-6 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold outline-none cursor-pointer">
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}년</option>)}
                </select>
                <select value={month} onChange={e => setMonth(Number(e.target.value))} className="pl-2 pr-6 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold outline-none cursor-pointer">
                  {Array.from({length:12},(_,i)=>i+1).map(m => <option key={m} value={m}>{m}월</option>)}
                </select>
                <select value={week} onChange={e => setWeek(Number(e.target.value))} className="pl-2 pr-6 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-xs font-extrabold outline-none text-blue-700 cursor-pointer">
                  {[1, 2, 3, 4, 5, 6].map(w => <option key={w} value={w}>{w}주차</option>)}
                </select>
              </div>
              <div className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 shadow-inner">
                 달력 범위: <span className="text-blue-600 ml-1">{dateRange.start} ~ {dateRange.end}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 text-white">
            <button onClick={handleSmartGenerate} disabled={isGenerating} className="flex-1 lg:flex-none bg-blue-600 px-6 py-3 rounded-xl font-extrabold text-xs md:text-sm flex items-center justify-center gap-2 hover:bg-blue-700 shadow-md transition-all active:scale-95">
              <Play size={14} fill="currentColor" /> {isGenerating ? "계산 중..." : "배정 생성"}
            </button>
            {tempResults.length > 0 && (
              <button onClick={handleSaveToSystem} className="flex-1 lg:flex-none bg-slate-900 px-6 py-3 rounded-xl font-extrabold text-xs md:text-sm flex items-center justify-center gap-2 hover:bg-slate-800 shadow-md transition-all active:scale-95">
                <Save size={14} /> 시스템 저장
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 md:p-6 bg-slate-100/50">
        <div className="w-full max-w-7xl mx-auto space-y-6">
          {tempResults.length > 0 ? (
            getCamps().map(camp => {
              const campMainDrivers = tempResults.filter(d => !d.isBackup && d.primaryCamp === camp);
              const campBackups = tempResults.filter(d => d.isBackup && d.team.includes(camp));

              return (
                <div key={camp} className="bg-white rounded-2xl md:rounded-[2rem] border border-slate-200 shadow-lg overflow-hidden">
                  <div className="bg-slate-800 px-5 py-3 flex justify-between items-center text-white">
                    <h3 className="text-sm md:text-base font-extrabold uppercase tracking-wider">{camp} {month}월 {week}주차 배정</h3>
                  </div>
                  <div className="p-3 md:p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-3 md:gap-4">
                      {daysOfWeek.map(day => {
                        const dayOffDrivers = campMainDrivers.filter(d => d.assignedHolidays?.includes(day));
                        const standbyBackups = campBackups.filter(b => !b.assignedHolidays?.includes(day) && !b.deployedOn?.[day]);

                        return (
                          <div key={day} className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                            <div className={`py-1.5 text-center font-black text-xs border-b ${day==='일'?'text-red-500 bg-red-50':'text-slate-600 bg-slate-50'}`}>
                              {day}요일
                            </div>
                            <div className="p-2 md:p-3 space-y-3 min-h-[180px] flex flex-col">
                              <div className="flex-1 space-y-3">
                                {dayOffDrivers.length > 0 ? dayOffDrivers.map(driver => (
                                  <div key={driver.id} className="bg-slate-50 p-2 md:p-3 rounded-xl border border-slate-100">
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-[11px] font-black text-slate-800">{driver.name}</span>
                                      <span className="text-[8px] font-bold text-red-500">OFF</span>
                                    </div>
                                    <div className="text-[9px] text-slate-400 font-bold mb-2 break-all">노선: {driver.mainRoute || "-"}</div>
                                    <div className={`p-1.5 rounded-lg border flex items-center gap-1.5 ${driver.backupMapping[day] ? 'bg-blue-50 border-blue-100' : 'bg-rose-50 border-rose-100'}`}>
                                      <ArrowRightLeft size={10} className={driver.backupMapping[day] ? 'text-blue-500' : 'text-rose-500'} />
                                      <span className={`text-[9px] font-black leading-tight ${driver.backupMapping[day] ? 'text-blue-700' : 'text-rose-600'}`}>
                                        {driver.backupMapping[day] ? `대차: ${driver.backupMapping[day]}` : "대차 부족"}
                                      </span>
                                    </div>
                                  </div>
                                )) : (
                                  <div className="h-full flex items-center justify-center pt-8 opacity-10 text-[10px] font-black uppercase tracking-widest">No Off</div>
                                )}
                              </div>
                              {standbyBackups.length > 0 && (
                                <div className="mt-auto pt-2 border-t border-slate-200 border-dashed">
                                  <p className="text-[9px] font-black text-emerald-600 flex items-center gap-1 mb-1.5 uppercase">
                                    <UserCheck size={10} /> 대기조 ({standbyBackups.length})
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {standbyBackups.map(b => (
                                      <span key={b.id} className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded font-bold shadow-sm">{b.name}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-64 md:h-96 flex flex-col items-center justify-center opacity-30 font-black text-slate-400 text-center">
              <ShieldAlert size={48} className="mb-4" />
              <p className="text-lg md:text-xl uppercase tracking-widest font-black italic">배정 대기중</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RandomHolidayPage;