# blood-katex

A small, zero-dependency LaTeX-to-MathML Core renderer written in [Blood](https://blood-lang.org/) (`0.0.26`).

It parses LaTeX math into a backend-independent AST and renders valid MathML Core (`<math>`), with a small stylesheet in `assets/bkatex.css` for `\boxed`, alignment classes, and math font fallbacks.

## Usage

Library API (`src/lib.blood`):

```blood
let inline_html = blood_katex.render_inline(r"\mathbb{E}[R \mid s]")?
let display_html = blood_katex.render_display(r"\frac{QK^\top}{\sqrt{d_k}}")?
```

CLI:

```bash
blood build --release -o blood-katex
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

Covers 136 commands and 5 environments used across 215 technical MDX posts:

- Fractions and roots: `\frac`, `\tfrac`, `\dfrac`, `\sqrt`, `\sqrt[n]{...}`
- Scripts and display limits: `_`, `^`, `\sum`, `\prod`, `\lim`, `\max`, `\min`, `\int`
- Environments: `pmatrix`, `bmatrix`, `cases`, `aligned`, `array` (with `{lcr}` column alignment and `\hline`)
- Delimiters: `\left...\middle...\right`, `\big`/`\Big`/`\bigg`/`\Bigg`, norms, angle/floor/ceiling brackets
- Fonts and text: `\text`, `\texttt`, `\mathrm`, `\rm`, `\mathbf`, `\mathbb`, `\mathcal`, `\operatorname`, `\mathbin`
- Accents and decorations: `\hat`, `\widehat`, `\tilde`, `\widetilde`, `\bar`, `\overline`, `\dot`, `\underbrace`, `\boxed`
- Symbols: Greek letters, arrows, relations, binary operators, dots, and TeX spacing (`\,`, `\;`, `\!`, `\quad`, `\qquad`)

## Benchmark

Measured on 2,224 real LaTeX equations (1,685 display, 539 inline) extracted from a math-heavy MDX blog. KaTeX (`0.16.47`) was timed over 10 runs after warmup; `blood-katex` (`--release`, 367 KB binary) was timed over 100 in-process runs after warmup on the same Linux x86_64 machine.

| Renderer | Output | Median (2,224 eq) | Throughput | Output size |
| --- | --- | ---: | ---: | ---: |
| `blood-katex` (Blood 0.0.26) | MathML Core | 2.04 ms | 1,090,196 eq/s | 631 KB |
| KaTeX (Bun 1.3.14) | MathML | 28.56 ms | 77,858 eq/s | 1,108 KB |
| KaTeX (Node 22.20.0) | MathML | 40.14 ms | 55,409 eq/s | 1,108 KB |
| KaTeX (Bun 1.3.14) | HTML + MathML | 115.40 ms | 19,272 eq/s | 6,203 KB |
| KaTeX (Node 22.20.0) | HTML + MathML | 128.54 ms | 17,302 eq/s | 6,203 KB |

`blood-katex` outputs MathML Core only, so the direct comparison is KaTeX's `output: "mathml"` mode (14x faster than Bun, 19.7x faster than Node). All 2,224 outputs pass XML validation with zero parse errors or leaked backslash commands.

### Optimization history

Each pass is a separate commit on `main`:

1. Baseline (`cdba005`): 3.72 ms median (598k eq/s)
2. Avoid tag string interpolation, add XML escape fast path, pre-size buffer (`8ab80b6`): 2.76 ms (807k eq/s)
3. Span-based `Copy` tokens, skip whitespace in lexer, `view str` commands (`f360920`): 2.25 ms (990k eq/s)
4. Zero-copy `Bytes.into_str` and input-scaled buffer capacity (`58da6b7`): 2.19 ms (1.02M eq/s)
5. Stream tokens with 1-token lookahead instead of `Vec<Token>` (`fdc1199`): 2.04 ms (1.09M eq/s)
