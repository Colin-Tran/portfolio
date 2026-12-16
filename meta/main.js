const byId = id => document.getElementById(id);
const chart = byId('chart');
const slider = byId('commit-slider');
const format = value => value.toLocaleString('en-US');

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// Keep the original local time recorded by Git, regardless of visitor timezone.
function timestamp(commit) {
  return commit.date.slice(0, 16).replace('T', ' ');
}

function render(commits) {
  byId('snapshot').textContent = 'Latest source change · ' + timestamp(commits.at(-1)) +
    ' · Includes HTML, CSS, JavaScript and project data. Times are local to the author.';
  slider.max = commits.length;
  slider.value = commits.length;
  const dots = commits.map((commit, i) => {
    const dot = element('button', '');
    const [hour, minute] = commit.date.slice(11, 16).split(':').map(Number);
    const edits = commit.files.reduce((sum, file) => sum + file.added + file.removed, 0);
    dot.title = timestamp(commit) + ' · ' + commit.title + ' · ' + edits + ' lines changed';
    dot.setAttribute('aria-label', dot.title);
    dot.style.left = (i + 0.5) / commits.length * 100 + '%';
    dot.style.bottom = (hour + minute / 60) / 24 * 100 + '%';
    dot.style.width = Math.min(30, 8 + Math.sqrt(edits)) + 'px';
    dot.onclick = () => update([i, i]);
    chart.append(dot);
    return dot;
  });

  function update(range) {
    const visible = commits.slice(0, Number(slider.value));
    const selected = range ? visible.slice(range[0], range[1] + 1) : visible;
    byId('until').textContent = timestamp(visible.at(-1));
    dots.forEach((dot, i) => {
      dot.hidden = i >= visible.length;
      dot.classList.toggle('dim', !!range && (i < range[0] || i > range[1]));
    });

    const files = new Map();
    for (const {name, added, removed} of visible.flatMap(c => c.files)) {
      files.set(name, (files.get(name) || 0) + added - removed);
    }
    const sizes = [...files].filter(([, size]) => size > 0).sort((a, b) => b[1] - a[1]);
    const stats = {
      'Source commits': visible.length,
      'Lines': sizes.reduce((total, [, size]) => total + size, 0),
      'Files': sizes.length,
      'Active days': new Set(visible.map(c => c.date.slice(0, 10))).size
    };
    byId('stats').replaceChildren(...Object.entries(stats).map(([label, value]) => {
      const group = document.createElement('div');
      group.append(element('dt', label), element('dd', format(value)));
      return group;
    }));
    byId('files').replaceChildren(...sizes.map(([name, size]) => {
      const row = element('div', name + ' · ' + format(size));
      const bar = document.createElement('meter');
      bar.max = sizes[0][1];
      bar.value = size;
      bar.setAttribute('aria-label', name);
      row.append(bar);
      return row;
    }));

    const languages = new Map();
    let added = 0, removed = 0;
    for (const file of selected.flatMap(c => c.files)) {
      const type = file.name.split('.').pop().toUpperCase();
      languages.set(type, (languages.get(type) || 0) + file.added + file.removed);
      added += file.added;
      removed += file.removed;
    }
    byId('selection').textContent = selected.length + (selected.length === 1 ? ' commit' : ' commits') +
      ' · ' + format(added) + ' lines added · ' + format(removed) + ' removed';
    byId('languages').textContent = 'Lines changed · ' +
      [...languages].map(([type, count]) => type + ' ' + format(count)).join(' · ');
    const changes = byId('changes');
    changes.replaceChildren(...selected.slice().reverse().map(commit => {
      const item = document.createElement('li');
      const link = element('a', commit.title);
      link.href = 'https://github.com/Colin-Tran/portfolio/commit/' + commit.hash;
      item.append(element('small', timestamp(commit)), link);
      return item;
    }));
    changes.scrollTop = 0;
  }

  let start;
  function indexAt(event) {
    const bounds = chart.getBoundingClientRect();
    const index = Math.floor((event.clientX - bounds.left) / bounds.width * commits.length);
    return Math.max(0, Math.min(slider.value - 1, index));
  }
  chart.onpointerdown = event => {
    start = indexAt(event);
    chart.setPointerCapture(event.pointerId);
  };
  chart.onpointercancel = () => { start = undefined; };
  chart.onpointerup = event => {
    if (start === undefined) return;
    const end = indexAt(event);
    const hit = dots.indexOf(document.elementFromPoint(event.clientX, event.clientY));
    if (start === end && hit >= 0) update([hit, hit]);
    else update([Math.min(start, end), Math.max(start, end)]);
    start = undefined;
  };
  slider.oninput = () => update();
  byId('reset').onclick = () => {
    slider.value = slider.max;
    update();
  };
  update();
  byId('dashboard').hidden = false;
}

try {
  const response = await fetch('./history.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(response.statusText);
  render(await response.json());
} catch (error) {
  console.error(error);
  byId('snapshot').textContent = 'Could not load Git history. Please reload the page.';
}
