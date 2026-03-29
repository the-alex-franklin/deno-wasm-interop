use std::alloc::{alloc, dealloc, Layout};

#[no_mangle]
pub extern "C" fn allocate(size: usize) -> *mut f64 {
    let layout = Layout::array::<f64>(size).unwrap();
    unsafe { alloc(layout) as *mut f64 }
}

#[no_mangle]
pub extern "C" fn deallocate(ptr: *mut f64, size: usize) {
    let layout = Layout::array::<f64>(size).unwrap();
    unsafe { dealloc(ptr as *mut u8, layout) };
}

#[no_mangle]
pub extern "C" fn mat_mul(
    a: *const f64,
    b: *const f64,
    c: *mut f64,
    n: usize,
) {
    for i in 0..n {
        for j in 0..n {
            let mut sum = 0.0f64;
            for k in 0..n {
                unsafe {
                    sum += *a.add(i * n + k) * *b.add(k * n + j);
                }
            }
            unsafe {
                *c.add(i * n + j) = sum;
            }
        }
    }
}