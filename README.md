# WASM Speed Test

A benchmark comparing JavaScript and WebAssembly (WASM) performance for 512×512
matrix multiplication, using Deno.

## How it works

- **Rust** implements the matrix multiplication logic and is compiled to a WASM
  binary (`wasm32-unknown-unknown`)
- **TypeScript** (Deno) implements the same algorithm in plain JS
- Both are run against the same randomly generated 512×512 `Float64Array`
  matrices after a warm-up pass

The WASM version manually manages memory via exported `allocate`/`deallocate`
functions, copying matrix data into the WASM linear memory before calling
`mat_mul`.

## Project structure

```
benchmark.ts          # Deno benchmark runner
deno.json             # Task definitions
matrix_mul/
  Cargo.toml          # Rust crate config (cdylib, opt-level = 3)
  src/lib.rs          # Rust mat_mul, allocate, deallocate
  target/
    wasm32-unknown-unknown/release/matrix_mul.wasm
```

## Usage

### Build the WASM binary

```sh
cd matrix_mul
cargo build --target wasm32-unknown-unknown --release
```

### Run the benchmark

```sh
deno task bench
```

## Results

Benchmarked on a 512×512 matrix of `f64` values:

```
JS:   315.22ms
WASM: 186.82ms
Delta: 1.69x faster
```

WASM is **~1.69×** faster than plain JavaScript for this workload.
