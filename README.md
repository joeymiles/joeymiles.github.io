# Miles OS 1.0

Joey Miles's portfolio, built as a small retro desktop that runs in the browser:
[joeymiles.github.io](https://joeymiles.github.io). Plain HTML, CSS and JavaScript on GitHub Pages. No build step.

## Preview it on your computer

Open a command window in this folder and run `python -m http.server 8796` (or `py -m http.server 8796`),
then open <http://127.0.0.1:8796/>. Press Ctrl+C to stop.

## What each file does

| Path | What it is |
| --- | --- |
| `index.html` | Page structure: boot screen, top bar, dock and Settings. |
| `assets/css/styles.css` | All styling, themes, animation and phone layouts. |
| `assets/js/data.js` | The words: projects, websites, about, resume, contact email. |
| `assets/js/synced.js`, `assets/img/projects/` | Screenshots and licenses copied from the project repositories. Don't edit by hand. |
| `assets/js/bios.js` | Boot screen and the ASCII emblem. |
| `assets/js/os.js` | Navigation, settings and the command bar. |
| `assets/js/contraption.js` | The Contraption Lab game. |
| `privacy.html`, `terms.html`, `404.html` | Stand-alone pages in the same style. |
| `robots.txt`, `sitemap.xml`, `.nojekyll` | For search engines and GitHub Pages, which look for them here. |
| `tools/` | The screenshot sync script and its list of projects. |
| `.github/workflows/sync-projects.yml` | Runs the sync every day on GitHub. |

## Updating a project screenshot

Replace the image in the **project's own repository**, keeping the same file name. That updates its README at once.
This site picks up the new image, and any license change, within a day. To update it right away, open this repository's
**Actions** tab, choose **Sync project screenshots**, and press **Run workflow**.

The image each project uses is listed in `tools/sync-config.json`. If an image is moved or renamed, the workflow
fails and names the project, and the site keeps the last good copy. GitHub pauses scheduled workflows in a public
repository after 60 days without activity; the Actions tab shows a button to turn it back on.

## Changing the site

After editing the stylesheet or a script, raise its `?v=` number in the HTML files so returning visitors get the new copy.

Site content © Joey Miles. Linked repositories keep their own licenses.
