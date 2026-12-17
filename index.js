import {fetchJSON,renderProjects} from './global.js';
const projects = await fetchJSON('lib/projects.json');
const featured = ['drone','mix-scout','walkability','socal'];
renderProjects(featured.map(id => projects.find(p => p.id === id)), document.querySelector('.projects'), 'h3');

const days = Object.entries(await fetchJSON('lib/contributions.json'));
const heatmap = document.querySelector('#calendar');
const detail = document.querySelector('#day');
const total = days.reduce((sum,[,n]) => sum+n,0);
const summary = total+' contributions · '+days[0][0]+' to '+days.at(-1)[0];
detail.textContent = summary;
for (const [date,count] of days) {
  const cell = document.createElement('span');
  cell.title = date+' · '+count+' contributions';
  cell.dataset.level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : 3;
  cell.onpointerenter = () => detail.textContent = cell.title;
  heatmap.append(cell);
}
heatmap.onpointerleave = () => detail.textContent = summary;
const picker = document.querySelector('#pick-day');
picker.min = days[0][0];
picker.max = days.at(-1)[0];
picker.onchange = () => {
  const match = days.find(([date]) => date === picker.value);
  detail.textContent = match ? match[0]+' · '+match[1]+' contributions' : summary;
};
