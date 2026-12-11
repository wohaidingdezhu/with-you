'use strict';

(() => {
  // One key per person keeps a save in another tab from replacing the whole family.
  const prefix = 'with-you.birth.v1.';
  const form = get('birth');
  const nameInput = get('family-name');
  const status = get('family-status');
  let names = [];
  const comparison = get('family-comparison');
  const comparisonYear = get('family-year');
  let members = [];

  function updateActions() {
    const name = nameInput.value.trim();
    const exists = names.includes(name);
    get('family-save').textContent = exists ? '更新「' + name + '」的生辰' : '保存当前生辰';
    get('family-remove').hidden = !exists;
    get('family-remove').textContent = '删除「' + name + '」的记录';
  }

  function refresh() {
    try {
      names = Object.keys(localStorage).filter(key => key.startsWith(prefix))
        .map(key => key.slice(prefix.length)).sort((a, b) => a.localeCompare(b, 'zh'));
    } catch {
      names = [];
      status.textContent = '当前浏览器无法读取本机记录，仍可直接排盘。';
    }
    const list = get('family-list');
    list.hidden = names.length === 0;
    list.replaceChildren(...names.map(name => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.setAttribute('aria-pressed', String(name === familyName));
      button.onclick = () => loadPerson(name);
      return button;
    }));
    updateActions();
    comparison.hidden = names.length < 2;
    if (comparison.hidden) comparison.open = false;
    refreshComparison();
  }

  function readRecord(name) {
    const record = JSON.parse(localStorage.getItem(prefix + name));
    if (!record) return null;
    const {date, calendar, time, branch, rule} = record;
    const dateCheck = document.createElement('input');
    dateCheck.type = 'date';
    dateCheck.value = date;
    if (!dateCheck.value || dateCheck.value !== date || date < get('date').min || date > get('date').max ||
        !['solar', 'lunar'].includes(calendar) || !['', '0', '1'].includes(rule) ||
        !(time === null || /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time)) ||
        !['', ...birthBranches].includes(branch)) {
      throw new Error('Invalid birth record');
    }
    return record;
  }

  function refreshComparison() {
    members = [];
    if (!comparison.open) {
      get('family-readings').replaceChildren();
      return;
    }
    for (const name of names) {
      try {
        const record = readRecord(name);
        if (!record) continue;
        const charts = calculateChart(Solar, record.date, record.time, record.branch);
        // The midnight day boundary keeps the day stem identical across these variants.
        const stem = charts[0].pillars[2].pair[0];
        const first = Math.max(...charts.map(chart => firstFlowYear(record.date, chart.pillars[0].pair)));
        members.push({name, stem, first});
      } catch {
        members.push({name});
      }
    }
    const validYears = members.filter(member => member.stem).map(member => member.first);
    comparisonYear.disabled = !validYears.length;
    if (validYears.length) fillReadingYears(comparisonYear, Math.max(...validYears));
    else comparisonYear.replaceChildren();
    showComparisonYear();
  }

  function showComparisonYear() {
    const year = Number(comparisonYear.value);
    get('family-readings').replaceChildren(...members.map(({name, stem}) => {
      const item = document.createElement('div');
      const title = document.createElement('dt');
      const body = document.createElement('dd');
      title.textContent = name;
      if (stem) {
        const reading = annualReading(stem, year);
        body.textContent = reading.text;
        const basis = document.createElement('dd');
        basis.className = 'caption';
        basis.textContent = '日主' + stem + ' · ' + reading.role;
        item.append(title, body, basis);
      } else {
        body.textContent = '生辰记录暂时无法读取，可在下方重新保存。';
        item.append(title, body);
      }
      return item;
    }));
  }

  comparison.addEventListener('toggle', refreshComparison);
  comparisonYear.addEventListener('change', showComparisonYear);

  function loadPerson(name) {
    try {
      const record = readRecord(name);
      if (!record) {
        status.textContent = '这条记录已移除。';
        refresh();
        return;
      }
      const {date, calendar, time, branch, rule} = record;
      birthdayPicker.restore(date, calendar);
      get('unknown').checked = time === null;
      get('time').value = time || '';
      get('branch').value = branch;
      get('cycle-rule').value = rule;
      syncTimeControls();
      familyName = name;
      nameInput.value = name;
      form.requestSubmit();
      refresh();
      status.textContent = '已载入「' + name + '」的生辰。';
    } catch {
      status.textContent = '这条记录暂时无法读取。可输入同一称呼，重新保存生辰。';
    }
  }

  get('family-form').onsubmit = event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      status.textContent = '先写一个称呼。';
      nameInput.focus();
      return;
    }
    if (!form.reportValidity()) return;
    const approximate = get('unknown').checked;
    const record = {
      date: get('date').value, calendar: form.elements.calendar.value,
      time: approximate ? null : get('time').value,
      branch: approximate ? get('branch').value : '', rule: get('cycle-rule').value
    };
    try {
      localStorage.setItem(prefix + name, JSON.stringify(record));
    } catch {
      status.textContent = '浏览器未能保存这条记录，仍可查看本次排盘。';
      return;
    }
    familyName = name;
    nameInput.value = name;
    display(false);
    refresh();
    status.textContent = '已在本机保存「' + name + '」的生辰。';
  };

  get('family-remove').onclick = () => {
    const name = nameInput.value.trim();
    if (!names.includes(name) || !window.confirm('从这个浏览器删除「' + name + '」的生辰记录？')) return;
    try {
      localStorage.removeItem(prefix + name);
    } catch {
      status.textContent = '浏览器未能删除记录，请重试。';
      return;
    }
    if (familyName === name) {
      familyName = '';
      display(false);
    }
    nameInput.value = '';
    refresh();
    status.textContent = '已删除「' + name + '」的本机记录。';
    nameInput.focus();
  };
  nameInput.addEventListener('input', updateActions);
  form.addEventListener('input', event => {
    if (event.target.name === 'calendar') return;
    for (const button of get('family-list').children) button.setAttribute('aria-pressed', 'false');
    status.textContent = '';
  });
  window.addEventListener('storage', event => {
    if (event.key !== null && !event.key.startsWith(prefix)) return;
    if (familyName && (event.key === null || event.key === prefix + familyName)) {
      familyName = '';
      display(false);
      status.textContent = '另一页已更改记录。当前显示的是本页填写的生辰。';
    }
    refresh();
  });
  refresh();
})();
