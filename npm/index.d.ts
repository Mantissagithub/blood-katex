export interface RenderOptions {
  displayMode?: boolean;
}

export function init(source?: BufferSource | Response | WebAssembly.Module): Promise<void>;
export function initSync(bytes: BufferSource | WebAssembly.Module): void;
export function render(tex: string, options?: RenderOptions): string;
export function renderInline(tex: string): string;
export function renderDisplay(tex: string): string;
