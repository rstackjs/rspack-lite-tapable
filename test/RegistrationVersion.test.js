"use strict";

const {
	AsyncSeriesHook,
	HookMap,
	SyncHook,
	canTrackUsage,
	getRegistrationVersion,
	minStage,
	maxStage
} = require("../");

describe("registration version", () => {
	it("invalidates cached usage across hooks and registration methods", () => {
		const hook = new AsyncSeriesHook([]);
		const other = new SyncHook([]);
		const before = getRegistrationVersion();
		hook.withOptions({ stage: 1 }).tap("sync", () => {});
		expect(getRegistrationVersion()).not.toBe(before);

		for (const register of [
			() => hook.tapAsync("async", done => done()),
			() => hook.tapPromise("promise", async () => {}),
			() => other.intercept({ call() {} })
		]) {
			const before = getRegistrationVersion();
			register();
			expect(getRegistrationVersion()).not.toBe(before);
		}
		expect(canTrackUsage(hook)).toBe(true);
		expect(canTrackUsage(other)).toBe(true);
	});

	it("does not invalidate usage when registration fails before insertion", () => {
		const hook = new SyncHook([]);
		const before = getRegistrationVersion();
		expect(() => hook.tap("", () => {})).toThrow();
		expect(getRegistrationVersion()).toBe(before);
	});

	it("keeps ordinary calls and stage queries trackable", () => {
		const hook = new SyncHook([]);
		hook.tap("test", () => {});
		hook.call();
		hook.intercept({ register: tap => tap, call() {}, done() {} });
		const before = getRegistrationVersion();
		hook.call();
		expect(hook.isUsed()).toBe(true);
		expect(hook.queryStageRange([minStage, 0]).isUsed()).toBe(true);
		expect(hook.queryStageRange([1, maxStage]).isUsed()).toBe(true);
		expect(canTrackUsage(hook)).toBe(true);
		expect(getRegistrationVersion()).toBe(before);
	});

	for (const key of ["taps", "interceptors"]) {
		it(`requires polling after a caller saves hook.${key}`, () => {
			const hook = new SyncHook([]);
			expect(Object.keys(hook)).toContain(key);
			const before = getRegistrationVersion();
			const saved = hook[key];
			const exposed = getRegistrationVersion();
			expect(exposed).not.toBe(before);
			expect(hook[key]).toBe(saved);
			expect(canTrackUsage(hook)).toBe(false);

			saved.push(
				key === "taps" ? { type: "sync", name: "a", fn() {} } : { call() {} }
			);
			expect(hook.isUsed()).toBe(true);
			saved.length = 0;
			expect(hook.isUsed()).toBe(false);
			expect(getRegistrationVersion()).toBe(exposed);
			expect(canTrackUsage(hook)).toBe(false);
		});

		it(`requires polling when hook.${key} is assigned without a read`, () => {
			const hook = new SyncHook([]);
			const replacement = [];
			const before = getRegistrationVersion();
			hook[key] = replacement;
			expect(getRegistrationVersion()).not.toBe(before);
			expect(canTrackUsage(hook)).toBe(false);
			expect(hook[key]).toBe(replacement);
		});
	}

	it("tracks map entries and notices exposure of an existing child", () => {
		const child = new SyncHook([]);
		child.tap("test", () => {});
		const map = new HookMap(() => child);
		const before = getRegistrationVersion();
		expect(canTrackUsage(map)).toBe(true);
		expect(map.for("a")).toBe(child);
		const added = getRegistrationVersion();
		expect(added).not.toBe(before);
		expect(map.for("a")).toBe(child);
		expect(map.isUsed()).toBe(true);
		expect(canTrackUsage(map)).toBe(true);
		expect(getRegistrationVersion()).toBe(added);

		child.taps.splice(0);
		expect(getRegistrationVersion()).not.toBe(added);
		expect(canTrackUsage(map)).toBe(false);
		expect(map.isUsed()).toBe(false);
	});

	it("requires polling for unknown implementations and custom isUsed methods", () => {
		const hook = new SyncHook([]);
		hook.isUsed = () => true;
		expect(canTrackUsage(hook)).toBe(false);
		expect(canTrackUsage({ isUsed: () => false })).toBe(false);
		const map = new HookMap(() => hook);
		map.for("a");
		expect(canTrackUsage(map)).toBe(false);
	});
});
