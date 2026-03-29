const N = 512;
const SIZE = N * N;

function randomMatrix(n: number): Float64Array {
  const m = new Float64Array(n * n);
  for (let i = 0; i < m.length; i++) m[i] = Math.random();
  return m;
}

function matMulJS(a: Float64Array, b: Float64Array, n: number): Float64Array {
  const c = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += a[i * n + k] * b[k * n + j];
      }
      c[i * n + j] = sum;
    }
  }
  return c;
}

const wasmBytes = await Deno.readFile(
  "./matrix_mul/target/wasm32-unknown-unknown/release/matrix_mul.wasm",
);
const wasmModule = new WebAssembly.Module(wasmBytes);
const wasmInstance = new WebAssembly.Instance(wasmModule, {});

const { mat_mul, allocate, deallocate, memory } = wasmInstance.exports as {
  mat_mul: (a: number, b: number, c: number, n: number) => void;
  allocate: (size: number) => number;
  deallocate: (ptr: number, size: number) => void;
  memory: WebAssembly.Memory;
};

function matMulWASM(a: Float64Array, b: Float64Array): Float64Array {
  const ptrA = allocate(SIZE);
  const ptrB = allocate(SIZE);
  const ptrC = allocate(SIZE);

  const heap = new Float64Array(memory.buffer);
  heap.set(a, ptrA / 8);
  heap.set(b, ptrB / 8);

  mat_mul(ptrA, ptrB, ptrC, N);

  const result = heap.slice(ptrC / 8, ptrC / 8 + SIZE);

  deallocate(ptrA, SIZE);
  deallocate(ptrB, SIZE);
  deallocate(ptrC, SIZE);

  return result;
}

const A = randomMatrix(N);
const B = randomMatrix(N);

// Warm up
matMulJS(A, B, N);
matMulWASM(A, B);

const jsStart = performance.now();
matMulJS(A, B, N);
const jsTime = performance.now() - jsStart;

const wasmStart = performance.now();
matMulWASM(A, B);
const wasmTime = performance.now() - wasmStart;

console.log(`JS:   ${jsTime.toFixed(2)}ms`);
console.log(`WASM: ${wasmTime.toFixed(2)}ms`);
console.log(`Delta: ${(jsTime / wasmTime).toFixed(2)}x faster`);
