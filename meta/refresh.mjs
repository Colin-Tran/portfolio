import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// Only include website source, so refreshing the snapshot never counts itself.
const log = execFileSync('git', [
  'log', '--first-parent', '--reverse', '--no-renames', '--numstat',
  '--format=@@%H%x09%aI%x09%s', '--', '*.js', '*.html', '*.css', 'lib/projects.json'
], { encoding: 'utf8' });

const history = [];
for (const row of log.split('\n')) {
  if (!row) continue;
  if (row.startsWith('@@')) {
    const [hash, date, ...subject] = row.slice(2).split('\t');
    history.push({ hash, date, title: subject.join(' '), files: [] });
  } else {
    const [added, removed, name] = row.split('\t');
    history.at(-1).files.push({ name, added: Number(added), removed: Number(removed) });
  }
}

writeFileSync(new URL('./history.json', import.meta.url),
  '[\n' + history.map(entry => JSON.stringify(entry)).join(',\n') + '\n]\n');
console.log(history.length, 'source commits through', history.at(-1).date);
