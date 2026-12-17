export const base = new URL('.', import.meta.url).pathname;
const pages = ['', 'about', 'projects', 'resume', 'contact'];
const labels = ['Home', 'About', 'Projects', 'Résumé', 'Contact'];
const path = location.pathname.slice(base.length).split('/')[0];
document.body.insertAdjacentHTML('afterbegin', `
  <header class="site-header">
    <a class="brand" href="${base}"><img src="${base}images/ct.svg" width="40" height="40" alt="">Colin Tran</a>
    <button id="menu" aria-controls="navigation" aria-expanded="false">Menu</button>
    <nav id="navigation">${pages.map((page,i) =>
      `<a href="${base}${page ? page+'/' : ''}" ${path===page?'aria-current="page"':''}>${labels[i]}</a>`).join('')}
    </nav>
    <select aria-label="Color theme" id="theme">
      <option value="light dark">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </header>`);
document.body.insertAdjacentHTML('beforeend', `
  <footer><strong>© ${new Date().getFullYear()} Colin Tran</strong>
    <a href="https://www.linkedin.com/in/colin-tran-7b7227309/">LinkedIn</a>
    <a href="https://github.com/Colin-Tran">GitHub</a>
    <a href="https://www.instagram.com/colin__tran/">Instagram</a>
    <a href="mailto:colintran04@gmail.com">Email</a>
    <a href="${base}meta/">Meta</a>
  </footer>`);

const theme = document.querySelector('#theme');
theme.value = localStorage.colorScheme || 'light dark';
document.documentElement.style.colorScheme = theme.value;
theme.onchange = () => {
  localStorage.colorScheme = theme.value;
  document.documentElement.style.colorScheme = theme.value;
};
const menu = document.querySelector('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.click();
    menu.focus();
  }
});

export async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(response.statusText);
  return response.json();
}

export const tags = p => '<div class="tags">' + p.tags.map(t => '<span>'+t+'</span>').join('')+'</div>';
export function externalLinks(p) {
  return (p.live || p.link ? `<a href="${p.live || p.link}">Live project ↗</a>` : '') +
    (p.github ? `<a href="${p.github}">GitHub ↗</a>` : '');
}

export function renderProjects(projects, container, heading = 'h2') {
  container.innerHTML = projects.map(p => {
    const url = base+'projects/detail.html?id='+p.id;
    return `<article>
      ${p.image ? `<a href="${url}" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${base+p.image}" alt=""></a>` : ''}
      <div class="card-body">
        <small>${p.category} · ${p.year}</small>
        <${heading}><a href="${url}">${p.title}</a></${heading}>
        <p>${p.description}</p>
        ${tags(p)}
        <div class="links"><a href="${url}">${p.method?'Case study':'Details'} →</a>${externalLinks(p)}</div>
      </div>
    </article>`;
  }).join('') || '<p>No matching projects. Try a different category or year.</p>';
}
