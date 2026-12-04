# Joseph | Personal Portfolio

A responsive portfolio for Joseph, a Computer Science student building full-stack apps and researching adaptive machine learning for network security. Built with HTML, CSS, and vanilla JavaScript; no build step or third-party runtime dependency is required.

## Features

- Responsive single-page layout with accessible navigation and mobile menu
- Light and dark themes that remember the visitor's preference
- Animated network-traffic visualization with pause and resume controls
- Filterable project cards with category counts
- Optional live GitHub repository list
- Contact form with accessible validation and `mailto:` handoff
- Scroll reveals that respect reduced-motion preferences

## Run locally

Open `index.html` directly, or serve the folder with any static web server. For example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Personalize before publishing

1. Replace `assets/joseph-roxas.jpg` to use a different portrait. The About section displays this photo.
2. Edit the biography, location, and contact copy in `index.html`.
3. Update the `PROJECTS` array in `js/script.js` with current descriptions, technologies, categories, and public links.
4. Set `GITHUB_USERNAME` in `js/script.js` to enable the live public repository section.
5. Set `CONTACT_EMAIL` in `js/script.js` to enable the email-app handoff. The form does not send or store messages on a server.
6. Replace the deployment link below with the live address after publishing.

## Deployment

This is a static site and can be hosted on GitHub Pages or another static host. For GitHub Pages, choose the repository's `main` branch and root folder in **Settings → Pages**.

**Live site:** Add the deployed URL here.
