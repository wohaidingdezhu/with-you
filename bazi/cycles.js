// Use the selected chart variant (including either side of a jie on an unknown-hour day).
let cycleChart;
let decades = [];

// A flow year runs from one Li-chun instant to the next. Intersect it with
// the selected decade, which can begin and end partway through a flow year.
function flowYears(start, end) {
  const spring = year => Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()['立春'].toYmdHms();
  const from = start.toYmdHms();
  const until = end.toYmdHms();
  const first = start.getYear() - Number(from < spring(start.getYear()));
  const last = end.getYear() - Number(until <= spring(end.getYear()));
  const years = [];
  for (let year = first; year <= last; year++) years.push(year);
  return years;
}

function showYears() {
  const decade = decades[Number(get('decade').value)];
  const items = [];
  get('cycle-dates').textContent = '自 ' + decade.start.toYmdHms() + ' 起，至 ' +
    decade.end.toYmdHms() + ' 交入下一运。';
  for (const year of flowYears(decade.start, decade.end)) {
    const item = document.createElement('li');
    const label = document.createElement('b');
    // A li-chun year starts a new sexagenary cycle at 1984 (Jia-Zi).
    label.textContent = annualPair(year);
    item.append(String(year), label);
    items.push(item);
  }
  get('annual').replaceChildren(...items);
}

function showCycles(data) {
  cycleChart = data;
  const rule = get('cycle-rule').value;
  get('cycle-explanation').textContent = '';
  get('cycle-list').hidden = true;
  decades = [];
  if (!rule) return;

  const yearStem = data.pillars[0].pair[0];
  const yang = '甲丙戊庚壬'.includes(yearStem);
  const forward = yang === (rule === '1');
  const month = data.pillars[1].pair;
  const first = LunarUtil.JIA_ZI[(LunarUtil.JIA_ZI.indexOf(month) + (forward ? 1 : 59)) % 60];
  const direction = yearStem + '为' + (yang ? '阳' : '阴') + '干，从月柱' + month +
    (forward ? '顺排' : '逆排') + '，首运为' + first + '。';
  if (!data.eightChar) {
    get('cycle-explanation').textContent = direction + '补上出生的几点几分后，可排交运日期与逐年列表。';
    return;
  }
  const yun = data.eightChar.getYun(Number(rule), 2);
  const offset = [[yun.getStartYear(),'年'],[yun.getStartMonth(),'个月'],
    [yun.getStartDay(),'天'],[yun.getStartHour(),'小时']]
    .filter(([n]) => n > 0).map(([n, unit]) => n + unit).join('');
  const timing = offset ? '出生后' + offset + '起运' : '按分钟折算，起运间隔为零';
  get('cycle-explanation').textContent = direction + timing + '，交运日为 ' + yun.getStartSolar().toYmd() + '。';
  const origin = yun.getStartSolar();
  decades = yun.getDaYun(9).slice(1).map((period, index) => ({
    pair: period.getGanZhi(), start: origin.nextYear(index * 10), end: origin.nextYear((index + 1) * 10)
  }));
  get('decade').replaceChildren(...decades.map((d, i) => new Option(
    '第' + (i + 1) + '运 · ' + d.pair + '　' + d.start.toYmd() + ' 起', i)));
  showYears();
  get('cycle-list').hidden = false;
}
document.getElementById('cycle-rule').addEventListener('change', () => showCycles(cycleChart));
document.getElementById('decade').addEventListener('change', showYears);
