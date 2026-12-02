// A still landscape: the scene stays quiet even while sound is playing.
const canvas = document.querySelector('#scene');
canvas.width = 1400;
canvas.height = 480;
const pen = canvas.getContext('2d');
let seed = 318;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function polygon(points, color) {
  pen.beginPath();
  points.forEach(([x,y],i) => i ? pen.lineTo(x,y) : pen.moveTo(x,y));
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
}
const sky = pen.createLinearGradient(0,0,0,480);
sky.addColorStop(0,'#4e6970');
sky.addColorStop(.7,'#c6bfab');
sky.addColorStop(1,'#b4bdaf');
pen.fillStyle = sky;
pen.fillRect(0,0,1400,480);
pen.fillStyle = '#ebe0c3';
pen.beginPath();
pen.arc(1080,79,26,0,Math.PI*2);
pen.fill();
function ridge(y,amplitude,phase,color) {
  const points = [[0,480]];
  for (let x=0;x<=1400;x+=5) {
    points.push([x,y + amplitude * Math.sin(x/135+phase) + 17*Math.sin(x/61+phase) + 2*random()]);
  }
  polygon([...points,[1400,480]],color);
}
ridge(202,43,.6,'#889a95');
ridge(258,57,1.2,'#657e77');
ridge(319,34,3.9,'#455f56');
ridge(395,21,5.4,'#324b42');
function fir(x,y,h) {
  for(let tier=0;tier<3;tier++) {
    const top=y-h+tier*h*.19;
    const width=h*(.1+tier*.035);
    polygon([[x,top],[x-width,top+h*.55],[x+width,top+h*.55]],'#2c463f');
  }
}
for(let i=0;i<98;i++) {
  const x=random()*1400;
  const y=424+18*Math.sin(x/125);
  fir(x,y,18+random()*45);
}
pen.fillStyle='#5a5144';
pen.fillRect(1040,355,62,39);
polygon([[1029,359],[1067,326],[1114,359]],'#354740');
pen.fillStyle='#ffdc97';
pen.fillRect(1050,365,10,12);
pen.fillRect(1078,365,11,12);
for(let i=0;i<260;i++) {
  const x=random()*1400,y=random()*480;
  pen.strokeStyle='rgba(231,238,219,.15)';
  pen.beginPath();pen.moveTo(x,y);pen.lineTo(x-2,y+7);pen.stroke();
}
