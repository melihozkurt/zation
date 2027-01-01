// Rust çekirdeğini (core/) yükler ve JS'e küçük, tipli bir API olarak açar.
import wasmUrl from './zation_core.wasm?url'

export type InputKind = 'search' | 'url' | 'internal'

type Exports = {
  memory: WebAssembly.Memory
  alloc(len: number): number
  dealloc(ptr: number, len: number): void
  classify_input(ptr: number, len: number): number
  fuzzy_match(qPtr: number, qLen: number, tPtr: number, tLen: number): number
}

export type Core = {
  classify(input: string): InputKind
  fuzzy(query: string, target: string): number
}

const encoder = new TextEncoder()
const KINDS: InputKind[] = ['search', 'url', 'internal']

function withStrings<T>(ex: Exports, strings: string[], fn: (args: number[]) => T): T {
  const blocks = strings.map((s) => {
    const bytes = encoder.encode(s)
    const ptr = ex.alloc(bytes.length)
    new Uint8Array(ex.memory.buffer, ptr, bytes.length).set(bytes)
    return [ptr, bytes.length] as const
  })
  try {
    return fn(blocks.flat())
  } finally {
    for (const [ptr, len] of blocks) ex.dealloc(ptr, len)
  }
}

export async function loadCore(): Promise<Core> {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(wasmUrl), {})
  const ex = instance.exports as unknown as Exports
  return {
    classify: (input) =>
      KINDS[withStrings(ex, [input], ([p, l]) => ex.classify_input(p, l))] ?? 'search',
    fuzzy: (query, target) =>
      withStrings(ex, [query, target], ([qp, ql, tp, tl]) => ex.fuzzy_match(qp, ql, tp, tl)),
  }
}
