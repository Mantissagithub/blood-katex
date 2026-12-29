# blood-katex

A small, zero-dependency LaTeX-to-MathML Core renderer compiled from [Blood](https://blood-lang.org/) to standalone WebAssembly (`136 KB`, `41 KB` gzipped, zero imports).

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

## Benchmark (100,000 real MATH equations)

| Renderer | Output | Median | Throughput |
| --- | --- | ---: | ---: |
| `blood-katex` (Wasm, Bun 1.3.14) | MathML Core | 110.1 ms | 908,094 eq/s |
| `blood-katex` (Wasm, Node 22.20.0) | MathML Core | 150.1 ms | 666,038 eq/s |
| KaTeX (Bun 1.3.14) | MathML | 603.3 ms | 165,768 eq/s |
| KaTeX (Node 22.20.0) | MathML | 729.8 ms | 137,028 eq/s |

Source, Blood package (`blood pkg add github:Mantissagithub/blood-katex@v0.0.1`), and full benchmarks: [Mantissagithub/blood-katex](https://github.com/Mantissagithub/blood-katex).
