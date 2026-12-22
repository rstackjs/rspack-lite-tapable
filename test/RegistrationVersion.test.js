"use strict";

const {
	AsyncSeriesHook,
	HookMap,
	SyncHook,
	getRegistrationVersion,
	minStage,
	maxStage
} = require("../");

describe("getRegistrationVersion", () => {
	it("changes when any hook adds a tap or interceptor", () => {
		const hook = new AsyncSeriesHook([]);
		const other = new SyncHook([]);
		for (const register of [
			() => hook.withOptions({ stage: 1 }).tap("sync", () => {}),
			() => hook.tapAsync("async", done => done()),
			() => hook.tapPromise("promise", async () => {}),
			() => other.intercept({ call() {} })
		]) {
			const before = getRegistrationVersion();
			register();
			expect(getRegistrationVersion()).not.toBe(before);
		}
	});

	it("stays unchanged when registration fails before insertion", () => {
		const hook = new SyncHook([]);
		const before = getRegistrationVersion();
		expect(() => hook.tap("", () => {})).toThrow();
		expect(getRegistrationVersion()).toBe(before);
	});

	it("stays unchanged during calls, queries and array reads", () => {
		const hook = new SyncHook([]);
		hook.tap("test", () => {});
		hook.intercept({ call() {}, done() {} });
		const before = getRegistrationVersion();
		hook.call();
		expect(hook.isUsed()).toBe(true);
		expect(hook.queryStageRange([minStage, maxStage]).isUsed()).toBe(true);
		expect(hook.taps[0].name).toBe("test");
		expect(hook.interceptors).toHaveLength(1);
		expect(getRegistrationVersion()).toBe(before);
	});

	it("changes when a map adds an existing hook under a new key", () => {
		const child = new SyncHook([]);
		child.tap("test", () => {});
		const map = new HookMap(() => child);
		const before = getRegistrationVersion();
		expect(map.for("a")).toBe(child);
		const added = getRegistrationVersion();
		expect(added).not.toBe(before);
		expect(map.for("a")).toBe(child);
		expect(map.get("missing")).toBeUndefined();
		expect(getRegistrationVersion()).toBe(added);
	});

	it("does not track direct mutations of hook arrays or the backing map", () => {
		const hook = new SyncHook([]);
		hook.tap("test", () => {});
		const map = new HookMap(() => hook);
		map.for("a");
		const before = getRegistrationVersion();
		hook.taps.splice(0);
		expect(map.isUsed()).toBe(false);
		hook.interceptors = [{ call() {} }];
		expect(map.isUsed()).toBe(true);
		map._map.clear();
		expect(map.isUsed()).toBe(false);
		expect(getRegistrationVersion()).toBe(before);
	});
});
