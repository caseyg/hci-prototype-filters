const controls = {
  appearance: document.querySelector('#appearance'),
  data: document.querySelector('#data'),
  functionality: document.querySelector('#functionality'),
  interactivity: document.querySelector('#interactivity'),
  spatial: document.querySelector('#spatial'),
};

const outputs = {
  appearance: document.querySelector('#appearanceOut'),
  data: document.querySelector('#dataOut'),
  functionality: document.querySelector('#functionalityOut'),
  interactivity: document.querySelector('#interactivityOut'),
  spatial: document.querySelector('#spatialOut'),
};

const prototype = document.querySelector('#prototype');
const status = document.querySelector('#status');
const appName = document.querySelector('#appName');
const weather = document.querySelector('#weather');
const priorityChip = document.querySelector('#priorityChip');
const priorityText = document.querySelector('#priorityText');
const metricValue = document.querySelector('#metricValue');
const metricLabel = document.querySelector('#metricLabel');
const queueCount = document.querySelector('#queueCount');
const taskList = document.querySelector('#taskList');
const timeline = document.querySelector('#timeline');
const completeBtn = document.querySelector('#completeBtn');

let completed = new Set();
let dragIndex = null;

const dataSets = [
  {
    app: 'App', weather: 'Weather', chip: 'Type', priority: 'Thing goes here.', metric: '##', metricLabel: 'Metric',
    tasks: ['Item', 'Item', 'Item'], timeline: [['--:--', 'Block'], ['--:--', 'Block']],
  },
  {
    app: 'Work app', weather: 'Today', chip: 'Task', priority: 'Review a flow.', metric: '3/5', metricLabel: 'Progress',
    tasks: ['Check screen', 'Ask question', 'Send note'], timeline: [['9:00', 'Work block'], ['2:00', 'Review']],
  },
  {
    app: 'Ops desk', weather: '64°F', chip: 'Focus', priority: 'Resolve the billing settings flow.', metric: '58%', metricLabel: 'Tasks likely to ship',
    tasks: ['Audit empty states', 'Confirm copy owner', 'Prep review notes'], timeline: [['9:30', 'Design pass'], ['1:00', 'Prototype sync']],
  },
  {
    app: 'Ops desk', weather: '64°F · clear', chip: 'Focus', priority: 'Resolve the billing settings flow before design review.', metric: '72%', metricLabel: 'Tasks likely to ship this week',
    tasks: ['Audit empty states', 'Confirm copy owner', 'Prep review notes'], timeline: [['9:30', 'Design pass with Mia'], ['1:00', 'Prototype sync']],
  },
  {
    app: 'Ops desk', weather: 'Brooklyn · 64°F · clear', chip: 'High leverage', priority: 'Resolve the billing settings flow before 2:30 design review.', metric: '78%', metricLabel: 'Tasks likely to ship by Friday',
    tasks: ['Audit empty states in settings', 'Confirm legal copy owner', 'Prep 5 review notes'], timeline: [['9:30', 'Design pass with Mia'], ['11:00', 'Billing edge cases'], ['2:30', 'Design review']],
  },
  {
    app: 'Morning ops', weather: 'Brooklyn · 64°F · clear · low wind', chip: 'High leverage', priority: 'Resolve billing settings and capture the one open decision before 2:30 review.', metric: '82%', metricLabel: 'Forecast confidence after dependencies',
    tasks: ['Audit settings empty states', 'Confirm legal copy owner', 'Prep five review notes'], timeline: [['9:30', 'Design pass with Mia'], ['11:00', 'Billing edge cases'], ['2:30', 'Design review'], ['4:00', 'Ship/no-ship note']],
  },
];

function currentState() {
  return Object.fromEntries(Object.entries(controls).map(([key, input]) => [key, Number(input.value)]));
}

function fidelityWord(value) {
  if (value <= 1) return 'low';
  if (value <= 3) return 'mixed';
  return 'high';
}

function render() {
  const state = currentState();
  for (const [key, value] of Object.entries(state)) outputs[key].value = value;

  prototype.dataset.appearance = state.appearance;
  prototype.dataset.spatial = state.spatial;
  prototype.dataset.interactivity = state.interactivity;

  const data = dataSets[state.data];
  appName.textContent = data.app;
  weather.textContent = data.weather;
  priorityChip.textContent = data.chip;
  priorityText.textContent = data.priority;
  metricValue.textContent = data.metric;
  metricLabel.textContent = data.metricLabel;
  queueCount.textContent = `${data.tasks.length} ${data.tasks.length === 1 ? 'item' : 'items'}`;

  taskList.innerHTML = '';
  data.tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.draggable = state.interactivity >= 4;
    li.dataset.index = index;

    const span = document.createElement('span');
    span.textContent = task;
    if (completed.has(task)) span.className = 'is-complete';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = completed.has(task) ? 'Done' : 'Check';
    button.disabled = state.functionality < 3;
    button.addEventListener('click', () => {
      if (state.functionality < 3) return;
      completed.has(task) ? completed.delete(task) : completed.add(task);
      render();
      announce('Task state updated.');
    });

    li.append(span, button);
    taskList.append(li);
  });

  timeline.innerHTML = '';
  data.timeline.forEach(([time, label]) => {
    const item = document.createElement('div');
    item.className = 'timeline__item';
    item.innerHTML = `<span class="timeline__time">${time}</span><span class="timeline__bar">${label}</span>`;
    timeline.append(item);
  });

  completeBtn.disabled = state.functionality < 2;
  completeBtn.textContent = state.functionality >= 4 ? 'Mark reviewed' : state.functionality >= 2 ? 'Simulate review' : 'Static button';

  const average = Object.values(state).reduce((sum, value) => sum + value, 0) / 5;
  status.textContent = `${fidelityWord(Math.round(average))} fidelity · filters: A${state.appearance} D${state.data} F${state.functionality} I${state.interactivity} S${state.spatial}`;
}

function announce(message) {
  status.textContent = message;
  prototype.classList.remove('pulse');
  requestAnimationFrame(() => prototype.classList.add('pulse'));
}

completeBtn.addEventListener('click', () => {
  if (Number(controls.functionality.value) < 2) return;
  announce(Number(controls.functionality.value) >= 4 ? 'Review state saved locally.' : 'Review behavior simulated.');
});

Object.values(controls).forEach((input) => input.addEventListener('input', render));

taskList.addEventListener('dragstart', (event) => {
  const li = event.target.closest('li');
  if (!li || Number(controls.interactivity.value) < 4) return;
  dragIndex = Number(li.dataset.index);
  li.classList.add('dragging');
});

taskList.addEventListener('dragend', (event) => {
  event.target.closest('li')?.classList.remove('dragging');
  dragIndex = null;
});

taskList.addEventListener('dragover', (event) => {
  if (dragIndex === null) return;
  event.preventDefault();
});

taskList.addEventListener('drop', (event) => {
  if (dragIndex === null || Number(controls.interactivity.value) < 4) return;
  event.preventDefault();
  const target = event.target.closest('li');
  if (!target) return;
  const state = currentState();
  const data = dataSets[state.data];
  const targetIndex = Number(target.dataset.index);
  const [moved] = data.tasks.splice(dragIndex, 1);
  data.tasks.splice(targetIndex, 0, moved);
  announce('Queue order changed.');
  render();
});

render();
