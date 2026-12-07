# mingxuanyan07-lgtm.github.io

Personal academic homepage and AI4Math / Reasoning Agents research blog built with [VitePress](https://vitepress.dev/), featuring native MathJax LaTeX rendering, dark mode, full-text local search, and automated GitHub Pages deployment.

- **Live URL**: https://mingxuanyan07-lgtm.github.io/

## Local Development

```bash
npm install
npm run docs:dev      # Start local dev server with hot reload
npm run docs:build    # Build static site into docs/.vitepress/dist
npm run docs:preview  # Preview production build locally
```

## Adding a New Paper Note

1. Create a new Markdown file under `docs/papers/` (e.g., `docs/papers/2026-12-genctrl-iclr2026.md`), placing any figures under `docs/public/images/<paper-slug>/`.
2. Add the entry to `docs/papers/index.md` and `sidebar['/papers/']` in `docs/.vitepress/config.mts`.
3. Commit and push to `main` — GitHub Actions (`.github/workflows/deploy.yml`) will automatically build and publish to GitHub Pages.
