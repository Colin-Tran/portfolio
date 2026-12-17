import {fetchJSON,tags,externalLinks} from '../global.js';
const id = new URLSearchParams(location.search).get('id');
const p = (await fetchJSON('../lib/projects.json')).find(item => item.id === id);
const article = document.querySelector('article');
if (!p) {
  article.textContent = 'Project not found. Browse the full collection above.';
} else {
  document.title = p.title+' · Colin Tran';
  article.innerHTML = `
    <small>${p.category} · ${p.year}</small>
    <h1>${p.title}</h1>
    ${tags(p)}
    <p class="lead">${p.notes || p.description}</p>
    <div class="links">${externalLinks(p)}</div>
    ${p.image ? `<img src="../${p.image}" alt="${p.title} project preview">` : ''}
    ${p.method ? `<h2>Approach</h2><p>${p.method}</p><h2>What I learned</h2><p>${p.result}</p>` : ''}
  `;
  if (['mix-scout','drone','halfcheetah'].includes(id)) {
    const {demo} = await import('./demo.js');
    await demo(id,article);
  }
}
