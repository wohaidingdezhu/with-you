'use strict';
const get = id => document.getElementById(id);
const colors = {木:'#54735a',火:'#a44936',土:'#82673d',金:'#706854',水:'#415e74'};
const names = ['年柱','月柱','日柱','时柱'];
const imagery = {
  甲:'大树向上生长',乙:'藤蔓随势舒展',丙:'日光照向四方',丁:'灯火照亮近处',戊:'山岳厚实稳固',
  己:'田土滋养作物',庚:'金石坚实有形',辛:'珠玉经过琢磨',壬:'江河奔流',癸:'细雨滋润草木'
};
const seasons = {寅:'初春',卯:'仲春',辰:'暮春',巳:'初夏',午:'仲夏',未:'暮夏',申:'初秋',酉:'仲秋',戌:'暮秋',亥:'初冬',子:'仲冬',丑:'暮冬'};
let variants = [];
let activeVariant = 0;

function showVariant(index) {
  activeVariant = index;
  const data = variants[index];
  const {pillars, counts} = data;
  const known = pillars.length === 4;
  // All markup values come from the bundled calendar or the fixed labels above.
  const cards = pillars.map(({pair, elements, role, sound}, i) => {
    const signs = [...pair].map((sign, j) =>
      '<span style="color:' + colors[elements[j]] + '">' + sign + '</span>').join('');
    return '<div class="pillar ' + (i === 2 ? 'day' : '') + '"><div class="name">' + names[i] +
      '</div><div class="glyph">' + signs + '</div><span class="detail">' + role +
      '</span><span class="detail">' + sound + '</span></div>';
  });
  if (!known) cards.push('<div class="pillar missing"><div class="name">时柱</div><p>时辰<br>未详</p></div>');
  get('pillars').innerHTML = cards.join('');
  get('counts').innerHTML = Object.entries(counts).map(([element,count]) =>
    '<div class="count" style="--tone:' + colors[element] + '">' + element + '<b>' + count + '</b></div>').join('');
  get('count-note').textContent = (known ? '四柱共八字' : '时柱待定，只统计已知三柱的六个字') +
    '。每柱按天干与地支本气各计一次，其他藏干未计入。数量不能单独判断旺衰。';
  const stem = pillars[2].pair[0];
  const dayElement = pillars[2].elements[0];
  get('reading-title').textContent = '日主意象 · ' + stem + dayElement;
  get('reading').textContent = '日柱「' + pillars[2].pair + '」上方的「' + stem + '」就是日主。它属' +
    dayElement + '，传统上常用「' + imagery[stem] + '」来描绘它。';
  const branch = pillars[1].pair[1];
  get('season').textContent = '月支「' + branch + '」对应' + seasons[branch] + '。按节气，从' +
    data.start.name + '的交节时刻到' + data.end.name + '之前，都属于' + branch + '月。';
  get('term-start').textContent = data.start.name;
  get('start-time').textContent = data.start.at;
  get('term-end').textContent = data.end.name;
  get('end-time').textContent = data.end.at;
  get('role-example').textContent = '本盘年干「' + pillars[0].pair[0] + '」与日主「' + stem +
    '」比较，得到「' + pillars[0].role + '」。这种按五行生克与阴阳区分的关系，称为十神。';
  get('sound-example').textContent = '年柱「' + pillars[0].pair + '」下方的「' + pillars[0].sound +
    '」是这组干支的传统纳音名称。五行计数只取干支本身。';
  get('hidden-stems').innerHTML = pillars.map((p,i) => '<div><dt>' + names[i] + ' · ' + p.pair[1] +
    '</dt><dd>' + p.hiddenStems.map((stem,j) => stem + ' · ' + p.hiddenRoles[j]).join('<br>') + '</dd></div>').join('');
  showPlainReading(data);
  showCycles(data);
}

let showingExample = true;
let familyName = '';
function isBone() {
  return document.querySelector('[name=method]:checked').value === 'bone';
}
// Traditional double hours begin at an odd clock hour, with Zi spanning midnight.
const clockHour = n => String((n + 24) % 24).padStart(2, '0');
[...birthBranches].forEach((branch, i) => {
  const range = clockHour(2*i - 1) + ':00–' + clockHour(2*i) + ':59';
  get('branch').add(new Option(branch + '时　' + range, branch));
});

