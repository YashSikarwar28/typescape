# Typescape

A typing test with a mountain lake in the background. Pick 15, 30, 60 or 120 seconds and start typing. The first character starts the clock.

![Typescape’s dark landscape and test durations](public/typescape.jpg)

## Taking a test

Use Backspace to fix a typo. Press Tab, then Enter while typing to start over. After a test, **Retry** keeps the same words so you can practise a difficult stretch. **Next test** gives you a fresh passage.

Hover over the graph or focus it and use the arrow keys to inspect a second. The lines show average speed up to that point. A red dot marks a second when you made at least one mistake. You can save the graph as a PNG or share your score as text.

## Reading the score

Typescape treats five characters as one word, including spaces.

- **WPM** counts correct characters still in the passage when time runs out.
- **Raw WPM** counts every letter and space you typed, even if you deleted it later.
- **Accuracy** is the percentage of those inputs that matched the expected character on the first attempt or a retry. Backspace itself doesn't count as an input.

For example, type 180 correct characters in 30 seconds and correct eight extra mistyped letters along the way. That's 72 WPM, 75 raw WPM and 96% accuracy after rounding.

The last 100 results, your best score for each duration and your preferences stay in this browser. Clearing site data removes them. No account or database is required.

## Running locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/YashSikarwar28/typescape.git
cd typescape
npm ci
npm run dev
```

Open the address Vite prints. Run `npm test` for the scoring tests and `npm run build` to type-check the app and build it into `dist/`. Use `npm run preview` to serve that build locally.

## Working on the code

- [score.mjs](src/score.mjs) tracks time and keystrokes. It accepts timestamps so [the tests](score.test.mjs) can cover a two-minute run without waiting two minutes.
- [Words.tsx](src/Words.tsx) positions the active line. [caret.ts](src/caret.ts) handles the cursor motion separately.
- [Chart.tsx](src/Chart.tsx) draws the graph on screen and in the downloaded image.

For Vercel, import the repository with the Vite preset and keep the root directory at the repository root. The production build uses Vercel's project URL for social previews and loads Web Analytics. Enable Analytics in the project dashboard to collect page views. Scores and typed text stay local unless you choose to share them.

Made by [Yash Sikarwar](https://yash-sikarwar.vercel.app/).
