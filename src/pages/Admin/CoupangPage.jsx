import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, AlertCircle, Save, CheckCircle2, UserX, Info, X, ChevronRight } from 'lucide-react';

const CoupangPage = ({ drivers, setDrivers, routes, setRoutes, routeGroups, setRouteGroups }) => {
  const [workData, setWorkData] = useState([]);
  const [fileName, setFileName] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [syncSummary, setSyncSummary] = useState({ newCount: 0, mismatches: [] });

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
        const formatted = jsonData.slice(1).map((row) => ({
          day: row[0], date: row[1], bizNo: row[2], camp: row[3],
          wave: row[4], id: row[5], status: row[6], rotation: row[7],
          route: row[8], name: row[9]
        })).filter(item => item.name || item.id);
        setWorkData(formatted);
      } catch (err) { console.error("엑셀 읽기 오류:", err); }
    };
    reader.readAsArrayBuffer(file);
  };

  // 🚀 스마트 저장 로직 수정 (주 4회 기준 메인/백업 명확히 구분)
  const handleSaveToSystem = () => {
    if (workData.length === 0) return;
    
    let updatedDrivers = [...drivers];
    let updatedRoutes = { ...routes };
    let updatedRouteGroups = { ...routeGroups };
    
    // 🧠 기사별 분석용 임시 객체
    const driverAnalysis = {}; 
    let mismatches = [];

    // 1. 전수 조사 및 빈도 분석
    workData.forEach(row => {
      if (!row.id || !row.route) return;
      const idStr = String(row.id).trim();
      const campStr = String(row.camp).trim();
      const routeStr = String(row.route).trim();

      if (!driverAnalysis[idStr]) {
        driverAnalysis[idStr] = {
          name: row.name,
          camps: new Set(), // 복수 캠프 저장을 위한 Set
          routeCounts: {}  // 노선별 빈도 측정을 위한 객체
        };
      }
      
      driverAnalysis[idStr].camps.add(campStr);
      driverAnalysis[idStr].routeCounts[routeStr] = (driverAnalysis[idStr].routeCounts[routeStr] || 0) + 1;
    });

    // 2. 분석 결과를 바탕으로 시스템 데이터 업데이트
    let newCount = 0;
    const existingIds = new Set(drivers.map(d => String(d.id).trim()));

    Object.keys(driverAnalysis).forEach(id => {
      const info = driverAnalysis[id];
      const campList = Array.from(info.camps); // [천안, 청주] 형태의 배열

      // 🏆 [명확한 기준 적용] 운행 횟수가 4회 이상인 노선만 필터링
      const routesOver4 = Object.keys(info.routeCounts).filter(r => info.routeCounts[r] >= 4);

      let mainRoute = "";
      let isBackup = true;

      if (routesOver4.length > 0) {
        // 주 4회 이상 노선이 있다면 가장 많이 간 노선을 배정 노선으로 설정하고 백업 해제
        mainRoute = routesOver4.reduce((a, b) => info.routeCounts[a] > info.routeCounts[b] ? a : b);
        isBackup = false;
      } else {
        // 주 4회 이상 간 노선이 없으면 백업 기사로 분류하고 배정 노선 비움
        mainRoute = "";
        isBackup = true;
      }

      if (!existingIds.has(id)) {
        // 신규 기사: 수집된 모든 캠프와 판별된 노선, 백업 여부 저장
        updatedDrivers.push({
          id: id, 
          name: info.name, 
          team: campList, 
          mainRoute: mainRoute,
          isBackup: isBackup
        });
        newCount++;
      } else {
        // 기존 기사: 정보 업데이트
        const idx = updatedDrivers.findIndex(d => String(d.id).trim() === id);
        if (idx !== -1) {
          if (updatedDrivers[idx].name !== info.name) {
            mismatches.push({ id, existingName: updatedDrivers[idx].name, excelName: info.name });
          }
          // 기존 소속 캠프와 엑셀에서 발견된 새 캠프 합치기 (중복 제거)
          const currentTeams = Array.isArray(updatedDrivers[idx].team) ? updatedDrivers[idx].team : [updatedDrivers[idx].team];
          updatedDrivers[idx].team = Array.from(new Set([...currentTeams, ...campList]));
          
          // 판별된 노선과 백업 여부로 갱신
          updatedDrivers[idx].mainRoute = mainRoute;
          updatedDrivers[idx].isBackup = isBackup;
        }
      }

      // 시스템 노선 리스트 동기화
      campList.forEach(camp => {
        if (!updatedRoutes[camp]) updatedRoutes[camp] = [];
        if (!updatedRouteGroups[camp]) updatedRouteGroups[camp] = [];
        
        // 배정 노선이 있는 경우에만 그룹에 추가
        if (mainRoute && !updatedRouteGroups[camp].includes(mainRoute)) {
          updatedRouteGroups[camp].push(mainRoute);
        }
        
        // 전체 운행 기록을 순회하여 노선 파편들을 수집 (백업이 운행한 노선도 시스템에는 등록되어야 하므로)
        Object.keys(info.routeCounts).forEach(route => {
          route.split(',').map(p => p.trim()).forEach(piece => {
            if (piece && !updatedRoutes[camp].includes(piece)) {
              updatedRoutes[camp].push(piece);
            }
          });
        });
        
        updatedRoutes[camp].sort();
      });
    });

    setDrivers(updatedDrivers);
    setRoutes(updatedRoutes);
    setRouteGroups(updatedRouteGroups);
    setSyncSummary({ newCount, mismatches });
    setIsModalOpen(true);
  };

  return (
    <div className="flex-1 bg-slate-100 flex flex-col h-full overflow-hidden text-left font-sans text-[12px]">
      <div className="p-6 bg-white border-b flex justify-between items-end shrink-0 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-800 tracking-tighter italic uppercase flex items-center gap-2">
            <FileSpreadsheet className="text-emerald-600" /> 쿠팡 스마트 동기화
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-10">데이터 분석 및 기사 자동 관리 시스템</p>
        </div>
        <div className="flex gap-2">
          <label className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-xs cursor-pointer hover:bg-slate-800 shadow-lg active:scale-95 transition-all">
            <Upload size={16} className="inline mr-2" /> 엑셀 파일 선택
            <input type="file" className="hidden" accept=".xlsx, .xls, .cell" onChange={handleFileUpload} />
          </label>
          <button onClick={handleSaveToSystem} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-black text-xs hover:bg-blue-700 shadow-lg active:scale-95 transition-all">
            <Save size={16} className="inline mr-2" /> 분석 및 저장
          </button>
        </div>
      </div>

      <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between text-blue-600 font-black italic text-[11px]">
        <div className="flex items-center gap-2">
          <Info size={14} />
          {fileName ? `불러온 파일: ${fileName}` : "파일을 업로드하면 기사별 최다 운행 노선을 자동으로 분석합니다."}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 bg-slate-100">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-left">
          <table className="w-full text-[11px] border-collapse">
            <thead className="bg-slate-800 text-white sticky top-0 z-10 shadow-md">
              <tr className="divide-x divide-slate-700 font-black uppercase">
                {["요일","날짜","사업자","캠프","웨이브","아이디","상태","회전","라우트","이름"].map(h => (
                  <th key={h} className="p-3 text-center tracking-tighter">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workData.length > 0 ? (
                workData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2 border-r text-center font-bold text-slate-400">{row.day}</td>
                    <td className="p-2 border-r text-center">{row.date}</td>
                    <td className="p-2 border-r text-center text-slate-400 font-mono italic">{row.bizNo}</td>
                    <td className="p-2 border-r text-center font-black text-blue-600 italic">{row.camp}</td>
                    <td className="p-2 border-r text-center">{row.wave}</td>
                    <td className="p-2 border-r font-mono font-bold text-slate-800 text-center">{row.id}</td>
                    <td className="p-2 border-r text-center font-black">{row.status}</td>
                    <td className="p-2 border-r text-center text-slate-400">{row.rotation}</td>
                    <td className="p-2 border-r text-slate-500 font-mono italic tracking-tighter">{row.route}</td>
                    <td className="p-2 text-center font-black text-slate-700">{row.name}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="py-40 text-center text-slate-300 italic font-black text-base uppercase tracking-widest opacity-30">데이터를 업로드해 주세요</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-emerald-400" size={24} />
                <h3 className="text-xl font-black italic tracking-tighter uppercase">동기화 완료</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)}><X /></button>
            </div>
            <div className="p-8 space-y-6 text-left">
              <div className="flex items-center justify-between p-5 bg-blue-50 rounded-2xl border border-blue-100">
                <span className="font-black text-blue-400 uppercase text-[10px] tracking-widest italic">새로 등록된 기사님</span>
                <span className="text-3xl font-black text-blue-700">{syncSummary.newCount}<span className="text-sm ml-1 font-bold text-blue-400">명</span></span>
              </div>
              {syncSummary.mismatches.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-rose-500 font-black text-xs uppercase italic"><UserX size={16} /> 성명 불일치 주의</div>
                  <div className="max-h-[150px] overflow-y-auto space-y-2 pr-2">
                    {syncSummary.mismatches.map((m, i) => (
                      <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center text-[11px]">
                        <span className="font-mono font-bold text-slate-400">아이디: {m.id}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 line-through font-bold">{m.existingName}</span>
                          <ChevronRight size={12} className="text-rose-300" />
                          <span className="text-rose-500 font-black">{m.excelName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 bg-slate-50 flex justify-end">
              <button onClick={() => setIsModalOpen(false)} className="bg-slate-900 text-white px-10 py-3.5 rounded-2xl font-black text-xs shadow-lg">확인했습니다</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoupangPage;