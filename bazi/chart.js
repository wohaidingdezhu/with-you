const pillarPeriods = ['Year', 'Month', 'Day', 'Time'];

function describeChart(lunar, withHour) {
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
    eightChar: withHour ? chart : null,
    start: describeTerm(lunar.getPrevJie()), end: describeTerm(lunar.getNextJie())
  };
}

function calculateChart(calendar, date, time) {
  const [year, month, day] = date.split('-').map(Number);
  const lunarAt = (h, m, s) => calendar.fromYmdHms(year, month, day, h, m, s).getLunar();
  if (time) {
    const [hour, minute, second = 0] = time.split(':').map(Number);
    return [describeChart(lunarAt(hour, minute, second), true)];
  }
  const early = describeChart(lunarAt(0, 0, 0), false);
  // A jie within this civil day can change the month, and Lichun also changes the year.
  if (!early.end.at.startsWith(date + ' ')) return [early];
  return [early, describeChart(lunarAt(23, 59, 59), false)];
}
if (typeof module !== 'undefined') module.exports = calculateChart;
