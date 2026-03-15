# Go Visual Mentor

An interactive visual learning tool for the Go programming language. Explore all core Go concepts through interactive visualizations, real-world analogies, annotated code, and deep dives.

All concepts are sourced from [gobyexample.com](https://gobyexample.com).

## Why This Exists

Some people, including the creator of this project, have a hard time understanding programming concepts if they can't visualize the process. This is especially true when you have [aphantasia](https://en.wikipedia.org/wiki/Aphantasia) (the inability to form mental images) while also being a visual learner — a combination that makes traditional text-heavy tutorials and documentation particularly difficult to learn from.

Go Visual Mentor was built to fill that gap: every concept is paired with an interactive, animated visualization so you can *see* how things work rather than having to imagine it. If you learn the same way, this tool is for you. And if you have ideas for better visuals or explanations, contributions are welcome.

## Getting Started (running locally)

```bash
cd app
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.


## Project Structure

```
app/
  src/
    components/
      common/          Shared UI components (CodeTracer, CodeBlock, etc.)
      layout/          Page layout (Header, Sidebar, TopicView, LandingPage)
    hooks/             Reusable React hooks
    languages/go/
      data/
        topics.js      Topic definitions (title, analogy, code, difficulty)
        categories.js  Category groupings for sidebar navigation
        content/       Deep dive markdown content per topic
        code-tracer/   Step-by-step execution trace data per topic
      visualizations/
        registry.js    Maps topics to visualization components
        basics/        Visualization components for basic concepts
        control-flow/  Visualization components for control flow
        ...            One directory per category
    styles/
      tokens.js        Design tokens (colors, fonts, spacing, radii)
```

## How to Contribute

We welcome contributions from everyone. Here are the main ways to help:

### Adding or Editing Content

Each Go concept has four content layers you can improve:

1. **Code Tracer** (step-through execution) — Edit files in `app/src/languages/go/data/code-tracer/`. Each file exports `steps` (execution steps with descriptions) and `codeLines` (source lines mapped to steps).

2. **Deep Dive** (detailed explanation) — Edit markdown files in `app/src/languages/go/data/content/`. These are loaded per topic and rendered in the Deep Dive tab.

3. **Analogy & Key Insight** — Edit `app/src/languages/go/data/topics.js`. Each topic has `analogy` and `keyInsight` string fields.

4. **Interactive Visualization** — Edit or create components in `app/src/languages/go/visualizations/`. Each visualization is a React component that receives a `{ color }` prop and is registered in `registry.js`.

### Adding a New Topic

1. Add the topic key to the appropriate category in `app/src/languages/go/data/categories.js`
2. Add the topic definition in `app/src/languages/go/data/topics.js`
3. Create a code tracer file in `app/src/languages/go/data/code-tracer/`
4. Create a deep dive markdown file in `app/src/languages/go/data/content/`
5. Create a visualization component in `app/src/languages/go/visualizations/`
6. Register the visualization in `app/src/languages/go/visualizations/registry.js`

### Design Tokens

All colors, fonts, spacing, and border radii are defined in `app/src/styles/tokens.js`. Use these tokens in any new components to maintain visual consistency.

### Pull Request Guidelines

- Keep changes focused — one topic or one feature per PR
- Test your visualization renders correctly and cleans up timers
- Follow the existing code style (inline styles, design tokens, no external CSS)
- No emoji in UI components — use geometric Unicode symbols where needed

## Tech Stack

- React 19
- Vite 8
- No external UI libraries — all components are built from scratch

## License

This project is licensed under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.en.html) (GPL-3.0).
