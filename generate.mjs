import { mkdir, writeFile } from 'node:fs/promises';
import { profile as p, bio, publications, ongoing, news, honors, experience } from './content.mjs';

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const external = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const icons = {
 scholar: '<path d="m2 9 10-6 10 6-10 6L2 9Z"/><path d="M6 12v5c4 3 8 3 12 0v-5M22 9v8"/>',
 github: '<path d="M9 19c-4.3 1.3-4.3-2-6-2.5m12 5v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.9a5.3 5.3 0 0 0-1.5-3.7 5 5 0 0 0-.1-3.7s-1.2-.4-3.9 1.4a13.4 13.4 0 0 0-7 0C5.1.2 3.9.6 3.9.6a5 5 0 0 0-.1 3.7A5.3 5.3 0 0 0 2.3 8c0 5.4 3.2 6.6 6.2 6.9a3.4 3.4 0 0 0-.9 2.7v3.9" transform="translate(1 1) scale(.9)"/>',
 linkedin: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M7 10v7M7 7v.1M11 17v-7h3v1c2-2 4-1 4 2v4M14 11v6"/>',
 email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 5 9 8 9-8"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const sections = (title, linkLabel, link, body, id='') => `<section class="section" ${id ? `id="${id}"` : ''}><div class="section-heading"><h2>${title}</h2>${link ? `<a class="section-link" href="${link}">${linkLabel}</a>` : ''}</div>${body}</section>`;
const paras = paragraphs => paragraphs.map(x=>`<p>${esc(x)}</p>`).join('');
const authors = text => esc(text).replaceAll('A. Desai', '<strong>A. Desai</strong>');
const paper = (pub, full = false) => `<article class="publication"><h3>${pub.url ? external(pub.url, esc(pub.title)) : esc(pub.title)}</h3><p class="authors">${authors(pub.authors)}</p><p class="venue">${esc(pub.venue)} <span class="pub-year">${esc(pub.detail)}</span></p>${full && pub.links.length ? `<div class="paper-links">${pub.links.map(([label,url])=>external(url,esc(label))).join('')}</div>` : ''}</article>`;
const newsItem = item => {
  let text = esc(item.text);
  if (item.url) text = text.replace(esc(item.linkText), external(item.url, esc(item.linkText)));
  return `<li class="dated-row"><span class="date">${esc(item.date)}</span><div>${text}</div></li>`;
};
const honorList = count => `<ul class="dated-list honors">${honors.slice(0,count).map(([date,text])=>`<li class="dated-row"><span class="date">${date}</span><div>${esc(text)}</div></li>`).join('')}</ul>`;
const years = entries => [...new Set(entries.map(x=>x.year))].sort((a,b)=>b-a);
const home = () => sections('About', 'Full bio', 'about/', paras(bio))
  + sections('News', 'All news', 'news/', `<ul class="dated-list">${news.slice(0,5).map(newsItem).join('')}</ul>`)
  + sections('Selected publications', 'All publications', 'publications/', publications.filter(x=>x.selected!==false).slice(0,5).map(x=>paper(x)).join(''))
  + sections('Honors', 'All honors', 'about/#honors', honorList(3));
const about = () => `<h2 class="page-title">About</h2>${paras(bio)}<p>I’m pursuing a B.S. in Applied Mathematics, with graduation expected in June 2027. Before UChicago, I studied at the University of Delaware from 2023 to 2025.</p>`
  + sections('Research experience', '', '', `<div class="experience-list">${experience.map(([date,place,role,description])=>`<article class="experience"><span class="date">${date}</span><h3>${place}</h3><p class="role">${role}</p><p>${description}</p></article>`).join('')}</div>`)
  + sections('Teaching & leadership', '', '', '<div class="experience"><h3>University of Chicago</h3><p>Teaching Assistant (Super Reader), Analysis in ℝⁿ I, Fall 2026. Previously a reader for Honors Analysis in ℝⁿ II and Analysis in ℝⁿ II.</p><p>Directed Reading Program mentor, Winter 2026: led a weekly group of 19 students studying partial differential equations and functional analysis.</p></div><div class="experience"><h3>University of Delaware</h3><p>SciML Chair, Spring 2025: organized a weekly seminar on the mathematical foundations and computational methods of scientific machine learning.</p></div>')
  + sections('Projects', '', '', `<article class="experience"><h3>${external('https://github.com/macsencasaus/radiation-pde-project-2025', 'Radiation transport')}</h3><p>A numerical solver for the radiation transport equation using diffusion synthetic acceleration. Advised by Professor Jean-Luc Guermond.</p></article><article class="experience"><h3>${external('https://github.com/AnshDesai1/pc19', 'pc19')}</h3><p>An adaptive-mesh ODE solver using an Adams–Bashforth–Moulton predictor–corrector scheme. Advised by Professor Mark Gockenbach.</p></article>`)
  + sections('Honors & scholarships', '', '', honorList(), 'honors');
const newsPage = () => `<h2 class="page-title">News</h2>${years(news).map(year=>sections(String(year),'','',`<ul class="dated-list">${news.filter(x=>x.year===year).map(newsItem).join('')}</ul>`)).join('')}`;
const pubsPage = () => `<h2 class="page-title">Publications</h2><p class="page-intro">Papers and preprints on wave scattering, numerical analysis, and scientific machine learning. ${external(p.scholar,'Google Scholar')} has my citation record.</p>${years(publications).map(year=>sections(String(year),'','',publications.filter(x=>x.year===year).map(x=>paper(x,true)).join(''))).join('')}${sections('Ongoing work','','',ongoing.map(x=>paper(x,true)).join(''))}`;

function page(key, content) {
 const root = key === 'home' ? './' : '../';
 const paths = {home:root,about:root+'about/',news:root+'news/',publications:root+'publications/'};
 const roleLabel = esc(p.role).replaceAll(' / ', ' <span class="slash">/</span> ');
 const emailLabel = esc(p.email).replaceAll('@', ' [at] ').replaceAll('.', ' [dot] ');
 return `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${key==='home' ? p.name : key[0].toUpperCase()+key.slice(1)+' — '+p.name}</title><meta name="description" content="Ansh Desai is an Applied Mathematics undergraduate at the University of Chicago, working on PDEs, wave scattering, inverse problems, and scientific machine learning."><meta name="theme-color" content="#f4f1e9"><link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml"><script>try{document.documentElement.dataset.theme=localStorage.getItem('ansh-theme')||'light'}catch(e){}</script><link rel="stylesheet" href="${root}assets/style.css"><script src="${root}assets/waves.js" defer></script><script src="${root}assets/main.js" defer></script></head>
<body><canvas id="wave-canvas" aria-hidden="true"></canvas><a class="skip-link" href="#content">Skip to content</a><div class="site-shell"><header class="site-header"><nav aria-label="Main navigation">${Object.entries(paths).map(([name,url])=>`<a href="${url}" ${name===key?'aria-current="page"':''}>${name[0].toUpperCase()+name.slice(1)}</a>`).join('')}</nav></header><div class="layout"><aside class="identity" aria-label="Profile"><div class="portrait-placeholder" aria-hidden="true"></div><h1><a href="${paths.home}">${p.name}</a></h1><p class="identity-role">${roleLabel}<br><a href="${esc(p.affiliationUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.affiliation)}</a></p><a class="email-text" href="mailto:${esc(p.email)}">${emailLabel}</a><div class="social-links">${external(p.scholar,icon('scholar')+'<span class="sr-only">Google Scholar</span>','icon-link')}${external(p.github,icon('github')+'<span class="sr-only">GitHub</span>','icon-link')}${external(p.linkedin,icon('linkedin')+'<span class="sr-only">LinkedIn</span>','icon-link')}<a class="icon-link" href="mailto:${p.email}">${icon('email')}<span class="sr-only">Email</span></a><span class="social-divider" aria-hidden="true"></span>${external(root+p.cv,'CV<span class="sr-only"> (PDF, opens in a new tab)</span>','cv-link')}</div></aside><main id="content">${content}</main></div><footer class="site-footer"><span>© 2026 ${p.name}</span><div class="art-controls"><span class="art-caption">Wave scattering</span><span class="separator" aria-hidden="true">·</span><button type="button" id="regenerate">Regenerate</button><span class="separator" aria-hidden="true">·</span><button type="button" id="theme-toggle" aria-label="Switch to dark theme">Switch theme</button></div><span class="sr-only" id="art-status" role="status"></span></footer></div></body></html>`;
}

for (const [key, render] of Object.entries({home,about,news:newsPage,publications:pubsPage})) {
 const dir = key==='home' ? 'dist' : `dist/${key}`;
 await mkdir(dir,{recursive:true}); await writeFile(`${dir}/index.html`,page(key,render()));
}
await writeFile('dist/.nojekyll','');
console.log('Generated Home, About, News, and Publications.');