function syncTimeControls() {
  const approximate = get('unknown').checked;
  get('time').disabled = approximate;
  get('branch-fields').hidden = !approximate;
  get('branch').disabled = !approximate;
  get('midnight-note').hidden = !approximate || get('branch').value !== '子';
}
function hideResults() {
  get('result').hidden = true;
  get('bone-result').hidden = true;
}
function display(example) {
  const date = get('date').value;
  const time = get('unknown').checked ? null : get('time').value;
  const branch = get('branch').disabled ? '' : get('branch').value;
  try {
    hideResults();
    showingExample = example;
    if (isBone()) {
      showBone(date, time, example, branch);
      if (familyName) get('bone-heading').textContent = familyName + '的称骨结果';
      get('bone-result').hidden = false;
      get('status').textContent = example ? '' : '骨重已更新。';
      return;
    }
    variants = calculateChart(Solar, date, time, branch);
    get('result-title').textContent = familyName ? familyName + '的命盘' : (example ? '示例命盘' : '你的命盘');
    get('solar-date').textContent = date + ' · ' + (time || (branch ? branch + '时' : '出生时间未知'));
    get('lunar-date').textContent = '农历 ' + variants[0].lunarDate;
    get('boundary').hidden = variants.length < 2;
    if (variants.length > 1) {
      const reasons = [];
      if (branch === '子') reasons.push('同一日期的凌晨和夜里都属子时，时柱不同。');
      const term = variants[0].end;
      if (variants.some(v => v.start.at === term.at)) {
        reasons.push('当天 ' + term.at.slice(11) + ' 交' + term.name + '，交节前后的月柱不同。');
      }
      get('boundary-note').textContent = reasons.join('') + '可按下面的北京时间对照。';
      get('variant-options').replaceChildren(...variants.map((v, index) => {
        const label = document.createElement('label');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'variant';
        radio.value = String(index);
        radio.checked = index === 0;
        label.append(radio, v.rangeLabel);
        return label;
      }));
    }
    showVariant(0);
    get('result').hidden = false;
    get('status').textContent = example ? '' : '命盘已更新。';
  } catch {
    get('result').hidden = true;
    get('status').textContent = '暂时无法计算，请检查出生日期与时间。';
  }
}
get('boundary').addEventListener('change', event => showVariant(Number(event.target.value)));
get('reading-year').addEventListener('change', () => showYearReading(variants[activeVariant]));
get('birth').addEventListener('input', event => {
  if (event.target.name === 'calendar') return;
  familyName = '';
  syncTimeControls();
  hideResults();
  showingExample = false;
  get('status').textContent = '请点击「' + get('submit-label').textContent + '」更新结果。';
});
get('birth').onsubmit = event => {
  event.preventDefault();
  display(false);
  const panel = get(isBone() ? 'bone-result' : 'result');
  if (!panel.hidden && window.matchMedia('(max-width: 720px)').matches) {
    panel.querySelector('h2').focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
  }
};
function selectMethodFromUrl() {
  const method = location.hash === '#bazi' ? 'chart' : 'bone';
  document.querySelector('[name=method][value=' + method + ']').checked = true;
  syncTimeControls();
  get('submit-label').textContent = isBone() ? '计算骨重' : '查看命盘';
  get('method-note').textContent = isBone() ? '按农历年月日与北京时间取重。' : '按节气划分年月，采用北京时间，零点换日。';
  if (get('birth').checkValidity()) display(showingExample);
  else { hideResults(); get('status').textContent = '请补全出生信息。'; }
}
document.querySelector('.methods').addEventListener('change', () => {
  location.hash = isBone() ? 'chenggu' : 'bazi';
  selectMethodFromUrl();
});
window.addEventListener('hashchange', () => {
  if (isBone() !== (location.hash !== '#bazi')) selectMethodFromUrl();
});
selectMethodFromUrl();
