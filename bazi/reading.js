'use strict';

// Editorial paraphrases of the ten relationships. Both readings use the
// same vocabulary, but take their comparison stem from different places.
const roleThemes = {
  比肩: '独立与并肩。可以想想，哪些事想自己拿主意，哪些事愿意找人一起做。',
  劫财: '合作与分配。和别人一起出力时，怎么分工、怎样分享成果，是这个意象关心的事。',
  食神: '手艺与日常。把擅长的事慢慢做好，也给吃饭、休息和喜欢的事留些时间。',
  伤官: '表达与改进。发现旧办法不合用时，试着讲清自己的想法，或动手改一改。',
  偏财: '机会与调配。手上有几种选择时，可以想想怎样安排时间和资源。',
  正财: '积累与持家。用好手头已有的东西，把收支和日常事务安排妥当。',
  七杀: '担当与应变。碰到有难度的事，先分清轻重，再决定自己承担哪一部分。',
  正官: '责任与约定。理清自己答应了什么、需要谁配合，再一步一步落实。',
  偏印: '好奇与钻研。遇见感兴趣的问题，给自己一点独处、琢磨和试验的空间。',
  正印: '学习与支持。想想有哪些经验可以借鉴，又有哪些人可以请教。'
};

function annualPair(year) {
  return LunarUtil.JIA_ZI[((year - 1984) % 60 + 60) % 60];
}

function currentFlowYear(now = new Date()) {
  const beijing = new Date(now.getTime() + 8 * 3600000).toISOString();
  const year = Number(beijing.slice(0, 4));
  const spring = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()['立春'].toYmdHms();
  return year - Number(beijing.slice(0, 19).replace('T', ' ') < spring);
}

function annualReading(stem, year) {
  const pair = annualPair(year);
  const role = LunarUtil.SHI_SHEN[stem + pair[0]];
  return {pair, role, text: roleThemes[role]};
}

function showYearReading(data) {
  const year = Number(get('reading-year').value);
  const stem = data.pillars[2].pair[0];
  const {pair, role, text} = annualReading(stem, year);
  get('year-reading').textContent = text;
  get('year-basis').textContent = year + ' 年立春至次年立春前为' + pair + '年。流年天干「' +
    pair[0] + '」与日主「' + stem + '」的关系叫「' + role + '」。';
}

function showPlainReading(data) {
  const [yearPillar, month, day] = data.pillars;
  const monthRole = month.hiddenRoles[0];
  get('plain-overview').textContent = '从出生月份看，这张盘的一个主题是' + roleThemes[monthRole];
  get('overview-basis').textContent = '出生在' + seasons[month.pair[1]] + '。用月支「' + month.pair[1] +
    '」的本气「' + month.hiddenStems[0] + '」和日主「' + day.pair[0] + '」相对照，得到「' +
    monthRole + '」，这就是整体解读所取的角度。';
  get('plain-limit').hidden = data.pillars.length === 4;

  fillReadingYears(get('reading-year'), firstFlowYear(get('date').value, yearPillar.pair));
  showYearReading(data);
}

function firstFlowYear(date, yearPair) {
  const civilYear = Number(date.slice(0, 4));
  return civilYear - Number(annualPair(civilYear) !== yearPair);
}

function fillReadingYears(select, first) {
  const current = Math.max(first, currentFlowYear());
  const previous = Number(select.value);
  const options = [];
  for (let year = first; year <= current + 5; year++) {
    options.push(new Option(year + ' · ' + annualPair(year), year));
  }
  select.replaceChildren(...options);
  select.value = String(previous >= first && previous <= current + 5 ? previous : current);
}
