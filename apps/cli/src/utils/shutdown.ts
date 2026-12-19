/**
 * Upper bound on how long process teardown waits for registered disposables.
 *
 * Teardown talks to the telemetry exporter and the hub socket. A transport
 * that stops answering must not keep the CLI alive forever after the run has
 * already finished: with stdout piped, the buffered output is only flushed
 * when the process exits, so a stuck dispose looks like a silent hang.
 */
export const PROCESS_DISPOSE_TIMEOUT_MS = 10_000;

/**
 * Resolve `true` when `action` settles before `timeoutMs`, or `false` when the
 * deadline passes first. Rejections propagate, and the timer is always
 * cleared, so a fast settle does not leave the process waiting for the
 * deadline.
 */
export async function settleWithin(
	action: Promise<unknown>,
	timeoutMs: number,
): Promise<boolean> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		return await Promise.race([
			action.then(() => true as const),
			new Promise<false>((resolve) => {
				timer = setTimeout(() => resolve(false), timeoutMs);
			}),
		]);
	} finally {
		if (timer !== undefined) {
			clearTimeout(timer);
		}
	}
}
