"use strict";

const {
	AsyncSeriesHook,
	HookMap,
	SyncHook,
	getHooksVersion,
	minStage,
	maxStage
} = require("../");

describe("getHooksVersion", () => {
	it("changes when any hook adds a tap or interceptor", () => {
		const hook = new AsyncSeriesHook([]);
		const other = new SyncHook([]);
		for (const register of [
			() => hook.withOptions({ stage: 1 }).tap("sync", () => {}),
			() => hook.tapAsync("async", done => done()),
			() => hook.tapPromise("promise", async () => {}),
			() => other.intercept({ call() {} })
		]) {
			const before = getHooksVersion();
			register();
			expect(getHooksVersion()).not.toBe(before);
		}
	});

	it("stays unchanged when registration fails before insertion", () => {
		const hook = new SyncHook([]);
		const before = getHooksVersion();
		expect(() => hook.tap("", () => {})).toThrow();
		expect(getHooksVersion()).toBe(before);
	});

	it("stays unchanged during calls, queries and array reads", () => {
		const hook = new SyncHook([]);
		hook.tap("test", () => {});
		hook.intercept({ call() {}, done() {} });
		const before = getHooksVersion();
		hook.call();
		expect(hook.isUsed()).toBe(true);
		expect(hook.queryStageRange([minStage, maxStage]).isUsed()).toBe(true);
		expect(hook.taps[0].name).toBe("test");
		expect(hook.interceptors).toHaveLength(1);
		expect(getHooksVersion()).toBe(before);
	});

	it("changes when a map adds an existing hook under a new key", () => {
		const child = new SyncHook([]);
		child.tap("test", () => {});
		const map = new HookMap(() => child);
		const before = getHooksVersion();
		expect(map.for("a")).toBe(child);
		const added = getHooksVersion();
		expect(added).not.toBe(before);
		expect(map.for("a")).toBe(child);
		expect(map.get("missing")).toBeUndefined();
		expect(getHooksVersion()).toBe(added);
	});

	it("does not track direct mutations of hook arrays or the backing map", () => {
		const hook = new SyncHook([]);
		hook.tap("test", () => {});
		const map = new HookMap(() => hook);
		map.for("a");
		const before = getHooksVersion();
		hook.taps.splice(0);
		expect(map.isUsed()).toBe(false);
		hook.interceptors = [{ call() {} }];
		expect(map.isUsed()).toBe(true);
		map._map.clear();
		expect(map.isUsed()).toBe(false);
		expect(getHooksVersion()).toBe(before);
	});
});
