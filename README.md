# Ansh Desai’s academic homepage

This private repository contains my academic homepage. To view the current version, open `dist/index.html` on your computer. GitHub Pages is unpublished. The [earlier owner-only preview](https://ansh-desai-waves.docilemanatee4.chatgpt.site/) is a separate copy and requires the owner's ChatGPT sign-in.

## Add a publication

Open [content.mjs](content.mjs) and add an entry to the `publications` array. Put it where you want it to appear on the page. List numbers follow the order of the entries.

```js
{
  title: 'Title of the paper',
  authors: 'Ansh Desai and Collaborator Name',
  venue: 'Journal name, volume (year), pages',
  href: 'https://doi.org/YOUR-DOI',
},
```

For a preprint, use the arXiv identifier and year for `venue` and the abstract page for `href`. Then rebuild and save the changes using the commands below.

## Make other changes

| To change | Edit |
| --- | --- |
| Name, email, profile links, or their order | `profile.name` and `profile.links` in [content.mjs](content.mjs). Use a `mailto:` link for email. |
| Biography | `profile.bio` in [content.mjs](content.mjs). Each string is one paragraph. Use `<a href="…">linked text</a>` for advisors and programs. |
| News | `news` in [content.mjs](content.mjs). Each entry has a `date` and a `text` string. The text can include links, and entries appear in the order listed. |
| CV | Replace [dist/assets/cv_anshdesai.pdf](dist/assets/cv_anshdesai.pdf) with the new PDF, keeping the same filename. The CV link opens it in a new tab. |
| Page structure | [generate.mjs](generate.mjs) |
| Typography, spacing, or theme colors | [dist/assets/style.css](dist/assets/style.css) |
| Wave artwork and palettes | [dist/assets/waves.js](dist/assets/waves.js) |
| Regenerate and Switch theme buttons | [dist/assets/main.js](dist/assets/main.js) |

## Rebuild and preview locally

From the repository root, run the generator with Node.js. It writes [dist/index.html](dist/index.html) and requires no package installation.

```sh
node generate.mjs
```

Open `dist/index.html` in your browser. To preview over local HTTP, run the following command, open [the local homepage](http://127.0.0.1:8000/), and press Ctrl+C when finished.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Save to GitHub

After previewing, commit the editable files and the rebuilt homepage together. Run these commands on the `main` branch, changing the commit message to describe your edit.

```sh
git add content.mjs generate.mjs dist
git commit -m "Update academic homepage"
git push origin main
```

If you edit the source in GitHub’s web editor, pull that commit into your local copy with `git pull --ff-only`, then rebuild, preview, and commit the generated homepage using the same steps. Pushing saves the revision in this private repository.
