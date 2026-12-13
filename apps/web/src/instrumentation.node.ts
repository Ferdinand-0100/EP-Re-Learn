/**
 * Runs once per server process start (dev and production).
 * Requeues pages stranded mid-pipeline by a restart or deploy.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  try {
    const { requeueStrandedPages } = await import('@/lib/pipeline/run');
    // Sweep shortly after boot so cold-start route handlers settle first.
    setTimeout(() => {
      requeueStrandedPages()
        .then((n) => {
          if (n > 0) console.log(`[relearn] requeued ${n} stranded page(s)`);
        })
        .catch(() => {});
    }, 5_000);
  } catch {
    /* instrumentation is best-effort */
  }
}
