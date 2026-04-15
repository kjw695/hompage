import React, { useState } from 'react';
import { Settings, Building2, Save, ShieldCheck, Info } from 'lucide-react';

const SystemSettingsPage = ({ systemSettings, setSystemSettings }) => {
  const [bizNum, setBizNum] = useState(systemSettings?.companyBizNum || '');

  const handleSave = () => {
    setSystemSettings({
      ...systemSettings,
      companyBizNum: bizNum
    });
    alert("시스템 설정이 안전하게 저장되었습니다.");
  };

  return (
    <div className="flex-1 p-4 md:p-8 bg-slate-50 overflow-y-auto text-left" style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', sans-serif" }}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* 헤더 섹션 */}
        <div className="flex flex-col gap-1 mb-8">
          <h2 className="text-2xl font-black text-slate-800 tracking-tighter flex items-center gap-2 uppercase">
            <Settings className="text-blue-600" size={28} /> System Settings
          </h2>
          <p className="text-sm font-bold text-slate-400">시스템 전체에 적용되는 공통 정보를 설정합니다.</p>
        </div>

        {/* 업체 정보 설정 카드 */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden">
          <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3 text-white">
              <Building2 size={24} className="text-blue-400" />
              <span className="font-black text-lg uppercase tracking-widest">업체 기본 정보</span>
            </div>
            <ShieldCheck className="text-slate-500" size={20} />
          </div>

          <div className="p-8 space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 ml-1">
                <label className="text-xs font-black text-slate-500 uppercase tracking-tighter">대표 사업자등록번호</label>
                <div className="group relative cursor-help">
                  <Info size={12} className="text-slate-300" />
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-[10px] text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    엑셀 추출 시 모든 기사님 정보에 공통으로 출력되는 번호입니다.
                  </span>
                </div>
              </div>
              <input 
                type="text"
                value={bizNum}
                onChange={(e) => setBizNum(e.target.value)}
                placeholder="000-00-00000"
                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-lg font-black text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-inner"
              />
            </div>

            <div className="pt-4 border-t border-slate-50 flex justify-end">
              <button 
                onClick={handleSave}
                className="group flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-100 transition-all active:scale-95"
              >
                <Save size={18} className="group-hover:rotate-12 transition-transform" />
                설정 데이터 저장하기
              </button>
            </div>
          </div>
        </div>

        {/* 도움말 안내 */}
        <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 flex gap-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
            <Info className="text-blue-600" size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-blue-900">알려드립니다</h4>
            <p className="text-xs font-bold text-blue-700/70 leading-relaxed">
              여기서 설정된 사업자번호는 캘린더 페이지의 '엑셀 추출' 기능을 사용할 때 자동으로 반영됩니다.<br />
              번호 변경 시, 이미 생성된 과거 엑셀 파일에는 영향을 주지 않습니다.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SystemSettingsPage;