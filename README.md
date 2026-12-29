<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logo.svg">
    <img alt="blood-katex logo" src="assets/logo.svg" width="72" height="72">
  </picture>
  <h1>blood-katex</h1>
  <p>
    <a href="https://www.npmjs.com/package/blood-katex"><img alt="npm" src="https://img.shields.io/npm/v/blood-katex?color=c81e1e&label=npm"></a>
  </p>
</div>

A small, zero-dependency LaTeX-to-MathML Core renderer written in [Blood](https://github.com/anomalyco/blood) (`0.0.26`), published on [npm](https://www.npmjs.com/package/blood-katex) as a standalone WebAssembly package (`136 KB`, `41 KB` gzipped) for JS and TypeScript.

It parses LaTeX math into a backend-independent AST and emits valid MathML Core (`<math>`), paired with a small stylesheet in `assets/bkatex.css` for `\boxed`, alignment classes, and math font fallbacks.

## Install

### Blood (`caps: []`, zero host permissions)

```bash
blood pkg add github:Mantissagithub/blood-katex@v0.0.1 --name blood_katex
blood pkg lock
```

```blood
let inline_html = blood_katex.render_inline(r"\mathbb{E}[R \mid s]")?
let display_html = blood_katex.render_display(r"\frac{QK^\top}{\sqrt{d_k}}")?
```

### JavaScript / TypeScript ([npm](https://www.npmjs.com/package/blood-katex), WebAssembly)

```bash
npm install blood-katex
```

```js
import { init, renderInline, renderDisplay } from "blood-katex";
import "blood-katex/bkatex.css";

await init(); // in browsers, pass fetch("/blood_katex.wasm")
const html = renderDisplay(String.raw`\frac{QK^\top}{\sqrt{d_k}}`);
```

### CLI

```bash
blood build blood_katex_cli.main --release -o blood-katex
./blood-katex --display '\frac{QK^\top}{\sqrt{d_k}}'
./blood-katex --inline '\mathbb{E}[R \mid s]'
./blood-katex --batch corpus.tsv [--emit]
./blood-katex --bench corpus.tsv 100
```

Run tests:

```bash
blood test
```

## Supported LaTeX

Covers 136 commands and 5 environments:

- Fractions and roots: `\frac`, `\tfrac`, `\dfrac`, `\sqrt`, `\sqrt[n]{...}`
- Scripts and display limits: `_`, `^`, `\sum`, `\prod`, `\lim`, `\max`, `\min`, `\int`
- Environments: `pmatrix`, `bmatrix`, `cases`, `aligned`, `array` (with `{lcr}` column alignment and `\hline`)
- Delimiters: `\left...\middle...\right`, `\big`/`\Big`/`\bigg`/`\Bigg`, norms, angle/floor/ceiling brackets
- Fonts and text: `\text`, `\texttt`, `\mathrm`, `\rm`, `\mathbf`, `\mathbb`, `\mathcal`, `\operatorname`, `\mathbin`
- Accents and decorations: `\hat`, `\widehat`, `\tilde`, `\widetilde`, `\bar`, `\overline`, `\dot`, `\underbrace`, `\boxed`
- Symbols: Greek letters, arrows, relations, binary operators, dots, and TeX spacing (`\,`, `\;`, `\!`, `\quad`, `\qquad`)

## Benchmark

Measured on 100,000 real LaTeX equations extracted from the Hendrycks MATH dataset (`qwedsacf/competition_math`) that pass both `blood-katex` and KaTeX `0.16.47` (`throwOnError: true`). All runs used the same Linux x86_64 machine (Intel i7-14650HX). Warm numbers report median time after warmup.

### Warm throughput (100,000 equations)

| Renderer | Language / Runtime | Output | Pass / 100k | Median | Throughput | Output size |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `blood-katex` (native) | Blood 0.0.26 | MathML Core | 100,000 | 40.0 ms | 2,498,875 eq/s | 15.9 MB |
| `pulldown-latex` 0.6.3 | Rust (`--release`, reused Storage) | MathML Core | 99,990 (10 panics) | 74.1 ms | 1,349,775 eq/s | 14.4 MB |
| `latex2mathml` 0.2 | Rust (`--release`) | MathML Core | 99,761 (239 errs) | 83.7 ms | 1,192,144 eq/s | 15.1 MB |
| `blood-katex` (Wasm) | Wasm / Bun 1.3.14 | MathML Core | 100,000 | 110.1 ms | 908,094 eq/s | 15.8 MB |
| `blood-katex` (Wasm) | Wasm / Node 22.20.0 | MathML Core | 100,000 | 150.1 ms | 666,038 eq/s | 15.8 MB |
| `Temml` (latest) | JS / Bun 1.3.14 | MathML Core | 100,000 | 555.4 ms | 180,061 eq/s | 14.7 MB |
| `KaTeX` 0.16.47 | JS / Bun 1.3.14 | MathML | 100,000 | 603.3 ms | 165,768 eq/s | 29.3 MB |
| `Temml` (latest) | JS / Node 22.20.0 | MathML Core | 100,000 | 649.6 ms | 153,949 eq/s | 14.7 MB |
| `KaTeX` 0.16.47 | JS / Node 22.20.0 | MathML | 100,000 | 729.8 ms | 137,028 eq/s | 29.3 MB |
| `KaTeX` 0.16.47 | JS / Bun 1.3.14 | HTML + MathML | 100,000 | 2,275.5 ms | 43,947 eq/s | 132.7 MB |
| `KaTeX` 0.16.47 | JS / Node 22.20.0 | HTML + MathML | 100,000 | 2,326.5 ms | 42,984 eq/s | 132.7 MB |

### Cold-start CLI and peak memory (100,000 equations)

| Runner | Wall time | Peak RSS |
| --- | ---: | ---: |
| `blood-katex` (367 KB binary) | 0.04 s | 6.9 MB |
| KaTeX MathML (Bun 1.3.14) | 0.71 s | 130.1 MB |
| KaTeX MathML (Node 22.20.0) | 0.86 s | 89.0 MB |

`blood-katex` implements a smaller command set (136 commands, 5 environments) than KaTeX, Temml, and `pulldown-latex`, and outputs MathML Core only. The 100,000-equation corpus is the subset of `qwedsacf/competition_math` valid in both `blood-katex` and KaTeX.

### Optimization history

Measured on 2,224 equations from an MDX technical blog across 100 warm passes, with each pass landed as a separate commit on `main`:

1. Baseline (`cdba005`): 3.72 ms median (598k eq/s)
2. Avoid tag string interpolation, add XML escape fast path, pre-size buffer (`8ab80b6`): 2.76 ms (807k eq/s)
3. Span-based `Copy` tokens, skip whitespace in lexer, `view str` commands (`f360920`): 2.25 ms (990k eq/s)
4. Zero-copy `Bytes.into_str` and input-scaled buffer capacity (`58da6b7`): 2.19 ms (1.02M eq/s)
5. Stream tokens with 1-token lookahead instead of `Vec<Token>` (`fdc1199`): 2.04 ms (1.09M eq/s)
