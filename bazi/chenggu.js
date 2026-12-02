// Civil date uses Beijing time. The transmitted table uses the lunar New Year.
function weighBirthday(calendar, tables, date, time, selectedBranch = null) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute, second = 0] = (time || '00:00').split(':').map(Number);
  const lunar = calendar.fromYmdHms(year, month, day, hour, minute, second).getLunar();
  const yearSign = lunar.getYearInGanZhi();
  const branch = time ? lunar.getTimeZhi() : selectedBranch;
  const parts = [
    {label:'年', key:yearSign, weight:tables.year[yearSign]},
    {label:'月', key:lunar.getMonthInChinese() + '月', weight:tables.month[Math.abs(lunar.getMonth())]},
    {label:'日', key:lunar.getDayInChinese(), weight:tables.day[lunar.getDay()]},
    {label:'时', key:branch ? branch + '时' : '未详', weight:branch ? tables.hour[branch] : null}
  ];
  const sum = parts.slice(0, 3).reduce((n, p) => n + p.weight, 0);
  const total = branch ? sum + parts[3].weight : null;
  return {parts, sum, total, verse:tables.song[total], lunarDate:lunar.toString()};
}
function weightText(weight) {
  const digits = '零一二三四五六七八九';
  const liang = Math.floor(weight / 10);
  const qian = weight % 10;
  return (liang ? digits[liang] + '两' : '') + (qian ? digits[qian] + '钱' : '');
}
function showBone(date, time, example, selectedBranch) {
  const data = weighBirthday(Solar, boneTables, date, time, selectedBranch);
  const complete = data.total !== null;
  get('bone-heading').textContent = example ? '示例称骨' : '称骨结果';
  get('bone-date').textContent = '农历' + data.lunarDate + ' · ' + data.parts[3].key;
  get('bone-weight').textContent = weightText(data.total ?? data.sum);
  get('weight-label').textContent = complete ? '四项合计' : '三项小计 · 待补时辰';
  get('bone-parts').innerHTML = data.parts.map(p => '<div><dt>' + p.label + ' · ' + p.key +
    '</dt><dd>' + (p.weight === null ? '待定' : p.weight + ' 钱') + '</dd></div>').join('');
  const verse = get('verse-details');
  verse.open = false;
  verse.hidden = !complete;
  get('verse').textContent = (data.verse || '').split(/[，。]/).filter(Boolean).join('\n');
  get('bone-note').textContent = complete
    ? data.parts.map(p => p.weight).join(' + ') + ' = ' + data.total + ' 钱，十钱为一两。'
    : '出生时辰未详，先列出年月日小计。选定时辰后即可查歌诀。';
}
