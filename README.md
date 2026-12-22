# Pablo Robalino — Portfolio

Current release: **1.7.10**. See the [changelog](CHANGELOG.md). The site uses Semantic Versioning (`MAJOR.MINOR.PATCH`).

A bilingual portfolio for Pablo Robalino, bringing visual design, web development, and Christian faith together in work shaped by service and care.

## Features

- English and Spanish pages, with English as the default.
- Responsive layouts for desktop and mobile.
- Interactive page headers, cursor-aware lighting, and animated transitions.
- Scroll-triggered, character-by-character typing for headings and terminal labels.
- Project 01 case study and a monthly project practice.
- Contextual links to the separate Say It website at [sayit.pablorobalino.com](https://sayit.pablorobalino.com/).
- Accessible navigation, reduced-motion support, and a bilingual contact form.

## Project files

- index.html — English home page and default entry point.
- index-es.html — Spanish home page.
- about.html / about-es.html — About pages.
- projects.html / projects-es.html — Project portfolio and Project 01 case study.
- services.html / services-es.html — Services pages.
- contact.html / contact-es.html — Contact pages.
- styles.css — Site styles and responsive layouts.
- llms.txt, robots.txt, and sitemap.xml — Machine-readable site overview and discovery files.
- script.js — Navigation, page transitions, and interactive effects.
- contact-worker/ — Cloudflare Worker that sends form messages through Cloudflare Email Service.
- assets/ — Images and signature artwork referenced by the pages.

## Say It Android app

Say It is a free, offline-friendly English–Spanish communication board for Android. Its Android source is maintained in a separate repository. The separate Say It website links to the source repository and current Android release.

- [Say It source repository](https://github.com/39ue9dire/sayit)
- [Download Say It 1.3.0 for Android](https://github.com/39ue9dire/sayit/releases/download/v1.3.0/sayit_1.3.0.apk)

## Run locally

This is a static website with no build step or package installation.

The contact form submits to the separate `contact-worker` project. Its `CONTACT_TO` secret should be set to the verified destination that receives mail for `hello@pablorobalino.com`.

1. Open index.html in a browser, or serve this folder locally.
2. For example, run python -m http.server 8000 from this folder.
3. Visit http://localhost:8000.

## Publish with GitHub Pages

Upload the contents of this folder to the root of a GitHub repository. In the repository, open Settings → Pages, choose deployment from the main branch and the root folder, then save. GitHub Pages will use index.html as the default page.

## Publish with Cloudflare Pages

Connect the repository to Cloudflare Pages, leave the build command empty, and set the output directory to /. The site has no build step.
## Source code repository

The website source is available on [GitHub](https://github.com/39ue9dire/my_website).







