// Which extension the approval page (/login-extension) calls verified. It called
// our own published extension unverified, because its list of ids was empty, and
// the id it would have looked up is one that the caller writes into the page's
// address. The browser's own return address decides now: it belongs to the one
// extension that receives the code.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import test from "node:test";

import { createAppModules } from "./helpers/app-modules.mjs";

const require = createRequire(import.meta.url);

// the ids of our listings, as the stores' public pages have them
const CHROME_ID = "kpnklgbgjkihebbieiggfeokkddjbkfb";
const EDGE_ID = "jegjndonglfogpmldpmokincfecdombi";
const FIREFOX_ID = "urnetwork@bringyour.com";

const chromiumAddress = (id) => `https://${id}.chromiumapp.org/sso-complete`;
/** Firefox's identity.getRedirectURL: the SHA-1 of the add-on's id */
const firefoxAddress = (id) =>
	`https://${createHash("sha1").update(id).digest("hex")}.extensions.allizom.org/sso-complete`;

const OURS = [
	["Chrome", CHROME_ID, chromiumAddress(CHROME_ID)],
	["Edge", EDGE_ID, chromiumAddress(EDGE_ID)],
	["Firefox", FIREFOX_ID, firefoxAddress(FIREFOX_ID)],
];

// another extension, of synthetic ids
const OTHER_ID = "a".repeat(32);
const OTHERS = [
	["Chromium", OTHER_ID, chromiumAddress(OTHER_ID)],
	["Firefox", "other@example.com", firefoxAddress("other@example.com")],
];

const request = (redirectUri, extensionId) => {
	const params = new URLSearchParams({
		extension_name: "URnetwork",
		extension_version: "1.0.0",
		state: "synthetic-state",
		redirect_uri: redirectUri,
	});
	if (extensionId !== undefined) params.set("extension_id", extensionId);
	return params;
};

const { validateExtensionParams } = createAppModules({
	stubs: { zod: require("zod") },
	globals: { console: { warn() {} } },
}).load("services/extensionAuth");

const verdict = (redirectUri, extensionId) => {
	const result = validateExtensionParams(request(redirectUri, extensionId));
	return result.success ? result.isVerified : "refused";
};

test("our own extension from each store is verified, whatever id it sends", () => {
	for (const [store, id, address] of OURS) {
		for (const sent of [id, undefined, OTHER_ID]) {
			assert.equal(verdict(address, sent), true, `${store}, id ${sent}`);
		}
	}
});

test("another extension that sends our id is unverified: its return address is its own", () => {
	for (const [, id] of OURS) {
		for (const [browser, , address] of OTHERS) {
			assert.equal(verdict(address, id), false, `${id} from another ${browser} extension`);
		}
	}
});

test("an unknown extension is unverified", () => {
	for (const [browser, id, address] of OTHERS) {
		assert.equal(verdict(address, id), false, browser);
		assert.equal(verdict(address), false, browser);
	}
});

test("an address that only resembles ours is never verified", () => {
	for (const [address, expected] of [
		// ours as a part of another host
		[`https://${CHROME_ID}.example.chromiumapp.org/`, false],
		[`https://x${CHROME_ID}.chromiumapp.org/`, false],
		[`https://${OTHER_ID}.chromiumapp.org/${CHROME_ID}.chromiumapp.org`, false],
		[`https://${CHROME_ID}.chromiumapp.org@${OTHER_ID}.chromiumapp.org/`, false],
		[`https://${CHROME_ID}.chromiumapp.org:8443/`, false],
		// not a browser's return address at all
		[`https://${CHROME_ID}.chromiumapp.org.example.com/`, "refused"],
		[`http://${CHROME_ID}.chromiumapp.org/`, "refused"],
	]) {
		assert.equal(verdict(address, CHROME_ID), expected, address);
	}
});

// the page itself, rendered by react-dom/server
function approvalPage(redirectUri, extensionId) {
	const { default: LoginExtension } = createAppModules({
		stubs: {
			zod: require("zod"),
			react: require("react"),
			"react/jsx-runtime": require("react/jsx-runtime"),
			"lucide-react": new Proxy({}, { get: (_, name) => (name === "__esModule" ? true : () => null) }),
			"react-hot-toast": { __esModule: true, default: { error() {} } },
			"react-router-dom": { useSearchParams: () => [request(redirectUri, extensionId)] },
			"hooks/useAuth": { useAuth: () => ({ isAuthenticated: true, token: "synthetic-token" }) },
			"services/api": { createAuthCode: () => Promise.reject(new Error("no code is made here")) },
		},
		globals: { console: { warn() {} } },
	}).load("pages/LoginExtension");
	return require("react-dom/server").renderToStaticMarkup(require("react").createElement(LoginExtension));
}

test("the page says so: verified for ours, the warning for one that copies our id", () => {
	for (const [store, id, address] of OURS) {
		const html = approvalPage(address, id);
		assert.match(html, /Verified extension/, store);
		assert.doesNotMatch(html, /Unverified extension|is not verified by URnetwork/, store);
	}
	const copied = approvalPage(OTHERS[0][2], CHROME_ID);
	assert.match(copied, /Unverified extension/);
	assert.match(copied, /Only approve if you installed it from/);
	assert.doesNotMatch(copied, /Verified extension/);
});
