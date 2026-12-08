import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { profile, news, publications, lectureNotes } from './content.mjs';

const assets = {};
for (const name of ['style.css', 'waves.js', 'main.js']) {
  const source = await readFile(`dist/assets/${name}`, 'utf8');
  const revision = createHash('sha256').update(source.replaceAll('\r\n', '\n')).digest('hex').slice(0, 12);
  assets[name] = `./assets/${name}?v=${revision}`;
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function profileLink({ label, href }) {
  const pdf = label === 'CV' ? ' target="_blank" rel="noopener" aria-label="CV (PDF, opens in a new tab)"' : '';
  return `<li><a href="${escapeHtml(href)}"${pdf}>${escapeHtml(label)}</a></li>`;
}

function paper({ title, authors, venue, href }, index) {
  const byline = escapeHtml(authors).replaceAll('Ansh Desai', '<strong>Ansh Desai</strong>');
  return `<li>
          <span class="number" aria-hidden="true">[${index + 1}]</span>
          <div><a class="paper-title" href="${escapeHtml(href)}">${escapeHtml(title)}</a>
            <div class="authors">${byline}</div>
            <div class="venue">${escapeHtml(venue)}</div>
          </div>
        </li>`;
}

function notesBySchool({ school, courses }) {
  const available = courses.filter(course => course.pdf);
  if (!available.length) return '';

  const entries = available.map(({ title, code, instructor, term, pdf, underConstruction }) => `
          <li>
            <a class="note-title" href="./notes/${encodeURIComponent(pdf)}">${escapeHtml(title)}</a>${underConstruction ? ' <em class="draft">(under construction)</em>' : ''}
            <div class="course-details">${escapeHtml(code)} · Prof. ${escapeHtml(instructor)} · ${escapeHtml(term)}</div>
          </li>`);
  return `<h3>${escapeHtml(school)}</h3>
        <ul class="course-notes">${entries.join('')}
        </ul>`;
}

function layout({ title, description, active, body }) {
  const nav = [['Home', 'index.html'], ['Writings', 'writings.html']].map(([label, file]) =>
    `<a href="./${file}"${label === active ? ' aria-current="page"' : ''}>${label}</a>`
  ).join('\n            ');
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#fbfaf6">
  <title>${escapeHtml(title)}${active === 'Home' ? '' : ` — ${escapeHtml(profile.name)}`}</title>
  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${assets['style.css']}">
  <script>try { if (localStorage.getItem('ansh-theme') === 'dark') document.documentElement.dataset.theme = 'dark'; } catch {}</script>
  <script src="${assets['waves.js']}" defer></script>
  <script src="${assets['main.js']}" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <canvas id="wave-canvas" aria-hidden="true"></canvas>
  <div class="sheet">
    <div class="wave-header">
      <canvas id="wave-strip" aria-hidden="true"></canvas>
      <button type="button" id="wave-motion" hidden>Pause waves</button>
    </div>
    <div class="reading-column">
      <header>
        <div class="page-heading">
          <h1>${escapeHtml(title)}</h1>
          <nav class="page-nav" aria-label="Site navigation">${nav}</nav>
        </div>${active === 'Home' ? `
        <p>${escapeHtml(profile.email.replace('@', ' [at] ').replaceAll('.', ' [dot] '))}</p>
        <nav aria-label="Profiles and CV"><ul class="profile-links">
          ${profile.links.map(profileLink).join('\n          ')}
        </ul></nav>` : ''}
      </header>
      <main id="main">${body}
      </main>
      <footer>
        <div id="art-controls" hidden>
          <button type="button" id="regenerate">Regenerate</button>
          <button type="button" id="theme-toggle">Dark mode</button>
          <span class="sr-only" id="art-status" role="status"></span>
        </div>
        <small>© 2026 ${escapeHtml(profile.name)}</small>
      </footer>
    </div>
  </div>
</body>
</html>
`;
}

const home = `
        <div class="bio">
          ${profile.bio.map(paragraph => `<p>${paragraph}</p>`).join('\n          ')}
        </div>
        <section aria-labelledby="news">
          <h2 id="news">News</h2>
          <ul class="news">
            ${news.map(item => `<li><span class="date">${escapeHtml(item.date)}</span><span>${item.text}</span></li>`).join('\n            ')}
          </ul>
        </section>
        <section aria-labelledby="publications">
          <h2 id="publications">Publications / Preprints</h2>
          <ol class="papers" role="list">
            ${publications.map(paper).join('\n            ')}
          </ol>
        </section>`;

const writings = `
        <section aria-labelledby="lecture-notes">
          <h2 id="lecture-notes">Lecture Notes</h2>
          <p>I’ve written up lecture notes in LaTeX for several of my classes. If you spot a mistake, please <a href="mailto:${escapeHtml(profile.email)}">let me know</a>.</p>
          ${lectureNotes.map(notesBySchool).join('')}
          <p><em>More coming soon</em></p>
        </section>
        <section aria-labelledby="blog">
          <h2 id="blog">Blog</h2>
          <p><em>Coming soon</em></p>
        </section>`;

await mkdir('dist', { recursive: true });
for (const { courses } of lectureNotes) {
  for (const { pdf } of courses) {
    if (pdf) await access(`dist/notes/${pdf}`);
  }
}
await writeFile('dist/index.html', layout({
  title: profile.name, active: 'Home', body: home,
  description: 'Ansh Desai studies applied mathematics at the University of Chicago. Biography, research papers, and CV.',
}));
await writeFile('dist/writings.html', layout({
  title: 'Writings', active: 'Writings', body: writings,
  description: 'Mathematics lecture notes and writings by Ansh Desai.',
}));
console.log('Generated the homepage and Writings.');
