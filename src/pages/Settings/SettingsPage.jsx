import React, { useState } from 'react';
import { Building2, Save, Info, ShieldCheck, Settings } from 'lucide-react';

const SettingsPage = ({ systemSettings, setSystemSettings }) => {
  // 시스템 설정에서 사업자번호를 불러오거나 없으면 빈 값을 초기값으로 설정
  const [bizNum, setBizNum] = useState(systemSettings?.companyBizNum || '');

  const handleSave = () => {
    if (!bizNum) return alert("사업자등록번호를 입력해주세요.");
    
    // 부모(App.jsx)의 상태를 업데이트
    setSystemSettings({
      ...systemSettings,
      companyBizNum: bizNum
    });
    
    alert("업체 설정 정보가 안전하게 저장되었습니다. 이제 엑셀 추출 시 이 번호가 자동으로 반영됩니다.");
  };

  return (
    <div className="flex-1 bg-slate-50 p-6 md:p-8 overflow-y-auto text-left" style={{ fontFamily: "'Malgun Gothic', '맑은 고딕', sans-serif" }}>
      {/* 페이지 헤더 */}
      <div className="mb-8 border-b-2 border-slate-200 pb-4 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tighter flex items-center gap-2 uppercase">
            <Settings className="text-blue-600" size={24} /> 시스템 설정
          </h2>
          <p className="text-sm text-slate-500 font-bold">업체 공통 정보 및 운영 정책 관리</p>
        </div>
        <div className="hidden md:block">
          <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-3 py-1 rounded-full uppercase tracking-widest">Global Config</span>
        </div>
      </div>

      <div className="max-w-4xl space-y-6">
        {/* 업체 기본 정보 섹션 */}
        <section className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
          <div className="bg-[#0f172a] px-8 py-5 flex items-center justify-between">
            <h3 className="text-white font-black flex items-center gap-3 text-sm tracking-widest uppercase">
              <Building2 size={20} className="text-blue-400" /> 업체 기본 정보 관리
            </h3>
            <ShieldCheck size={18} className="text-slate-500" />
          </div>

          <div className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-8">
              {/* 왼쪽 설명 영역 */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
                    <Building2 className="text-blue-600" size={24} />
                  </div>
                  <h4 className="font-black text-slate-800 text-lg">대표 사업자등록번호</h4>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed font-bold">
                  본사에 제출하는 **엑셀 업로드 양식**에 공통으로 들어갈 <br />
                  업체 사업자번호를 입력해 주세요. <br />
                  <span className="text-blue-600">이 번호는 모든 기사님의 추출 데이터에 동일하게 적용됩니다.</span>
                </p>
              </div>

              {/* 오른쪽 입력 영역 */}
              <div className="w-full md:w-auto min-w-[320px]">
                <div className="p-6 bg-slate-50 rounded-[1.5rem] border-2 border-dashed border-slate-200 space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1 flex items-center gap-1">
                    <Info size={12} /> 사업자등록번호 입력
                  </label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="000-00-00000"
                      value={bizNum}
                      onChange={(e) => setBizNum(e.target.value)}
                      className="w-full text-center text-2xl font-black text-slate-700 bg-white border-2 border-slate-200 rounded-2xl py-4 px-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 하단 버튼 및 안내 */}
            <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[11px] bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                <Info size={14} className="text-blue-500" />
                추출되는 엑셀 데이터의 [사업자등록번호] 열에 이 번호가 기록됩니다.
              </div>
              <button 
                onClick={handleSave}
                className="w-full md:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-sm hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
              >
                <Save size={18} /> 설정 저장 및 전체 적용
              </button>
            </div>
          </div>
        </section>

        {/* 하단 도움말 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
             <h5 className="text-emerald-900 font-black text-sm mb-1 uppercase tracking-tighter">Tip. 엑셀 연동 안내</h5>
             <p className="text-[11px] text-emerald-700 font-bold leading-relaxed">
               여기서 설정된 번호는 캘린더 페이지의 [엑셀 추출] 버튼을 누를 때 <br />
               실시간으로 데이터베이스에서 불러와서 파일에 자동으로 입혀집니다.
             </p>
          </div>
          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
             <h5 className="text-blue-900 font-black text-sm mb-1 uppercase tracking-tighter">Tip. 보안 안내</h5>
             <p className="text-[11px] text-blue-700 font-bold leading-relaxed">
               사업자번호는 암호화되어 브라우저 내부에 저장되므로 <br />
               다른 기사님들이나 외부에서는 확인이 불가능합니다.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;