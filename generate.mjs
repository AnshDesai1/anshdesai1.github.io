import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { profile, news, publications, teaching, lectureNotes, resources } from './content.mjs';

// Count site inputs only, so documentation edits and rebuilds keep the same date.
const siteFiles = ['content.mjs', 'generate.mjs', 'dist/assets', 'dist/notes'];
function git(...args) {
  return spawnSync('git', [...args, '--', ...siteFiles], { encoding: 'utf8' }).stdout?.trim();
}
const committed = git('log', '-1', '--format=%cI');
// Uncommitted previews and source archives have no commit for the new build.
const updated = committed && !git('status', '--porcelain') ? new Date(committed) : new Date();
const timeZone = 'America/Chicago';
const isoDate = updated.toLocaleDateString('en-CA', { timeZone, dateStyle: 'short' });
const dateLabel = updated.toLocaleDateString('en-US', { timeZone, dateStyle: 'long' });

const assets = {};
for (const name of ['style.css', 'main.js', 'prism.js']) {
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

function paper({ title, authors, venue, paperUrl, arxiv }, index) {
  const name = escapeHtml(title);
  const byline = escapeHtml(authors).replaceAll('Ansh Desai', '<strong>Ansh Desai</strong>');
  const links = [];
  if (paperUrl) {
    links.push(`<a href="${escapeHtml(paperUrl)}" aria-label="paper — ${name}">paper</a>`);
  }
  if (arxiv) {
    links.push(`<a href="https://arxiv.org/abs/${escapeHtml(arxiv)}" aria-label="arxiv — ${name}">arxiv</a>`);
  }
  return `<li>
          <span class="number" aria-hidden="true">[${index + 1}]</span>
          <div>
            <div class="paper-title">${name}</div>
            <div class="authors">${byline}</div>
            <div class="venue">${escapeHtml(venue || `arXiv:${arxiv}`)}</div>
            <div class="paper-links">${links.join(' / ')}</div>
          </div>
        </li>`;
}

function courseFiles({ pdf, finalPaper, finalPresentation }) {
  return [
    { label: 'Notes', file: pdf },
    { label: 'Final Paper', file: finalPaper },
    { label: 'Final Presentation', file: finalPresentation },
  ].filter(({ file }) => file);
}

function courseLinks(course) {
  return courseFiles(course).map(({ label, file }) =>
    ` <span class="notes-link">· <a href="./notes/${encodeURIComponent(file)}" aria-label="${label} for ${escapeHtml(course.title)} (PDF)">${label}</a></span>`
  ).join('');
}

function notesBySchool({ school, courses }) {
  const visible = courses.filter(course => course.showWithoutPdf || courseFiles(course).length);
  if (!visible.length) return '';

  const entries = visible.map(course => `
          <li>
            <span class="note-title">${escapeHtml(course.title)}</span>${course.underConstruction ? ' <em class="draft">(under construction)</em>' : ''}
            <div class="course-details">${escapeHtml(course.code)} · Prof. ${escapeHtml(course.instructor)} · ${escapeHtml(course.term)}${courseLinks(course)}</div>
          </li>`);
  return `<h3>${escapeHtml(school)}</h3>
        <ul class="course-notes">${entries.join('')}
        </ul>`;
}

function layout({ title, description, active, body }) {
  const nav = [
    ['Home', 'index.html'],
    ['Writings', 'writings.html'],
    ['Resources', 'resources.html'],
  ].map(([label, file]) =>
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
  <script src="${assets['main.js']}" defer></script>
  <script src="${assets['prism.js']}" defer></script>
</head>
<body>
  <canvas id="prism" aria-hidden="true"></canvas>
  <a class="skip" href="#main">Skip to content</a>
  <div class="sheet">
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
        <button type="button" id="theme-toggle" hidden>Dark mode</button>
        <span class="sr-only" id="theme-status" role="status"></span>
        <small class="updated">Last updated <time datetime="${isoDate}">${dateLabel}</time></small>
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
        </section>
        <section aria-labelledby="teaching">
          <h2 id="teaching">Teaching</h2>
          <ul class="teaching" role="list">
            ${teaching.map(({ course, role, dates }) => `<li>
              <span><strong>${escapeHtml(course)}</strong> <span class="teaching-role">· ${escapeHtml(role)}</span></span>
              <span class="teaching-dates">${escapeHtml(dates)}</span>
            </li>`).join('\n            ')}
          </ul>
        </section>`;

const writings = `
        <section aria-labelledby="lecture-notes">
          <h2 id="lecture-notes">Lecture Notes</h2>
          <p>Thanks to LLMs, I’ve been able to transcribe many of handwritten lecture notes in LaTeX. This is of course an imperfect process, so if you spot a mistake or issue, please let me know. Thanks to Arun Debray for the template.</p>
          ${lectureNotes.map(notesBySchool).filter(Boolean).join('\n          ')}
          <p><em>More coming soon</em></p>
        </section>
        <section aria-labelledby="blog">
          <h2 id="blog">Blog</h2>
          <p><em>Coming soon</em></p>
        </section>`;

const resourcesPage = `
        <div class="resources">
          <p>${escapeHtml(resources.intro)}</p>
          <ul>
            ${resources.links.map(({ label, href, caption }) =>
              `<li>
              <a href="${escapeHtml(href)}">${escapeHtml(label)}</a>${caption ? `<p>${escapeHtml(caption)}</p>` : ''}
            </li>`
            ).join('\n            ')}
          </ul>
        </div>`;

await mkdir('dist', { recursive: true });
for (const { courses } of lectureNotes) {
  for (const { file } of courses.flatMap(courseFiles)) {
    await access(`dist/notes/${file}`);
  }
}
await writeFile('dist/index.html', layout({
  title: profile.name, active: 'Home', body: home,
  description: profile.name,
}));
await writeFile('dist/writings.html', layout({
  title: 'Writings', active: 'Writings', body: writings,
  description: 'Mathematics lecture notes and writings by Ansh Desai.',
}));
await writeFile('dist/resources.html', layout({
  title: 'Resources', active: 'Resources', body: resourcesPage,
  description: 'Resources for math REUs, LaTeX, and graduate school applications collected by Ansh Desai.',
}));
console.log('Generated Home, Writings, and Resources.');
