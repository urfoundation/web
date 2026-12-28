// The window size numbers of the Generate Auth Client form reach the server.
//
// The form sent them under a name the server does not read, and the server
// drops a name it does not know, so no number had any effect and nobody was
// told. The form's real request is held here to tests/fixtures/
// auth-client-requests.json, a copy of the server's
// model/testdata/manager_auth_client_requests.json, which the server's own
// test decodes into its request type with no unknown name allowed
// (TestManagerAuthClientRequestNames). A name changed on one side fails there.
//
// The rules the server refuses a window size by are said in the form, and a
// request that would be refused is not sent.
//
// The form has no field for a minimum of providers that are reached over peer
// to peer only: that option is not offered here.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { windowSizeFromInputs } from "../src/services/windowSize.ts";
import { createPage, findAll, findOne, textOf } from "./helpers/app-modules.mjs";
import { createHooksRuntime } from "./helpers/hooks-runtime.mjs";

const FIXTURE = new URL("./fixtures/auth-client-requests.json", import.meta.url);
// beside this repo where the repos are checked out together, as the build does
const SERVER_FIXTURE = new URL("../../../server/model/testdata/manager_auth_client_requests.json", import.meta.url);

const BLANK = { min: "", max: "", hardMax: "", reconnectScale: "", keepHealthiestCount: "", ulimit: "" };
const MAX_NEEDED = "Set Window Size Max to at least 1.";
const MAX_BELOW_MIN = "Window Size Max must be at least Window Size Min.";

const stub = () => ({ __esModule: true, default: function Stub() { return null; } });

/** the form, signed in, over a server that keeps what it is sent */
async function openForm() {
	const requests = [];
	const page = createPage({
		fetch: async (url, init = {}) => {
			if (new URL(url).pathname === "/network/auth-client") {
				requests.push(JSON.parse(init.body));
				return Response.json({ by_client_jwt: "synthetic-client-jwt", proxy_config_result: {} });
			}
			return Response.json({ network_user: { user_auth: "person@example.test" } });
		},
		hooks: createHooksRuntime(),
		stubs: {
			"hooks/useAuth": { useAuth: () => ({ token: "synthetic-token", logout() {} }) },
			"components/PasswordResetModal": stub(),
			"components/DeleteAccountModal": stub(),
			"components/LocationSelectorModal": stub(),
			"components/WireGuardQRModal": stub(),
			"components/SignInMethodsSection": stub(),
			"components/NetworkNameSection": stub(),
		},
	});
	await page.mount("components/AccountSettingsSection", () => ({}));
	const button = (text) => findOne(page.tree(), (n) => n.type === "button" && textOf(n).includes(text), `button "${text}"`);
	const labelled = (label) => {
		const box = findOne(
			page.tree(),
			(n) => n.type === "div" && [n.props.children].flat().some((c) => c?.type === "label" && textOf(c) === label),
			`field "${label}"`,
		);
		return { box, input: findOne(box, (n) => n.type === "input" || n.type === "select", `input of "${label}"`) };
	};
	return {
		page,
		requests,
		labelled,
		async type(label, value) {
			labelled(label).input.props.onChange({ target: { value } });
			await page.flush();
		},
		async check(label) {
			labelled(label).input.props.onChange({ target: { checked: true } });
			await page.flush();
		},
		async press(text) {
			await button(text).props.onClick();
			await page.flush();
		},
		async toggleWireGuard() {
			findOne(page.tree(), (n) => n.props.id === "enableWgToggle", "the WireGuard switch").props.onClick();
			await page.flush();
		},
		alerts: () => findAll(page.tree(), (n) => n.props.role === "alert").map(textOf),
		errors: () => page.toasts.filter((t) => t.kind === "error").map((t) => t.message),
	};
}

test("the form's requests, every field filled in, have the names the server reads", async () => {
	const [plain, advanced] = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));

	const first = await openForm();
	await first.type("Description (optional)", "Synthetic proxy");
	await first.type("Device Spec (optional)", "Synthetic spec");
	await first.toggleWireGuard();
	await first.press("Generate Auth Client");
	assert.deepEqual(first.requests, [plain]);

	const second = await openForm();
	await second.type("Description (optional)", "Synthetic proxy");
	await second.type("Device Spec (optional)", "Synthetic spec");
	await second.toggleWireGuard();
	await second.press("Advanced Options");
	for (const [label, value] of [
		["Client ID", "00000000-0000-4000-8000-000000000001"],
		["Source Client ID", "00000000-0000-4000-8000-000000000002"],
		["Lock IP List (comma-separated)", "192.0.2.1, 198.51.100.0/24"],
		["Location Client ID", "00000000-0000-4000-8000-000000000003"],
		["Location ID", "00000000-0000-4000-8000-000000000004"],
		["Location Group ID", "00000000-0000-4000-8000-000000000005"],
		["Location Name", "Synthetic place"],
		["Location Type", "city"],
		["Window Type", "speed"],
		["Window Size Min", "2"],
		["Window Size Max", "4"],
		["Window Size Hard Max", "6"],
		["Window Size Reconnect Scale", "0.5"],
		["Keep Healthiest Count", "1"],
		["ULimit", "8"],
	]) {
		await second.type(label, value);
	}
	for (const label of ["Lock Caller IP", "HTTPS Require Auth", "Best Available"]) await second.check(label);
	await second.press("Generate Auth Client");
	assert.deepEqual(second.errors(), []);
	assert.deepEqual(second.requests, [advanced]);
});

