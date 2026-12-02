// Use the selected chart variant (including either side of a jie on an unknown-hour day).
let cycleChart;
let decades = [];

function showYears() {
  const decade = decades[Number(get('decade').value)];
  const items = [];
  for (let year = decade.getStartYear(); year <= decade.getEndYear(); year++) {
    const item = document.createElement('li');
    const label = document.createElement('b');
    // A li-chun year starts a new sexagenary cycle at 1984 (Jia-Zi).
    label.textContent = LunarUtil.JIA_ZI[((year - 1984) % 60 + 60) % 60];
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
    get('cycle-explanation').textContent = direction + '补上出生时间后，可排交运日期与逐年列表。';
    return;
  }
  const yun = data.eightChar.getYun(Number(rule), 2);
  const offset = [[yun.getStartYear(),'年'],[yun.getStartMonth(),'个月'],
    [yun.getStartDay(),'天'],[yun.getStartHour(),'小时']]
    .filter(([n]) => n > 0).map(([n, unit]) => n + unit).join('');
  const timing = offset ? '出生后' + offset + '起运' : '出生即起运';
  get('cycle-explanation').textContent = direction + timing + '，交运日为 ' + yun.getStartSolar().toYmd() + '。';
  decades = yun.getDaYun(9).slice(1);
  get('decade').replaceChildren(...decades.map((d, i) => new Option(
    '第' + (i + 1) + '运 · ' + d.getGanZhi() + '　' + d.getStartYear() + '–' + d.getEndYear(), i)));
  showYears();
  get('cycle-list').hidden = false;
}
document.getElementById('cycle-rule').addEventListener('change', () => showCycles(cycleChart));
document.getElementById('decade').addEventListener('change', showYears);
