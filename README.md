# Assist Point Dashboard Guide - HD Bilingual Website

Corporate static website for the Assist Point dashboard implementation guide.

## Features

- Spanish and English language selector.
- 33-page continuous vertical scroll.
- HD source resolution (1819 × 2573 px per page), delivered through optimized page strips.
- Responsive corporate interface for desktop, tablet, and mobile.
- Thumbnail navigation, page tracking, zoom, fullscreen, keyboard navigation, and PDF downloads.
- No database or build process required.

## Local preview

Run a local static server from this folder:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## GitHub Pages

The included workflow deploys the site automatically from the `main` branch. If GitHub Pages has not been enabled for the repository, open **Settings → Pages** and select **GitHub Actions** as the source.

## Manual publish helper

If the GitHub App is not authorized for the repository, run one of the included scripts from this folder after signing in to GitHub with Git:

- macOS/Linux: `./publish-to-github.sh`
- Windows PowerShell: `./publish-to-github.ps1`
