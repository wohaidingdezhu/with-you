'use strict';
const el = id => document.getElementById(id);
const dateFormat = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'});
function dateKey(date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
function tomorrowKey() {
  const date = new Date();
  date.setDate(date.getDate()+1);
  return dateKey(date);
}
const key = 'with-you.expectation.v2';
const legacyKey = 'with-you.plan.v1';
let entry = null;
function load() {
  try {
    const current = localStorage.getItem(key);
    if (current !== null) return JSON.parse(current);
    const text = localStorage.getItem(legacyKey);
    return text ? {text, date:null} : null;
  } catch { el('message').textContent = '暂时读不到浏览器里的记录。'; return null; }
}
function persist(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    entry = next;
    return true;
  } catch {
    el('message').textContent = '浏览器未能保存。请先复制想留下的文字。';
    return false;
  }
}
function updateDate() {
  const today = new Date();
  el('today').textContent = dateFormat.format(today);
  const target = entry?.date;
  let label = '之前留下的期待';
  if (target === dateKey(today)) label = '今天的小期待';
  else if (target === tomorrowKey()) label = '明天的小期待';
  else if (target) label = target + ' 留下的小期待';
  el('when').textContent = label;
}
function render() {
  el('saved').hidden = !entry;
  el('form').hidden = Boolean(entry);
  el('plan').value = entry?.text || '';
  el('saved-text').textContent = entry?.text || '';
  el('suggestion').hidden = true;
  el('cancel').hidden = !entry;
  updateDate();
}
entry = load();
render();
window.addEventListener('focus',updateDate);
setInterval(updateDate,60000);
window.addEventListener('storage',event => {
  if (event.key !== key && event.key !== null) return;
  const drafting = !el('form').hidden && el('plan').value.trim();
  entry = load();
  if (!drafting) render();
  else el('message').textContent = '另一页的记录已更新。你仍可以保存正在写的内容。';
});
el('edit').onclick = () => {
  el('saved').hidden = true;
  el('form').hidden = false;
  el('cancel').hidden = false;
  el('plan').focus();
};
el('cancel').onclick = () => { render(); el('message').textContent = ''; };
el('remove').onclick = () => {
  if (!persist(null)) return;
  render();
  el('message').textContent = '已经放下了。';
  el('plan').focus();
};
el('form').onsubmit = event => {
  event.preventDefault();
  const text = el('plan').value.trim();
  if (!text) { el('message').textContent = '写下一个你想做的小事。'; el('plan').focus(); return; }
  if (!persist({text,date:tomorrowKey()})) return;
  render();
  el('message').textContent = '收好了，明天再见。';
  el('edit').focus();
};
const ideas = ['去吃那碗惦记了很久的面。','问一个朋友有没有空，一起走到街角。','给起床后的自己挑一首歌。','出门拍一张今天喜欢的颜色。','找一集想看的剧，给自己留半小时。'];
let ideaIndex = 0;
el('inspire').onclick = () => { el('suggestion').hidden = false; el('idea').textContent = ideas[ideaIndex]; el('choose').focus(); };
el('another').onclick = () => { ideaIndex = (ideaIndex+1) % ideas.length; el('idea').textContent = ideas[ideaIndex]; };
el('choose').onclick = () => { el('plan').value = ideas[ideaIndex]; el('suggestion').hidden = true; el('plan').focus(); };
const rain = new Audio('rain.wav');
rain.loop = true;
rain.preload = 'none';
const player = el('player');
function showRain() {
  const active = !rain.paused && !rain.error;
  el('rain').setAttribute('aria-pressed',String(active));
  el('symbol').textContent = active ? 'Ⅱ' : '▶';
  el('rain-label').textContent = active ? '暂停雨声' : '播放雨声';
}
rain.onplay = () => { player.pause(); showRain(); };
rain.onpause = showRain;
rain.onerror = () => { showRain(); el('audio-message').textContent = '雨声暂时无法播放，可以选一首自己的歌。'; };
el('rain').onclick = async () => {
  el('audio-message').textContent = '';
  if (!rain.paused) { rain.pause(); return; }
  try { await rain.play(); } catch(error) {
    if (error.name !== 'AbortError') el('audio-message').textContent = '雨声暂时无法播放，请再试一次。';
  }
};
let songUrl;
player.onplay = () => rain.pause();
el('song').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (songUrl) URL.revokeObjectURL(songUrl);
  songUrl = URL.createObjectURL(file);
  player.src = songUrl;
  player.hidden = false;
  el('audio-message').textContent = file.name;
  try { await player.play(); } catch(error) {
    if (error.name !== 'AbortError') el('audio-message').textContent = '请点击播放器，或换一首设备支持的音频。';
  }
};
