import { fetchJSON } from '../global.js';

export async function demo(id, article) {
  const panel = document.createElement('section');
  panel.className = 'demo';
  article.append(panel);
  const mix = id === 'mix-scout';
  const run = id === 'halfcheetah';
  const trace = run ? await fetchJSON('../lib/rollout.json') : [];
  const title = mix ? 'Rank the next track' : run ? 'Inspect the test run' : 'Try a crosswind';
  const intro = mix ? 'Illustrative ranking with three sample tracks. Shift the balance from sound similarity to tempo fit for a 124 BPM track.' :
    run ? 'Recorded policy output · HalfCheetah-v5 · Seed 42. Scrub the chart to inspect displacement and velocity.' :
    'Illustrative simulation of lateral drift with proportional feedback. The dashed centerline is the intended path. This simplified model does not reproduce the capstone trials.';
  panel.innerHTML = `<h2>${title}</h2><p>${intro}</p>
    <label>${mix?'Tempo weight':run?'Time in run':'Crosswind acceleration'}
    <input type="range" min="${run?1:0}" max="${run?200:100}" value="${run?200:40}"></label>
    <output></output><div class="plot-area"></div>`;
  const slider = panel.querySelector('input');
  const plot = panel.querySelector('.plot-area');
  const output = panel.querySelector('output');
  function draw() {
    const n = Number(slider.value);
    if (mix) {
      const tracks = [['Harbor',124,0.48],['Solstice',120,0.8],['Midnight',115,0.98]];
      const ranked = tracks.map(([name,bpm,sound]) => ({
        name,bpm,sound,score:(1-Math.abs(124-bpm)/12)*n + sound*(100-n)
      })).sort((a,b) => b.score-a.score);
      output.textContent = n+'% tempo · '+(100-n)+'% sound';
      plot.innerHTML = ranked.map(t => `<p>${t.name} · ${t.bpm} BPM · ${Math.round(t.sound*100)}% sound match <meter aria-label="Weighted score for ${t.name}" max="100" value="${t.score}"></meter></p>`).join('');
      return;
    }
    let points;
    if (run) {
      const [distance, speed] = trace[n-1];
      output.textContent = (n/20).toFixed(2)+' s · '+distance+' m · '+speed+' m/s';
      const values = [0,...trace.map(row => row[0])];
      const low = Math.min(...values);
      const span = Math.max(...values)-low;
      points = values.slice(0,n+1).map((value,i) => [i*3,180-160*(value-low)/span]);
    } else {
      let y = 0, v = 0;
      points = [[0,100]];
      for (let i=1;i<=120;i++) {
        v += (n/50 - 1.4*y - 0.9*v)*0.05;
        y += v*0.05;
        points.push([i*5,100-y*45]);
      }
      output.textContent = (n/50).toFixed(2)+' m/s² · Drift after 6 s: '+y.toFixed(2)+' m';
    }
    const [x,y] = points.at(-1);
    plot.innerHTML = `<svg viewBox="-8 -8 616 216" role="img" aria-label="${run?'Forward displacement':'Lateral drift'} over time">
      <path d="M0 ${run?180:100}h600" stroke="currentColor" stroke-dasharray="5 6"/>
      <polyline points="${points.join(' ')}" fill="none" stroke="var(--color-accent)" stroke-width="4"/>
      <circle cx="${x}" cy="${y}" r="7" fill="currentColor"/>
    </svg><div class="heading"><span>0 s</span><span>${run?10:6} s</span></div>`;
  }
  slider.oninput = draw;
  draw();
}
