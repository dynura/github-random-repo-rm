# GitHub Random Repo Discoverer
This repository contains my completed solution to the [GitHub Random Repository](https://roadmap.sh/projects/github-random-repo) challenge on roadmap.sh. The platform allows developers to search, discover, and audit randomized high-quality repositories across major programming language ecosystems using the live GitHub REST API structure.

## Project Details
The objective of this challenge was to build an asynchronous project discovery interface that handles live remote data filtering, manages multi-state network cycles (empty, active loading, data successes, and rate-limit fallbacks), and enforces dynamic search pagination to isolate unique project entries out of live index arrays.

## Requirements Met
- Ecosystem Query Engine: Integrates directly with the official GitHub Search Repositories REST API endpoint to isolate functional projects matching strict quality rules (`stars:>50`).
- Dynamic Scale Pagination: Performs a multi-phase network verification call to compute the live total project pool size (`total_count`), adjusting the search page depth dynamically up to GitHub's 1,000-record threshold to guarantee strict repository parsing without empty fallbacks.
- Fail-Safe Offline Cache Mode: Implements an emergency pre-loaded repository backup pool that interceptively overrides the viewport state when public IP token bounds (`403/429` rate limits) are exceeded, ensuring the platform interface remains fully functional.
- Contextual Refresh Controller: Features instant user interface state purging on drop targets to avoid mixed data displays, paired with a localized refresh action component inside successful profile card renders for continuous project browsing.
- Monochrome Styling Architecture (Tailwind): Features a clean, high-contrast monochrome design structure with complete system-level Dark and Light mode variants to ensure distraction-free text readability.

## File Structure
```text
github-random-repo-rm/
├── src/
│   ├── App.jsx                # Core API search engine, state hooks & view blocks
│   ├── index.css              # Tailwind global directives & theme rules
│   └── main.jsx               # React client hydration entry point
├── postcss.config.js          # PostCSS compilation setups
├── package.json               # Runtime package dependencies & scripts
└── README.md                  # Detailed project architectural documentation
```

## Setup & Preview
To pull down the project and run the assessment platform locally:
- Clone the repository and enter the workspace root:
```bash
cd github-random-repo-rm
```
- Install the required runtime package dependencies:
```bash
npm install
```
- Boot up the Vite build development server pipeline:
```bash
npm run dev
```
- Launch the platform in your browser window:
Navigate to http://localhost:5173/ to interact with the quiz app interface.