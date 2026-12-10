/// Núcleos que quedan libres para la ventana y el resto de Windows.
const RESERVED_CORES: usize = 2;
const MIN_WORKERS: usize = 2;

/// Pone el hilo actual en modo de fondo de Windows: baja a la vez su prioridad de CPU, de disco
/// y de memoria. Si el usuario abre otro programa, Windows le da el disco primero a ese programa.
#[cfg(windows)]
pub fn enter_background_mode() {
    use windows_sys::Win32::System::Threading::{GetCurrentThread, SetThreadPriority, THREAD_MODE_BACKGROUND_BEGIN};
    // SAFETY: GetCurrentThread devuelve un identificador del hilo actual que siempre es válido
    unsafe {
        SetThreadPriority(GetCurrentThread(), THREAD_MODE_BACKGROUND_BEGIN);
    }
}

#[cfg(not(windows))]
pub fn enter_background_mode() {}

/// Grupo de hilos chico y en modo de fondo, para trabajos que no deben competir con el resto.
pub fn background_pool(name: &'static str, threads: usize) -> rayon::ThreadPool {
    rayon::ThreadPoolBuilder::new()
        .num_threads(threads)
        .thread_name(move |i| format!("see-all-{name}-{i}"))
        .start_handler(|_| enter_background_mode())
        .build()
        .expect("no se pudo crear un grupo de hilos")
}

/// Configura los hilos de trabajo (escaneo, hashes, consultas): dejan núcleos libres y corren en modo de fondo.
pub fn configure_worker_pool() {
    let cores = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4);
    let workers = cores.saturating_sub(RESERVED_CORES).max(MIN_WORKERS);
    let result = rayon::ThreadPoolBuilder::new()
        .num_threads(workers)
        .thread_name(|i| format!("see-all-worker-{i}"))
        .start_handler(|_| enter_background_mode())
        .build_global();
    if let Err(error) = result {
        tracing::warn!("no se pudieron configurar los hilos de trabajo: {error}");
    }
}
