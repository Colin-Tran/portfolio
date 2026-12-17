import { fetchJSON, renderProjects } from '../global.js';

const projects = await fetchJSON('../lib/projects.json') ?? [];
const search = document.querySelector('input[type=search]');
const filters = document.querySelector('.filters');
const status = document.querySelector('[role=status]');
const category = document.querySelector('#category');
for (const name of new Set(projects.map(p => p.category))) category.add(new Option(name, name));
category.onchange = update;
let year = 'All';

for (const value of ['All', ...new Set(projects.map(p => p.year))]) {
  const button = document.createElement('button');
  const count = projects.filter(p => value === 'All' || p.year === value).length;
  button.textContent = value + ' (' + count + ')';
  button.setAttribute('aria-pressed', value === year);
  button.onclick = () => {
    year = value;
    filters.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', false);
    button.setAttribute('aria-pressed', true);
    update();
  };
  filters.append(button);
}

function update() {
  const query = search.value.trim().toLowerCase();
  const results = projects.filter(p =>
    (year === 'All' || year === p.year) &&
    (!category.value || p.category === category.value) &&
    [p.title, p.description, p.category, ...p.tags, p.year].join(' ').toLowerCase().includes(query)
  );
  status.textContent = results.length + (results.length === 1 ? ' project' : ' projects');
  renderProjects(results, document.querySelector('.projects'));
}

search.oninput = update;
update();
