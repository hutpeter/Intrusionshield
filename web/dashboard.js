const status = document.querySelector('#status');
const alertThreshold = 30;
const thresholdColor = '#ff747d';
const charts = [
  { canvas: document.querySelector('#chart'), field: 'differentialPa', range: [10, 50], threshold: alertThreshold },
  { canvas: document.querySelector('#room-chart'), field: 'highPa', range: [101310, 101380] },
  { canvas: document.querySelector('#hallway-chart'), field: 'lowPa', range: [101310, 101380] }
];
document.querySelector('#alert-threshold').textContent = `Demo alert threshold: ${alertThreshold} Pa`;
const formatPressure = new Intl.NumberFormat();
const formatTime = new Intl.DateTimeFormat(undefined, { timeStyle: 'medium' });
let readings = [];
let capacity = 60;

function drawChart({ canvas, field, range, threshold }) {
  const context = canvas.getContext('2d');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const scale = devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.scale(scale, scale);

  const left = 65;
  const right = width - 12;
  const top = 14;
  const bottom = height - 28;
  const values = readings.map(reading => reading[field]);
  const low = Math.floor(Math.min(range[0], ...values) / 10) * 10;
  const high = Math.ceil(Math.max(range[1], ...values) / 10) * 10;
  const x = index => right - (readings.length - 1 - index) * (right - left) / (capacity - 1);
  const y = value => bottom - (value - low) * (bottom - top) / (high - low);

  context.font = '12px system-ui';
  context.fillStyle = '#9bacbc';
  context.strokeStyle = '#293849';
  for (let value = low; value <= high; value += 10) {
    context.fillText(formatPressure.format(value), 3, y(value) + 4);
    context.beginPath();
    context.moveTo(left, y(value));
    context.lineTo(right, y(value));
    context.stroke();
  }
  context.fillText(`${capacity - 1}s ago`, left, height - 5);
  context.textAlign = 'right';
  context.fillText('Latest', right, height - 5);

  if (threshold !== undefined) {
    context.strokeStyle = thresholdColor;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(left, y(threshold));
    context.lineTo(right, y(threshold));
    context.stroke();
  }

  if (!values.length) return;
  context.strokeStyle = '#5de2ce';
  context.fillStyle = '#5de2ce';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x(0), y(values[0]));
  values.slice(1).forEach((value, index) => context.lineTo(x(index + 1), y(value)));
  context.stroke();
  context.beginPath();
  context.arc(right, y(values.at(-1)), 4, 0, Math.PI * 2);
  context.fill();
}

function setStatus(state, message) {
  if (status.dataset.state === state) return;
  status.dataset.state = state;
  status.textContent = message;
}

async function refresh() {
  let nextPoll = 1000;
  try {
    const response = await fetch('/api/readings', { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    readings = data.readings;
    capacity = data.capacity;
    nextPoll = data.intervalMs;
    const sample = readings.at(-1);
    document.querySelector('#difference').textContent = formatPressure.format(sample.differentialPa);
    document.querySelector('#high').textContent = formatPressure.format(sample.highPa);
    document.querySelector('#low').textContent = formatPressure.format(sample.lowPa);
    document.querySelector('#count').textContent = `${readings.length} / ${capacity} readings`;
    const updated = document.querySelector('#updated');
    updated.dateTime = sample.timestamp;
    updated.textContent = formatTime.format(new Date(sample.timestamp));
    charts.forEach(drawChart);
    const stale = Date.now() - Date.parse(sample.timestamp) > nextPoll * 3;
    setStatus(stale ? 'stale' : 'live', stale ? 'Readings delayed' : 'Live simulator');
  } catch {
    setStatus('offline', 'Disconnected · retrying');
  } finally {
    setTimeout(refresh, nextPoll);
  }
}

const resizeObserver = new ResizeObserver(() => charts.forEach(drawChart));
charts.forEach(({ canvas }) => resizeObserver.observe(canvas));
refresh();
