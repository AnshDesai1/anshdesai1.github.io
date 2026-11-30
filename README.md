# Ansh Desai's academic website

A private, dependency-free academic website project. GitHub Pages is unpublished
and automatic deployment is disabled. Commits save files without publishing them.

The site includes Home, About, News, and Publications; links to Google Scholar,
LinkedIn, GitHub, and email; a CV PDF that opens in a new tab; and original
procedural wave-scattering artwork with light/dark themes and regeneration.
The portrait area is intentionally empty. The layout was inspired by
https://mliuschi.github.io/, with original code and artwork.

## Update content

Edit `content.mjs`, then run this command from the project directory:

```sh
node generate.mjs
```

There are no packages to install. The generator writes the four HTML pages into
`dist/`. Styles and interactions live in `dist/assets/`. Replace
`dist/assets/cv_anshdesai.pdf` to update the CV. To add a photo later, replace the
`portrait-placeholder` element in `generate.mjs` with an image and regenerate.

## Preview locally

Generate the pages and serve `dist/` on your own computer:

```sh
node generate.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Visit http://127.0.0.1:8000/. Press Ctrl+C in the terminal to stop the preview.

An owner-only hosted preview is also available at
https://ansh-desai-waves.docilemanatee4.chatgpt.site. Sign in with the ChatGPT
account that owns the site. GitHub changes do not automatically update this
separate preview; it must be refreshed explicitly.

## Deployment is disabled

The repository is private and the public GitHub Pages site is unpublished.
The deployment template is preserved as `.github/workflows/pages.yml.disabled`,
which GitHub Actions does not run. Pushing to `main` will not publish the site.

To publish later, deliberately restore the filename to `pages.yml`, enable
GitHub Pages with GitHub Actions as the source, and use a repository visibility
and GitHub plan that support Pages. Until then, use the private preview above.

## Add a publication (in your browser)

1. Open `content.mjs` on GitHub and click the pencil icon.
2. Find `export const publications = [` and add a new object at the start of
   the array, keeping a comma after the object. Copy the example below and
   replace its values.
3. Click **Commit changes** to save to `main`. This saves the source without
   publishing. Pull the changes locally and run `node generate.mjs` to preview
   them, or ask for the owner-only hosted preview to be refreshed.

```js
{
  year: 2027,
  title: 'Title of the new paper',
  authors: 'A. Desai, B. Collaborator',
  venue: 'Journal or conference name',
  detail: '2027',
  url: 'https://doi.org/YOUR-DOI',
  links: [
    ['Paper', 'https://doi.org/YOUR-DOI'],
    ['Code', 'https://github.com/OWNER/REPOSITORY'],
  ],
},
```

Year headings are created automatically. Keep entries in your preferred order
within each year. The first five publications appear on the homepage. Add
`selected: false` to a publication to show it only on the full Publications page.
If there is no public paper link yet, omit `url` and use `links: []`.
Manuscripts in progress belong in the separate `ongoing` array.

## Make other modifications

| Change | Where to edit |
| --- | --- |
| Short bio and research interests | `bio` in `content.mjs` |
| Name, role, affiliation, affiliation URL, email, profile links, CV path | `profile` in `content.mjs` |
| Research experience | `experience` in `content.mjs` |
| News | `news` in `content.mjs`; put the newest entry first |
| Honors and scholarships | `honors` in `content.mjs` |
| Longer About text, teaching, projects | `about()` in `generate.mjs` |
| Colors, fonts, spacing, mobile layout | `dist/assets/style.css` |
| Wave background | `dist/assets/waves.js` |
| Theme controls | `dist/assets/main.js` |
| Page structure and navigation | `generate.mjs` |

For a news item, use `{year: 2027, date: 'Jan 2027', text: 'Your update.'},`.
Optionally add `url` and `linkText`; `linkText` must exactly match the part of
`text` that should become a link.

Profile edits update the sidebar on every page. Set `role` to your title or
field of study; a ` / ` separator keeps the existing slash styling. Update
`affiliation` and `affiliationUrl` together when changing institutions. The
visible email is generated from `email` using `[at]` and `[dot]` formatting.

To replace the CV, open `dist/assets/` on GitHub, select **Add file > Upload
files**, upload a PDF named `cv_anshdesai.pdf`, and commit the replacement. The
existing CV button will continue to open it in a new tab.

When using a local checkout, run `node generate.mjs` after content or template
changes, preview the result, then commit and push. Edits made directly on GitHub
save the source; they do not regenerate or publish the pages while deployment
is disabled. Avoid editing generated HTML in `dist/` because the next build
will replace it.

The site's content was adapted from the supplied CV. No analytics or tracking
are included.
