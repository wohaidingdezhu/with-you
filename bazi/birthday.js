// Both pickers use the same civil date, so the chart has a single calculation path.
const birthdayPicker = (() => {
  const form = document.getElementById('birth');
  const civil = document.getElementById('date');
  const year = document.getElementById('l-year');
  const month = document.getElementById('l-month');
  const day = document.getElementById('l-day');
  const toLunar = date => Solar.fromYmd(...date.split('-').map(Number)).getLunar();
  const first = toLunar(civil.min);
  const last = toLunar(civil.max);
  let months = [];
  let lastValidDate = civil.value;

  for (let y = first.getYear(); y <= last.getYear(); y++) {
    year.add(new Option(y + '年', y));
  }

  function fillMonths(preferred) {
    const y = Number(year.value);
    months = LunarYear.fromYear(y).getMonthsInYear();
    if (y === first.getYear()) {
      months = months.slice(months.findIndex(m => m.getMonth() === first.getMonth()));
    }
    if (y === last.getYear()) {
      months = months.slice(0, months.findIndex(m => m.getMonth() === last.getMonth()) + 1);
    }
    month.replaceChildren(...months.map(m => {
      const n = m.getMonth();
      return new Option((n < 0 ? '闰' : '') + LunarUtil.MONTH[Math.abs(n)] + '月', n);
    }));
    // When changing years, prefer the ordinary month if its leap counterpart is absent.
    const next = months.find(m => m.getMonth() === preferred)
      || months.find(m => m.getMonth() === Math.abs(preferred)) || months[0];
    month.value = String(next.getMonth());
  }

  function fillDays(preferred) {
    const selected = months[month.selectedIndex];
    const isSameMonth = limit => limit.getYear() === Number(year.value) && limit.getMonth() === selected.getMonth();
    const start = isSameMonth(first) ? first.getDay() : 1;
    const end = isSameMonth(last) ? last.getDay() : selected.getDayCount();
    day.replaceChildren();
    for (let n = start; n <= end; n++) day.add(new Option(LunarUtil.DAY[n], n));
    day.value = String(Math.max(start, Math.min(preferred, end)));
  }

  function updateCivilDate() {
    civil.value = Lunar.fromYmd(Number(year.value), Number(month.value), Number(day.value)).getSolar().toYmd();
    lastValidDate = civil.value;
    document.getElementById('converted').textContent = '对应公历 ' + civil.value;
  }

  civil.addEventListener('input', () => {
    if (civil.validity.valid) lastValidDate = civil.value;
  });
  function setCalendar(mode) {
    const lunarMode = mode === 'lunar';
    if (lunarMode) {
      const lunar = toLunar(lastValidDate);
      year.value = String(lunar.getYear());
      fillMonths(lunar.getMonth());
      fillDays(lunar.getDay());
      updateCivilDate();
    }
    civil.disabled = lunarMode;
    document.getElementById('solar-fields').hidden = lunarMode;
    document.getElementById('lunar-fields').hidden = !lunarMode;
  }
  form.addEventListener('change', event => {
    if (event.target.name === 'calendar') {
      setCalendar(event.target.value);
      return;
    }
    if (![year, month, day].includes(event.target)) return;
    const preferredDay = Number(day.value);
    if (event.target === year) fillMonths(Number(month.value));
    if (event.target !== day) fillDays(preferredDay);
    updateCivilDate();
  });
  return {
    restore(date, mode) {
      lastValidDate = date;
      civil.value = date;
      form.elements.calendar.value = mode;
      setCalendar(mode);
    }
  };
})();
