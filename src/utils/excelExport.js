import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

// 🚀 파스텔 팔레트 (기존 유지)
const PASTEL_PALETTE = [
  "FFE7F3FF", "FFF1F8E9", "FFFFF3E0", "FFF3E5F5", "FFFFEBEE",
  "FFF0F4C3", "FFE0F2F1", "FFFFF9C4", "FFE8EAF6", "FFFBE9E7"
];

// 🚀 [수정 1] 마지막 인자로 companyBizNum을 받도록 함수 입구를 수정합니다.
export const downloadWeeklyScheduleExcel = async (weekDates, drivers, viewDate, exportWeek, companyBizNum) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(`${exportWeek}주차`);

  worksheet.columns = [
    { header: '요일', key: 'dayOfWeek', width: 10 },
    { header: '업무일', key: 'date', width: 15 },
    { header: '사업자등록번호', key: 'bizNum', width: 18 },
    { header: '캠프명', key: 'camp', width: 15 },
    { header: '웨이브', key: 'wave', width: 10 },
    { header: '아이디', key: 'driverId', width: 15 },
    { header: '업무상태', key: 'status', width: 12 },
    { header: '회전', key: 'rotation', width: 12 },
    { header: '업무라우트', key: 'route', width: 15 },
    { header: '이름', key: 'name', width: 12 },
  ];

  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
  const allRows = [];

  weekDates.forEach(date => {
    const dayName = daysOfWeek[date.getDay()];
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const firstSunday = new Date(firstDayOfMonth);
    firstSunday.setDate(firstDayOfMonth.getDate() - firstDayOfMonth.getDay());
    const weekNum = Math.floor((date - firstSunday) / (1000 * 60 * 60 * 24) / 7) + 1;
    const scheduleKey = `${date.getFullYear()}-${date.getMonth() + 1}-${weekNum}`;

    drivers.forEach(driver => {
      const schedule = driver.weeklySchedules?.[scheduleKey];
      if (!schedule) return;

      let status = "출근";
      let route = "";
      let currentCamp = driver.primaryCamp || (Array.isArray(driver.team) ? driver.team[0] : (driver.team || ''));

      if (!driver.isBackup) {
        if (schedule.holidays?.includes(dayName)) { status = "휴무"; route = ""; }
        else { status = "출근"; route = driver.mainRoute || ""; }
      } else {
        const deployedCamp = schedule.deployedOn?.[dayName];
        if (deployedCamp) {
          status = "출근"; currentCamp = deployedCamp;
          const targetDriver = drivers.find(d => !d.isBackup && d.weeklySchedules?.[scheduleKey]?.backupMapping?.[dayName] === driver.name);
          route = targetDriver ? targetDriver.mainRoute : ""; 
        } else { status = "휴무"; route = ""; }
      }

      allRows.push({
        dayOfWeek: dayName, 
        date: dateString, 
        // 🚀 [수정 2] 가짜 번호 대신, 매개변수로 넘어온 companyBizNum을 넣어줍니다!
        bizNum: companyBizNum || "", 
        camp: currentCamp, 
        wave: driver.wave || "WAVE2", 
        driverId: driver.id || "",
        status: status, 
        rotation: driver.rotation || "1회전,2회전", 
        route: route,
        name: driver.name, 
        timestamp: date.getTime()
      });
    });
  });

  // 정렬 로직 (기존 유지)
  allRows.sort((a, b) => {
    if (a.camp !== b.camp) return a.camp.localeCompare(b.camp);
    if (a.name !== b.name) return a.name.localeCompare(b.name);
    return a.timestamp - b.timestamp;
  });

  // 색상 배정 및 엑셀 작성 (기존 유지)
  let colorIndex = -1;
  let lastCampName = "";

  allRows.forEach(rowData => {
    if (rowData.camp !== lastCampName) {
      colorIndex++;
      lastCampName = rowData.camp;
    }
    const currentColor = PASTEL_PALETTE[colorIndex % PASTEL_PALETTE.length];
    const row = worksheet.addRow(rowData);
    row.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: currentColor } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
      if (cell.value === '휴무') cell.font = { color: { argb: 'FFFF0000' }, bold: true };
      else if (cell.value === '출근') cell.font = { color: { argb: 'FF0070C0' }, bold: true };
    });
  });

  // 헤더 스타일 (기존 유지)
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `CLS_업로드용_${exportWeek}주차.xlsx`);
};