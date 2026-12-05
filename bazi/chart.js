const pillarPeriods = ['Year', 'Month', 'Day', 'Time'];
const birthBranches = '子丑寅卯辰巳午未申酉戌亥';

function describeChart(lunar, withHour, exactTime = withHour) {
  const chart = lunar.getEightChar();
  chart.setSect(2);
  const counts = {木: 0, 火: 0, 土: 0, 金: 0, 水: 0};
  const periods = withHour ? pillarPeriods : pillarPeriods.slice(0, 3);
  const pillars = periods.map(period => {
    const read = field => chart['get' + period + field]();
    const elements = read('WuXing');
    for (const element of elements) counts[element]++;
    return {
      pair: read(''), elements, role: read('ShiShenGan'),
      sound: read('NaYin'), hiddenStems: read('HideGan'), hiddenRoles: read('ShiShenZhi')
    };
  });
  const describeTerm = term => ({
    name: term.getName(), at: term.getSolar().toYmdHms()
  });
  return {
    lunarDate: lunar.toString(), pillars, counts,
    eightChar: exactTime ? chart : null,
    start: describeTerm(lunar.getPrevJie()), end: describeTerm(lunar.getNextJie())
  };
}

function calculateChart(calendar, date, time, branch = '') {
  const [year, month, day] = date.split('-').map(Number);
  const lunarAt = (h, m, s) => calendar.fromYmdHms(year, month, day, h, m, s).getLunar();
  if (time) {
    const [hour, minute, second = 0] = time.split(':').map(Number);
    return [describeChart(lunarAt(hour, minute, second), true)];
  }
  const index = birthBranches.indexOf(branch || '');
  if (branch && (branch.length !== 1 || index < 0)) throw new RangeError('Unknown birth branch');
  let hourRanges = [[0, 23]];
  if (branch === '子') hourRanges = [[0, 0], [23, 23]];
  else if (branch) hourRanges = [[2 * index - 1, 2 * index]];

  // Both Zi windows belong to the entered civil date. Split each window
  // again if a solar term changes a pillar within it.
  const variants = [];
  for (const [firstHour, lastHour] of hourRanges) {
    const first = lunarAt(firstHour, 0, 0);
    const last = lunarAt(lastHour, 59, 59).getSolar();
    const term = first.getNextJie().getSolar();
    const hasBoundary = term.toYmdHms() <= last.toYmdHms();
    function addWindow(lunar, end, exclusive = false) {
      const chart = describeChart(lunar, Boolean(branch), false);
      chart.rangeLabel = lunar.getSolar().toYmdHms().slice(11) + ' 至 ' + end.toYmdHms().slice(11) +
        (exclusive ? ' 前' : '');
      variants.push(chart);
    }
    if (hasBoundary) {
      addWindow(first, term, true);
      addWindow(term.getLunar(), last);
    } else {
      addWindow(first, last);
    }
  }
  return variants;
}
if (typeof module !== 'undefined') module.exports = calculateChart;
