# Alloy masterclass

An interactive course on the Alloy 6 modelling language: chapters with diagrams and hover explanations, auto-graded exercises, and randomised section tests (progress saved in cookies, graded out of 100).

Static site. Open `index.html` or serve the folder with any static host (GitHub Pages works as is).

## Styles

The styles are written in SCSS under `scss/` (`main.scss` plus one partial per part of the page) and compiled to `css/main.css`, which is the file `index.html` links. After editing a `.scss` file, recompile and commit both:

```
npx sass scss/main.scss css/main.css --no-source-map
```

Edit the `.scss` files, never `css/main.css` directly: it is overwritten on every compile.

Exercises are checked by a small in-browser Alloy evaluator (`js/alloy.js`, `js/checker.js`) that compares answers with reference solutions on many small generated instances. It supports the subset of Alloy taught in the course; it is not the Alloy Analyzer.
