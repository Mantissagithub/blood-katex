# blood-katex

A small, zero-dependency LaTeX-to-MathML Core renderer compiled from [Blood](https://github.com/anomalyco/blood) to standalone WebAssembly (`136 KB`, `41 KB` gzipped, zero imports).

## Install

```bash
npm install blood-katex
```

## Usage

```js
import { init, render, renderInline, renderDisplay } from "blood-katex";
import "blood-katex/bkatex.css";

// In Node / Bun, init() loads the bundled blood_katex.wasm automatically.
// In browsers or edge workers, pass fetch("/blood_katex.wasm") or a BufferSource.
await init();

const inlineHtml = renderInline(String.raw`\mathbb{E}[R \mid s]`);
const displayHtml = renderDisplay(String.raw`\frac{QK^\top}{\sqrt{d_k}}`);
```

## Benchmark (100,000 real Hendrycks MATH equations)

| Renderer | Output | Median | Throughput |
| --- | --- | ---: | ---: |
| `blood-katex` (Blood native) | MathML Core | 40.0 ms | 2,498,875 eq/s |
| `pulldown-latex` 0.6.3 (Rust native) | MathML Core | 74.1 ms | 1,349,775 eq/s |
| `latex2mathml` 0.2 (Rust native) | MathML Core | 83.7 ms | 1,192,144 eq/s |
| `blood-katex` (Wasm, Bun 1.3.14) | MathML Core | 110.1 ms | 908,094 eq/s |
| `blood-katex` (Wasm, Node 22.20.0) | MathML Core | 150.1 ms | 666,038 eq/s |
| `Temml` (Bun 1.3.14) | MathML Core | 555.4 ms | 180,061 eq/s |
| `KaTeX` 0.16.47 (Bun 1.3.14) | MathML | 603.3 ms | 165,768 eq/s |

Source, Blood package (`blood pkg add github:Mantissagithub/blood-katex@v0.0.1 --name blood_katex`), and full benchmarks: [Mantissagithub/blood-katex](https://github.com/Mantissagithub/blood-katex).
