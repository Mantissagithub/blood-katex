const encoder = new TextEncoder();
const decoder = new TextDecoder();

let instance = null;
let exports = null;
let inPtr = 0;
let inCap = 0;
let outPtr = 0;
let outCap = 0;
let lenPtr = 0;

function setupInstance(inst) {
  instance = inst;
  exports = inst.exports;
  if (typeof exports.__wasm_call_ctors === "function") {
    exports.__wasm_call_ctors();
  }
  inCap = 4096;
  inPtr = exports.blood_alloc(inCap, 16) >>> 0;
  outCap = 16384;
  outPtr = exports.blood_alloc(outCap, 16) >>> 0;
  lenPtr = exports.blood_alloc(4, 4) >>> 0;
}

function ensureInBuf(needed) {
  if (needed <= inCap) return;
  const next = Math.max(needed, inCap * 2);
  exports.blood_free(inPtr, inCap);
  inPtr = exports.blood_alloc(next, 16) >>> 0;
  inCap = next;
}

function ensureOutBuf(needed) {
  if (needed <= outCap) return;
  const next = Math.max(needed, outCap * 2);
  exports.blood_free(outPtr, outCap);
  outPtr = exports.blood_alloc(next, 16) >>> 0;
  outCap = next;
}

/**
 * Initialize the Wasm renderer.
 * - In Node/Bun, calling `init()` with no arguments loads the bundled `blood_katex.wasm` automatically.
 * - In browsers/edge runtimes, pass a `BufferSource`, `Response`, or `WebAssembly.Module`.
 */
export async function init(source) {
  if (instance) return;
  let bytes;
  if (source instanceof WebAssembly.Module) {
    setupInstance(await WebAssembly.instantiate(source));
    return;
  }
  if (source instanceof Response) {
    const { instance: inst } = await WebAssembly.instantiateStreaming(source);
    setupInstance(inst);
    return;
  }
  if (source) {
    bytes = source;
  } else {
    const fs = await import("node:fs");
    bytes = fs.readFileSync(new URL("./blood_katex.wasm", import.meta.url));
  }
  const { instance: inst } = await WebAssembly.instantiate(bytes);
  setupInstance(inst);
}

/**
 * Synchronous initialization (Node/Bun or pre-loaded `BufferSource`).
 */
export function initSync(bytes) {
  if (instance) return;
  const mod = bytes instanceof WebAssembly.Module ? bytes : new WebAssembly.Module(bytes);
  setupInstance(new WebAssembly.Instance(mod));
}

function requireInit() {
  if (!exports) {
    throw new Error("blood-katex: call `await init()` (or `initSync(wasmBytes)`) before rendering");
  }
}

/**
 * Render a LaTeX math expression to MathML Core.
 * @param {string} tex
 * @param {{ displayMode?: boolean }} [options]
 * @returns {string}
 */
export function render(tex, options = {}) {
  requireInit();
  const display = options.displayMode ? 1 : 0;
  const encoded = encoder.encode(tex);
  ensureInBuf(encoded.length);
  new Uint8Array(exports.memory.buffer, inPtr, encoded.length).set(encoded);

  while (true) {
    const status = exports.bkatex_render(inPtr, encoded.length, display, outPtr, outCap, lenPtr);
    const outLen = new Uint32Array(exports.memory.buffer, lenPtr, 1)[0];
    if (status === 0) {
      return decoder.decode(new Uint8Array(exports.memory.buffer, outPtr, outLen));
    }
    if (status === 1) {
      ensureOutBuf(outLen);
      continue;
    }
    if (status === 2) {
      const msg = decoder.decode(new Uint8Array(exports.memory.buffer, outPtr, outLen));
      throw new Error(`blood-katex parse error: ${msg}`);
    }
    throw new Error(`blood-katex error (status ${status})`);
  }
}

export function renderInline(tex) {
  return render(tex, { displayMode: false });
}

export function renderDisplay(tex) {
  return render(tex, { displayMode: true });
}
