import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';

// 페이지 컴포넌트 임포트
import Sidebar from '../../components/Admin/Sidebar';
import CalendarPage from '../Holiday/CalendarPage';
import SettingsPage from '../Settings/SettingsPage';
import DriverManagementPage from '../Management/DriverManagementPage';
import CoupangPage from './CoupangPage';
import RouteManagementPage from '../Management/RouteManagementPage';
import RegionalManagementPage from '../Management/RegionalManagementPage';
import FixedHolidayPage from './FixedHolidayPage';
import RandomHolidayPage from '../Holiday/RandomHolidayPage';

const AdminDashboard = () => {
  const [currentMenu, setCurrentMenu] = useState(() => {
    return localStorage.getItem('currentMenu') || '캘린더';
  });

  // 🚀 1. 정산일 삭제 후 '시스템 설정' 상태 추가 (localStorage 연동)
  const [systemSettings, setSystemSettings] = useState(() => {
    const saved = localStorage.getItem('systemSettings');
    return saved ? JSON.parse(saved) : { companyBizNum: '' };
  });

const [viewDate, setViewDate] = useState(new Date());
const [groups, setGroups] = useState(() => {
  const saved = localStorage.getItem('groups');
  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  localStorage.setItem('groups', JSON.stringify(groups));
}, [groups]);
  // 데이터 상태 관리
  const [drivers, setDrivers] = useState(() => {
    const saved = localStorage.getItem('drivers');
    return saved ? JSON.parse(saved) : [];
  });

  const [routes, setRoutes] = useState(() => {
    const saved = localStorage.getItem('routes');
    return saved ? JSON.parse(saved) : {};
  });

  const [routeGroups, setRouteGroups] = useState(() => {
    const saved = localStorage.getItem('routeGroups');
    return saved ? JSON.parse(saved) : {};
  });

  // 🚀 2. 데이터 자동 저장 (시스템 설정 추가)
  useEffect(() => {
    localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem('drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    localStorage.setItem('routes', JSON.stringify(routes));
  }, [routes]);

  useEffect(() => {
    localStorage.setItem('routeGroups', JSON.stringify(routeGroups));
  }, [routeGroups]);

  useEffect(() => {
    localStorage.setItem('currentMenu', currentMenu);
  }, [currentMenu]);

 const resetAllData = () => {
  if (window.confirm("모든 데이터를 삭제하시겠습니까?")) {
    setDrivers([]);
    setRoutes({});
    setRouteGroups({});
    setGroups([]); // 🚀 이 줄을 추가해서 권역 데이터도 즉시 비워주세요.
    setSystemSettings({ companyBizNum: '' });
    localStorage.clear();
    window.location.reload();
  }
};

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden font-sans bg-slate-200 text-slate-700 text-left">
     <header className="h-12 bg-[#0f172a] text-white flex items-center justify-between px-4 z-20 shrink-0 shadow-lg font-black">
  <div className="flex items-center gap-3">
    <div className="bg-rose-500 text-white px-1.5 py-0.5 rounded font-bold text-xs uppercase shadow-sm">관리자</div>
    <h1 className="font-bold text-base tracking-tight">휴무 관리 시스템</h1>
  </div>
        <div className="flex items-center gap-4">
           <button onClick={resetAllData} className="text-[10px] text-slate-400 underline uppercase font-bold">전체 데이터 초기화</button>
           <button className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1 hover:bg-blue-700 transition-all"><LogOut size={12}/> 로그아웃</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentMenu={currentMenu} setCurrentMenu={setCurrentMenu} />
        <main className="flex-1 bg-white flex flex-col overflow-hidden shadow-[inset_10px_0_15px_-10px_rgba(0,0,0,0.1)]">
          
          {/* 🚀 3. 각 페이지로 systemSettings 전달 */}
          {currentMenu === '캘린더' && (
            <CalendarPage 
              viewDate={viewDate} 
              setViewDate={setViewDate} 
              drivers={drivers} 
              systemSettings={systemSettings} // 엑셀 추출용
            />
          )}

          {currentMenu === '기사관리' && (
  <DriverManagementPage drivers={drivers} setDrivers={setDrivers} routes={routes} routeGroups={routeGroups} groups={groups} />
)}

         {currentMenu === '권역관리' && (
  <RegionalManagementPage 
    groups={groups} 
    setGroups={setGroups} 
    drivers={drivers}     // 🚀 추가: 기사 명단 전달
    setDrivers={setDrivers} // 🚀 추가: 기사 정보 수정용
    routes={routes}       // 🚀 추가: 노선 명단 전달
    setRoutes={setRoutes}   // 🚀 추가: 노선 정보 수정용
  />
)}

       {currentMenu === '노선관리' && (
  <RouteManagementPage 
    routes={routes} 
    setRoutes={setRoutes} // 🚀 이 줄이 반드시 있어야 합니다!
    routeGroups={routeGroups} 
    setRouteGroups={setRouteGroups} 
  />
)}

          {currentMenu === '시스템설정' && (
            <SettingsPage 
              systemSettings={systemSettings} 
              setSystemSettings={setSystemSettings} 
            />
          )}
          
          {currentMenu === '랜덤휴무' && (
            <RandomHolidayPage 
              drivers={drivers} 
              setDrivers={setDrivers} 
              setCurrentMenu={setCurrentMenu} 
            />
          )}

          {/* 나머지 메뉴는 사장님 코드대로 유지... */}
          {currentMenu === '쿠팡' && <CoupangPage drivers={drivers} setDrivers={setDrivers} routes={routes} setRoutes={setRoutes} routeGroups={routeGroups} setRouteGroups={setRouteGroups} />}
          {currentMenu === '휴무고정권' && <FixedHolidayPage drivers={drivers} setDrivers={setDrivers} />}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;