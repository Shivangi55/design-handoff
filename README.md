# Wellness Theme

A Shopify Online Store 2.0 theme for a wellness brand.

## Design handoff site

**Open `docs/index.html`** (or the GitHub Pages link once it's published). It works like a small design-handoff app:

- **Sidebar:** switch or add **workspaces**, browse **projects** by folder (In progress, Next release, Handoff, Archive) and add new ones with **+**.
- **Project page:** a grid of design cards with filters (All / New section / Improvement / group) and search.
  **Add design** (or drop files on the page) uploads images or PDFs; each file becomes a variation.
- **Design page:** variations on the left, a live preview in the middle (Desktop / Tablet / Mobile 360),
  and **Customise / Spec / Notes** on the right. Save your own variations, and **Share link** sends your exact choices.
- **Library:** asset library, design tokens (with contrast checks and CSS to copy), activity log.
- **Developer guide:** setup, Shopify CLI commands, git workflow, pre-push checklist.

The theme sections come from `docs/assets/data.js` and the mock storefront `docs/preview.html`; everyone sees them.
Designs you upload stay **in your browser**. To share them, use the project menu (⋯) → **Export designs**, then commit
the file to `docs/projects/` or send it; the other person uses **Import designs from file**.
`.shopifyignore` keeps `docs/` out of `shopify theme push`.

## Publish the site with GitHub Pages

1. Push this folder to a GitHub repository.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Choose branch **`main`** and folder **`/docs`**, then **Save**.
4. After about a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Run it locally

Open `docs/index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000 --directory docs
```

## Brand and code rules

See [`CLAUDE.md`](CLAUDE.md).
