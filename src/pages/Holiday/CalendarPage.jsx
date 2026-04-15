import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, Filter, Download, ArrowRightLeft } from 'lucide-react';
import { downloadWeeklyScheduleExcel } from '../../utils/excelExport';

// 🚀 [수정 1] props에 systemSettings를 추가로 받습니다. (부모인 AdminDashboard가 보내주는 값)
const CalendarPage = ({ viewDate, setViewDate, drivers = [], systemSettings }) => {
  const [selectedCamp, setSelectedCamp] = useState('전체');
  const [exportWeek, setExportWeek] = useState(0);

  const [prevAvailableWeeks, setPrevAvailableWeeks] = useState([]);

  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];

  const camps = useMemo(() => {
    const campSet = new Set(['전체']);
    drivers.forEach(d => {
      const teams = Array.isArray(d.team) ? d.team : [d.team || "미지정"];
      teams.forEach(t => campSet.add(t));
    });
    return Array.from(campSet).sort();
  }, [drivers]);

  const availableWeeks = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth() + 1;
    const weeks = new Set();
    
    drivers.forEach(driver => {
      if (driver.weeklySchedules) {
        Object.keys(driver.weeklySchedules).forEach(key => {
          const parts = key.split('-');
          if (parts.length === 3) {
            const [y, m, w] = parts.map(Number);
            if (y === year && m === month) weeks.add(w);
          }
        });
      }
    });
    return Array.from(weeks).sort((a, b) => a - b);
  }, [drivers, viewDate]);

  if (JSON.stringify(availableWeeks) !== JSON.stringify(prevAvailableWeeks)) {
    setPrevAvailableWeeks(availableWeeks);
    if (availableWeeks.length > 0) {
      if (!availableWeeks.includes(exportWeek)) {
        setExportWeek(availableWeeks[0]);
      }
    } else {
      setExportWeek(0);
    }
  }

  // src/pages/Holiday/CalendarPage.jsx 수정 부분

  // 🚀 [수정] 엑셀 추출 함수 실행 시 현재 필터링된 지역 기사만 골라냅니다.
  const handleExcelExport = () => {
    if (exportWeek === 0) return alert("추출할 데이터가 없습니다.");

    // ⭐ 핵심: 현재 선택된 캠프(selectedCamp)에 맞는 기사들만 필터링
    const filteredDrivers = selectedCamp === '전체' 
      ? drivers 
      : drivers.filter(d => (Array.isArray(d.team) ? d.team : [d.team]).includes(selectedCamp));

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startGridDate = new Date(firstDayOfMonth);
    startGridDate.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());
    const targetSunday = new Date(startGridDate);
    targetSunday.setDate(startGridDate.getDate() + (exportWeek - 1) * 7);
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(targetSunday);
      d.setDate(targetSunday.getDate() + i);
      weekDates.push(d);
    }

    const companyBizNum = systemSettings?.companyBizNum || "";
    // 🚀 전체 drivers 대신 필터링된 filteredDrivers를 보냅니다.
    downloadWeeklyScheduleExcel(weekDates, filteredDrivers, viewDate, exportWeek, companyBizNum);
  };

  const getScheduleKey = (date) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const firstSunday = new Date(firstDayOfMonth);
    firstSunday.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());
    const diffTime = date.getTime() - firstSunday.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const weekNum = Math.floor(diffDays / 7) + 1;
    return `${year}-${month + 1}-${weekNum}`;
  };

  const calendarItems = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startGridDate = new Date(firstDay);
    startGridDate.setDate(firstDay.getDate() - firstDay.getDay());
    const endGridDate = new Date(lastDay);
    if (endGridDate.getDay() !== 6) endGridDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
    const dates = [];
    let curr = new Date(startGridDate);
    while (curr <= endGridDate) {
      dates.push(new Date(curr));
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  }, [viewDate]);

  const moveMonth = (offset) => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
  const isOutsidePeriod = (date) => date.getMonth() !== viewDate.getMonth();

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white text-left font-sans" style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', sans-serif" }}>
      {/* (중간 렌더링 코드는 기존 사장님 코드와 동일하게 유지) */}
      <div className="p-4 md:p-6 border-b flex flex-col md:flex-row md:items-center justify-between bg-slate-50 shadow-sm shrink-0 gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-black text-slate-800 tracking-tighter flex items-center gap-2">
            <CalendarIcon size={22} className="text-blue-600" /> 휴무 현황 캘린더
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">일반 달력 모드</span>
            <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase">{selectedCamp} 보기 중</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {availableWeeks.length > 0 ? (
            <div className="flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl shadow-inner">
              {availableWeeks.map(w => (
                <button
                  key={w}
                  onClick={() => setExportWeek(w)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                    exportWeek === w 
                      ? 'bg-emerald-500 text-white shadow-md' 
                      : 'text-slate-500 hover:bg-white hover:text-slate-800 hover:shadow-sm'
                  }`}
                >
                  {w}주차
                </button>
              ))}
              <div className="w-px h-5 bg-slate-300 mx-1"></div>
              <button onClick={handleExcelExport} className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md transition-all active:scale-95">
                <Download size={14} /> 추출
              </button>
            </div>
          ) : (
            <div className="text-[10px] font-bold text-slate-400 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200 border-dashed">
              데이터 없음
            </div>
          )}

          <div className="flex items-center gap-2 bg-white border rounded-xl px-3 py-1.5 shadow-sm">
            <Filter size={14} className="text-slate-400" />
            <select value={selectedCamp} onChange={(e) => setSelectedCamp(e.target.value)} className="text-xs font-bold outline-none bg-transparent cursor-pointer">
              {['전체', ...camps.filter(c => c !== '전체')].map(camp => <option key={camp} value={camp}>{camp === '전체' ? '🌐 전체 지역' : `📍 ${camp}`}</option>)}
            </select>
          </div>
          
          <div className="flex bg-white border rounded-xl p-1 shadow-sm items-center">
            <button onClick={() => moveMonth(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-all"><ChevronLeft size={18}/></button>
            <span className="font-black text-sm min-w-[110px] flex items-center justify-center text-slate-700">{viewDate.getFullYear()}년 {viewDate.getMonth() + 1}월</span>
            <button onClick={() => moveMonth(1)} className="p-2 hover:bg-slate-100 rounded-lg transition-all"><ChevronRight size={18}/></button>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto bg-slate-100/30">
        <div className="grid grid-cols-7 border-t border-l border-slate-200 shadow-xl bg-white rounded-xl overflow-hidden">
          {daysOfWeek.map((d, idx) => (
            <div key={d} className={`bg-slate-800 p-3 text-center text-xs font-black border-r border-b border-slate-700 ${idx === 0 ? 'text-rose-400' : idx === 6 ? 'text-blue-400' : 'text-slate-300'}`}>{d}요일</div>
          ))}
          
          {calendarItems.map((date, i) => {
            const scheduleKey = getScheduleKey(date);
            const cellWeekNum = Number(scheduleKey.split('-')[2]);
            const isSelectedWeek = cellWeekNum === exportWeek;
            const isToday = new Date().toDateString() === date.toDateString();
            const outside = isOutsidePeriod(date); 
            const dayIdx = date.getDay();

            const holidayDrivers = drivers.filter(driver => {
              const schedule = driver.weeklySchedules?.[scheduleKey];
              const hasHoliday = schedule && schedule.holidays?.includes(daysOfWeek[date.getDay()]);
              if (selectedCamp === '전체') return hasHoliday;
              const driverTeams = Array.isArray(driver.team) ? driver.team : [driver.team];
              return hasHoliday && driverTeams.includes(selectedCamp);
            });

            return (
              <div key={i} className={`h-40 p-2 transition-all relative flex flex-col
                  ${outside ? 'bg-slate-50 opacity-40' : ''}
                  ${isSelectedWeek ? 'bg-emerald-50/10 z-10' : 'hover:bg-blue-50/20'}
                  ${isSelectedWeek ? 'border-t-4 border-b-4 border-emerald-500' : 'border-r border-b border-slate-100'}
                  ${isSelectedWeek && dayIdx === 0 ? 'border-l-4 border-emerald-500' : ''}
                  ${isSelectedWeek && dayIdx === 6 ? 'border-r-4 border-emerald-500' : ''}
                  ${isToday && !isSelectedWeek ? 'bg-blue-50/30 shadow-[inset_0_0_0_2px_#3b82f6]' : ''}
              `}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-sm font-black ${isToday ? 'text-blue-600 underline' : outside ? 'text-slate-400' : date.getDay()===0 ? 'text-red-500' : 'text-slate-700'}`}>
                    {date.getDate()}
                  </span>
                  <span className="text-[8px] text-slate-400 font-bold">{date.getMonth() + 1}.{date.getDate()}</span>
                </div>

                <div className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar">
                  {holidayDrivers.map(driver => {
                    const rawBackup = driver.weeklySchedules?.[scheduleKey]?.backupMapping?.[daysOfWeek[date.getDay()]];
                    let displayBackup = typeof rawBackup === 'string' ? rawBackup : (rawBackup && typeof rawBackup === 'object' ? Object.values(rawBackup)[0] : '');

                    return (
                      <div key={driver.id} className={`text-[10px] px-1.5 py-1 rounded-md border flex flex-col font-bold shadow-sm ${driver.isBackup ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-700 border-slate-200'}`}>
                        <div className="flex justify-between items-center">
                          <span className="truncate">{driver.name}</span>
                          {driver.isBackup && <span className="text-[8px] text-amber-600 font-black">B</span>}
                        </div>
                        {selectedCamp !== '전체' && displayBackup && (
                          <div className="text-[8px] text-blue-500 flex items-center gap-0.5 mt-0.5 border-t border-slate-50 pt-0.5">
                            <ArrowRightLeft size={8} /> 대차: {displayBackup}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;