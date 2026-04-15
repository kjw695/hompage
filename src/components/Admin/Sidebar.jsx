import React, { useState } from 'react';
import { 
  Calendar, Clock, Users, Settings, 
  LayoutDashboard, ChevronRight, ChevronDown, Truck, Shuffle, Lock , Layers
} from 'lucide-react';

const Sidebar = ({ currentMenu, setCurrentMenu }) => {
  // 현재 어떤 드롭다운이 열려 있는지 관리 ('holiday', 'info', 또는 '')
  const [openMenu, setOpenMenu] = useState('');

  // 드롭다운 토글 함수 (열려있는 걸 다시 누르면 닫고, 아니면 해당 메뉴를 엶)
  const toggleMenu = (menuName) => {
    setOpenMenu(openMenu === menuName ? '' : menuName);
  };

  return (
    <aside className="w-60 bg-[#e2e8f0] border-r border-slate-300 flex flex-col shrink-0 font-sans">
      <div className="flex-1 py-1 overflow-y-auto">
        
        {/* 1. 캘린더 */}
        <MenuItem 
          Icon={Calendar} 
          label="캘린더" 
          isActive={currentMenu === '캘린더'} 
          onClick={() => {
            setCurrentMenu('캘린더');
            setOpenMenu(''); // 단일 메뉴 클릭 시 모든 드롭다운 닫기
          }} 
        />

        {/* 2. [드롭다운] 휴무관리 */}
        <div className="flex flex-col border-b border-slate-200/50">
          <div 
            onClick={() => toggleMenu('holiday')}
            className={`flex items-center gap-3 px-5 py-4 cursor-pointer transition-all ${
              currentMenu === '랜덤휴무' || currentMenu === '휴무고정권'
                ? 'bg-white font-bold border-l-4 border-blue-600 shadow-sm' 
                : 'hover:bg-slate-200'
            }`}
          >
            <Clock size={16} className={openMenu === 'holiday' || currentMenu.includes('휴무') ? 'text-blue-600' : 'text-slate-500'} />
            <span className={`flex-1 text-[13px] text-left ${openMenu === 'holiday' || currentMenu.includes('휴무') ? 'text-slate-900' : 'text-slate-600'}`}>
              휴무관리
            </span>
            {openMenu === 'holiday' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </div>

          {openMenu === 'holiday' && (
            <div className="bg-slate-50/50 flex flex-col border-t border-slate-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <SubMenuItem 
                Icon={Shuffle}
                label="랜덤휴무" 
                isActive={currentMenu === '랜덤휴무'} 
                onClick={() => setCurrentMenu('랜덤휴무')} 
              />
              <SubMenuItem 
                Icon={Lock}
                label="휴무 고정권" 
                isActive={currentMenu === '휴무고정권'} 
                onClick={() => setCurrentMenu('휴무고정권')} 
              />
            </div>
          )}
        </div>

        {/* 3. 쿠팡 */}
        <MenuItem 
          Icon={LayoutDashboard} 
          label="쿠팡" 
          isActive={currentMenu === '쿠팡'} 
          onClick={() => {
            setCurrentMenu('쿠팡');
            setOpenMenu('');
          }} 
        />

        {/* 4. [드롭다운] 정보관리 */}
        <div className="flex flex-col border-b border-slate-200/50">
          <div 
            onClick={() => toggleMenu('info')}
            className={`flex items-center gap-3 px-5 py-4 cursor-pointer transition-all ${
              currentMenu === '기사관리' || currentMenu === '권역관리' || currentMenu === '노선관리'
                ? 'bg-white font-bold border-l-4 border-blue-600 shadow-sm' 
                : 'hover:bg-slate-200'
            }`}
          >
            <Users size={16} className={openMenu === 'info' || currentMenu.includes('관리') ? 'text-blue-600' : 'text-slate-500'} />
            <span className={`flex-1 text-[13px] text-left ${openMenu === 'info' || currentMenu.includes('관리') ? 'text-slate-900' : 'text-slate-600'}`}>
              정보관리
            </span>
            {openMenu === 'info' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </div>

          {openMenu === 'info' && (
            <div className="bg-slate-50/50 flex flex-col border-t border-slate-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <SubMenuItem 
                Icon={Users}
                label="기사관리" 
                isActive={currentMenu === '기사관리'} 
                onClick={() => setCurrentMenu('기사관리')} 
              />
              <SubMenuItem 
        Icon={Layers}
        label="권역관리" 
        isActive={currentMenu === '권역관리'} 
        onClick={() => setCurrentMenu('권역관리')} 
      />

              <SubMenuItem 
                Icon={Truck}
                label="노선관리" 
                isActive={currentMenu === '노선관리'} 
                onClick={() => setCurrentMenu('노선관리')} 
              />
            </div>
          )}
        </div>

        {/* 5. 시스템설정 */}
        <MenuItem 
          Icon={Settings} 
          label="시스템설정" 
          isActive={currentMenu === '시스템설정'} 
          onClick={() => {
            setCurrentMenu('시스템설정');
            setOpenMenu('');
          }} 
        />
      </div>
    </aside>
  );
};

// 상위 메뉴 컴포넌트
const MenuItem = ({ Icon, label, isActive, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-3 px-5 py-4 cursor-pointer transition-all border-b border-slate-200/50 ${
      isActive ? 'bg-white font-bold border-l-4 border-blue-600 shadow-sm' : 'hover:bg-slate-200'
    }`}
  >
    {Icon && <Icon size={16} className={isActive ? 'text-blue-600' : 'text-slate-500'} />}
    <span className={`text-[13px] text-left ${isActive ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>{label}</span>
  </div>
);

// 하위 메뉴 컴포넌트
const SubMenuItem = ({ Icon, label, isActive, onClick }) => (
  <div 
    onClick={onClick}
    className={`pl-10 py-3 text-[12px] cursor-pointer hover:bg-blue-50 transition-all flex items-center gap-2 text-left ${
      isActive ? 'text-blue-600 font-black bg-blue-50/50 border-l-2 border-blue-400' : 'text-slate-500'
    }`}
  >
    {Icon && <Icon size={12} className={isActive ? 'text-blue-600' : 'text-slate-400'} />}
    {label}
  </div>
);

export default Sidebar;