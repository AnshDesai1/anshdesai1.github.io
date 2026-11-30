# Ansh Desai's academic website

A small, dependency-free academic website for https://anshdesai1.github.io/.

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

Serve `dist/` with any static HTTP server, for example:

```sh
python -m http.server 8000 --directory dist
```

Visit http://localhost:8000/.

## GitHub Pages

Use a public repository named `anshdesai1.github.io` owned by `AnshDesai1`.
In the repository's Settings > Pages, select **GitHub Actions** as the source.
The included `.github/workflows/pages.yml` builds the HTML and deploys `dist/`
on pushes to `main`. No secrets or external services are needed.

## Add a publication (in your browser)

1. Open `content.mjs` on GitHub and click the pencil icon.
2. Find `export const publications = [` and add a new object at the start of
   the array, keeping a comma after the object. Copy the example below and
   replace its values.
3. Click **Commit changes** to save to `main`. The Pages workflow regenerates
   and publishes the site automatically. Check the repository's **Actions** tab
   for the deployment result.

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
changes, preview the result, then commit and push. When editing directly on
GitHub, the workflow runs the generator for you. Avoid editing generated HTML
in `dist/` because the next build will replace it.

The site's content was adapted from the supplied CV. No analytics or tracking
are included.