test("the server decodes the same requests", { skip: !fs.existsSync(SERVER_FIXTURE) && "no server checkout with them beside this repo" }, () => {
	assert.equal(fs.readFileSync(FIXTURE, "utf8"), fs.readFileSync(SERVER_FIXTURE, "utf8"));
});

test("a minimum without a maximum is not sent: the form says what is missing", async () => {
	const form = await openForm();
	await form.press("Advanced Options");
	assert.deepEqual(form.alerts(), []);
	await form.type("Window Size Min", "3");
	assert.deepEqual(form.alerts(), [MAX_NEEDED]);
	assert.match(textOf(form.labelled("Window Size Max").box), /Set Window Size Max to at least 1\./);
	await form.press("Generate Auth Client");
	assert.deepEqual(form.requests, []);
	assert.deepEqual(form.errors(), [MAX_NEEDED]);

	await form.type("Window Size Max", "2");
	assert.deepEqual(form.alerts(), [MAX_BELOW_MIN]);
	await form.type("Window Size Max", "3");
	assert.deepEqual(form.alerts(), []);
	await form.press("Generate Auth Client");
	assert.deepEqual(form.requests[0].proxy_config.initial_device_state.performance_profile, {
		window_type: "quality",
		window_size: { window_size_min: 3, window_size_max: 3 },
	});
});

test("numbers folded away stop a request that would send them, and no other", async () => {
	const form = await openForm();
	await form.press("Advanced Options");
	await form.type("Window Size Min", "3");
	await form.press("Advanced Options");
	assert.deepEqual(form.alerts(), []);
	// the country the form starts with asks for a proxy
	await form.press("Generate Auth Client");
	assert.deepEqual(form.errors(), [MAX_NEEDED]);
	assert.deepEqual(form.requests, []);

	await form.type("Country Code", "");
	await form.press("Generate Auth Client");
	assert.deepEqual(form.errors(), [MAX_NEEDED]);
	assert.deepEqual(form.requests, [{}]);
});

test("the numbers as the server takes them, or why it would refuse them", () => {
	for (const [name, inputs, want] of [
		["none given", {}, {}],
		["zeros are not given", { min: "0", max: "0", hardMax: "0", reconnectScale: "0", keepHealthiestCount: "0", ulimit: "0" }, {}],
		["a maximum alone: the minimum is 1", { max: "4" }, { windowSize: { window_size_min: 1, window_size_max: 4 } }],
		["a minimum of 0 is kept", { min: "0", max: "4" }, { windowSize: { window_size_min: 0, window_size_max: 4 } }],
		["a scale below 1 is not cut to 0", { max: "2", reconnectScale: "0.5" }, { windowSize: { window_size_min: 1, window_size_max: 2, window_size_reconnect_scale: 0.5 } }],
		["any number needs a maximum", { ulimit: "8" }, { problem: { field: "max", text: MAX_NEEDED } }],
		["a maximum below the minimum", { min: "3", max: "2" }, { problem: { field: "max", text: MAX_BELOW_MIN } }],
		["a negative count", { max: "4", hardMax: "-1" }, { problem: { field: "hardMax", text: "Window Size Hard Max must be a whole number, 0 or more." } }],
		["a part of a provider", { min: "1.5", max: "4" }, { problem: { field: "min", text: "Window Size Min must be a whole number, 0 or more." } }],
		["a count too large to be exact", { max: "1e300" }, { problem: { field: "max", text: "Window Size Max must be a whole number, 0 or more." } }],
		["a negative scale", { max: "4", reconnectScale: "-0.5" }, { problem: { field: "reconnectScale", text: "Window Size Reconnect Scale must be a number, 0 or more." } }],
	]) {
		assert.deepEqual(windowSizeFromInputs({ ...BLANK, ...inputs }), want, name);
	}
});

test("the form shows and sends no peer to peer only minimum", () => {
	for (const file of ["components/AccountSettingsSection.tsx", "services/types.ts", "services/windowSize.ts"]) {
		const source = fs.readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
		assert.doesNotMatch(source, /p2p[ _]?only/i, file);
	}
});
