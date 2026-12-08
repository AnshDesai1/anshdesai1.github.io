import { mkdir, writeFile } from 'node:fs/promises';
import { profile, news, publications } from './content.mjs';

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

const page = `<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Ansh Desai studies applied mathematics at the University of Chicago. Biography, research papers, and CV.">
  <meta name="theme-color" content="#fbfaf6">
  <title>${escapeHtml(profile.name)}</title>
  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./assets/style.css">
  <script>try { if (localStorage.getItem('ansh-theme') === 'dark') document.documentElement.dataset.theme = 'dark'; } catch {}</script>
  <script src="./assets/waves.js" defer></script>
  <script src="./assets/main.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <canvas id="wave-canvas" aria-hidden="true"></canvas>
  <div class="sheet">
    <canvas id="wave-strip" aria-hidden="true"></canvas>
    <div class="reading-column">
      <header>
        <h1>${escapeHtml(profile.name)}</h1>
        <nav aria-label="Contact and profiles"><ul class="profile-links">
          ${profile.links.map(profileLink).join('\n          ')}
        </ul></nav>
      </header>
      <main id="main">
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
      </main>
      <footer id="art-controls" hidden>
        <button type="button" id="regenerate">Regenerate</button>
        <button type="button" id="theme-toggle">Switch theme</button>
        <span class="sr-only" id="art-status" role="status"></span>
      </footer>
    </div>
  </div>
</body>
</html>
`;

await mkdir('dist', { recursive: true });
await writeFile('dist/index.html', page);
console.log('Generated dist/index.html.');
