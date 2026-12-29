# Ansh Desai’s academic homepage

Visit my [academic homepage](https://anshdesai1.github.io/), [Writings](https://anshdesai1.github.io/writings.html), and [Resources](https://anshdesai1.github.io/resources.html). GitHub Actions builds the site from `main` and publishes the contents of `dist/` to GitHub Pages.

## Add a publication

Open [content.mjs](content.mjs) and add an entry to the `publications` array. Put it where you want it to appear on the page. List numbers follow the order of the entries.

```js
{
  title: 'Title of the paper',
  authors: 'Ansh Desai and Collaborator Name',
  arxiv: 'YOUR-ARXIV-ID',
  venue: 'Journal name, volume (year), pages',
  paperUrl: 'https://doi.org/YOUR-DOI',
},
```

For a preprint, enter just the title, authors, and your paper’s arXiv identifier in `arxiv`. The site displays the identifier and a single **arxiv** link to the abstract. The **paper** link appears only when you supply a `paperUrl`.

For a published paper, add the journal citation in `venue` and the publisher’s URL in `paperUrl`. Keep `arxiv` for the abstract link, or omit it if there is no arXiv version. Then rebuild and save the changes using the commands below.

## Add lecture notes to Writings

1. Copy the PDF into `dist/notes/` with a descriptive filename, such as `numerical-analysis.pdf`.
2. Find the matching `school` in the `lectureNotes` array in [content.mjs](content.mjs). If the course is already listed, update its `pdf` value. Otherwise add an entry to the school’s `courses` array, using the format below.
3. Run `node generate.mjs`, open `dist/writings.html`, and follow the **Notes** link next to the course term to check the PDF.

```js
{
  title: 'Numerical Analysis',
  code: 'Course code',
  instructor: 'Instructor name',
  term: 'Winter 2027',
  pdf: 'numerical-analysis.pdf',
},
```

The `pdf` field takes just the filename. To share a draft, give it a PDF and set `underConstruction: true`. Courses with no files stay hidden unless you set `showWithoutPdf: true`.

To add a final project, copy the PDF into `dist/notes/` and add `finalPaper: 'report.pdf'` or `finalPresentation: 'slides.pdf'` to the course, using your filename. Rebuild the site to show **· Final Paper** or **· Final Presentation** after **Notes**.

## Add a resource

Add an entry to `resources.links` in [content.mjs](content.mjs). Each optional `caption` appears below its link. The order of the entries determines the order on the page. Edit `resources.intro` to change the opening paragraph.

```js
{
  label: 'Resource title',
  href: 'https://example.org/',
  caption: 'A short description of what readers will find here.',
},
```

## Make other changes

| To change | Edit |
| --- | --- |
| Name, email, profile links, or their order | Edit `profile.name`, `profile.email`, or `profile.links` in [content.mjs](content.mjs). Enter the email address normally. The homepage formats it with [at] and [dot]. |
| Biography | `profile.bio` in [content.mjs](content.mjs). Each string is one paragraph. Use `<a href="…">linked text</a>` for advisors and programs. |
| News | `news` in [content.mjs](content.mjs). Each entry has a `date` and a `text` string. The text can include links, and entries appear in the order listed. |
| Teaching | Edit `teaching` in [content.mjs](content.mjs). List each course or reading group with its `course`, `role`, and `dates` in the order you want on Home. |
| CV | Replace [dist/assets/cv_anshdesai.pdf](dist/assets/cv_anshdesai.pdf) with the new PDF, keeping the same filename. The CV link opens it in a new tab. |
| Page structure | [generate.mjs](generate.mjs) |
| Last updated | All pages use the latest commit date for `content.mjs`, `generate.mjs`, `dist/assets/`, or `dist/notes/` in Chicago time. Local previews with uncommitted changes or without Git history use the build date. |
| Typography, spacing, or theme colors | [dist/assets/style.css](dist/assets/style.css) |
| Dark and light mode switch | [dist/assets/main.js](dist/assets/main.js) |
| Prism background | [dist/assets/prism.js](dist/assets/prism.js) sets the palettes, beam angles and animation speed. It draws a still frame when the viewer prefers reduced motion. |

## Rebuild and preview locally

From the repository root, run the generator with Node.js. It uses Node’s built-in libraries and writes `dist/index.html`, `dist/writings.html`, and `dist/resources.html`.

```sh
node generate.mjs
```

Open any generated HTML file in your browser. To preview over local HTTP, run the command below, then visit the [homepage](http://127.0.0.1:8000/), [Writings](http://127.0.0.1:8000/writings.html), or [Resources](http://127.0.0.1:8000/resources.html). Press Ctrl+C when finished.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Save to GitHub

After previewing, commit the editable files, any new PDFs, and the generated pages together. Run these commands on the `main` branch, changing the commit message to describe your edit.

```sh
git add content.mjs generate.mjs dist
git commit -m "Update academic homepage"
git push origin main
```

Edits committed to `main` in GitHub’s web editor also trigger a build and deployment. Check progress in [Actions](https://github.com/AnshDesai1/anshdesai1.github.io/actions/workflows/pages.yml). To bring those edits into your local copy, run `git pull --ff-only` and then `node generate.mjs`.
