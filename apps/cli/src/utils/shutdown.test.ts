import { afterEach, describe, expect, it, vi } from "vitest";
import { settleWithin } from "./shutdown";

describe("settleWithin", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("resolves true when the action settles first", async () => {
		await expect(settleWithin(Promise.resolve("done"), 1_000)).resolves.toBe(
			true,
		);
	});

	it("resolves false at the deadline when the action never settles", async () => {
		vi.useFakeTimers();
		const pending = settleWithin(new Promise(() => {}), 1_000);
		await vi.advanceTimersByTimeAsync(1_000);
		await expect(pending).resolves.toBe(false);
	});

	it("propagates a rejection from the action", async () => {
		await expect(
			settleWithin(Promise.reject(new Error("boom")), 1_000),
		).rejects.toThrow("boom");
	});

	it("clears the deadline once the action settles", async () => {
		vi.useFakeTimers();
		await settleWithin(Promise.resolve(), 1_000);
		expect(vi.getTimerCount()).toBe(0);
	});
});
