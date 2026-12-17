export async function measureApiPerformance<T>(
  label: string,
  fn: () => Promise<T>
): Promise<T> {
  const isNode = typeof process !== 'undefined' && process.hrtime;
  const start = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
  const startTime = new Date().toISOString();
  console.groupCollapsed(`🧭 [ServerPerf] ${label}`);
  console.info(`🕒 Started at: ${startTime}`);

  try {
    const result = await fn();
    const end = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
    const durationMs = Number(end - start) / 1_000_000;
    console.info(`✅ Completed successfully in ${durationMs.toFixed(2)} ms`);
    return result;
  } catch (err) {
    const end = isNode ? process.hrtime.bigint() : BigInt(Math.floor(performance.now() * 1_000_000));
    const durationMs = Number(end - start) / 1_000_000;
    console.error(`❌ Failed after ${durationMs.toFixed(2)} ms`, err);
    throw err;
  } finally {
    console.groupEnd();
  }
}