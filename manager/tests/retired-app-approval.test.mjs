// The browser approval for native apps is retired (owner, 2026-12-09): the
// /login-app page, its descriptor public/approval-contract.json, and the code
// that minted a sign-in code for the app it approved. No released app used it.
// These pins keep it from coming back unnoticed: no route or path /login-app,
// no approval file served from public/, none of its modules, no sealing library,
// no address back to a native app, and no new place that mints a sign-in code.
// The extension's sign-in (/login-extension) is a separate flow and stays.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const managerRoot = fileURLToPath(new URL("../", import.meta.url));

const read = (relative) =>
	fs.readFileSync(path.join(managerRoot, relative), "utf8");

/** every file under `dir` (relative to manager/), recursively, as posix paths */
function filesUnder(dir) {
	const out = [];
	const visit = (relative) => {
		for (const entry of fs.readdirSync(path.join(managerRoot, relative), {
			withFileTypes: true,
		})) {
			const child = path.posix.join(relative, entry.name);
			if (entry.isDirectory()) visit(child);
			else out.push(child);
		}
	};
	visit(dir);
	return out;
}

const TEXT = /(\.(ts|tsx|js|mjs|jsx|css|html|json|j2|py|svg|txt|md)|\/_redirects)$/;

// what the manager is built and served from: its sources, the files copied to the
// site's root, nginx's template, the page and the build config
const served = [
	...filesUnder("src"),
	...filesUnder("public"),
	...filesUnder("nginx"),
	"index.html",
	"vite.config.ts",
].filter((relative) => TEXT.test(relative));

const sources = served.filter((relative) => relative.startsWith("src/"));

test("no /login-app: no route and no path to it in what the manager builds and serves", () => {
	assert.ok(served.length > 50, `${served.length} files scanned`);
	assert.deepEqual(
		served.filter((relative) => /\/login-app\b/.test(read(relative))),
		[],
	);
	const routePaths = [];
	for (const relative of sources.filter((f) => f.endsWith(".tsx"))) {
		for (const match of read(relative).matchAll(
			/<Route\s+path=["']([^"']*)["']/g,
		)) {
			routePaths.push(match[1]);
		}
	}
	assert.ok(routePaths.includes("*"), "the sign-in page answers any other path");
	assert.deepEqual(
		routePaths.filter((routePath) => routePath.startsWith("/login-")),
		["/login-extension", "/login-extension"],
	);
});

test("no approval descriptor: public/ has no approval-contract.json or other approval file, and nothing names one", () => {
	assert.equal(
		fs.existsSync(path.join(managerRoot, "public/approval-contract.json")),
		false,
	);
	// the build copies public/ to the site's root as it is
	assert.deepEqual(
		filesUnder("public").filter((relative) =>
			/approval/i.test(path.posix.basename(relative)),
		),
		[],
	);
	assert.deepEqual(
		served.filter((relative) => read(relative).includes("approval-contract")),
		[],
	);
});

test("no approval minting code: none of its modules, no sealing library, no address back to a native app", () => {
	const retiredModules = [
		"src/pages/LoginApp.tsx",
		"src/components/AppApprovalView.tsx",
		"src/services/appApproval.ts",
		"src/services/appApprovalView.ts",
		"src/services/appAuth.ts",
		"src/services/appRequestStash.ts",
		"src/services/appSeal.ts",
	];
	assert.deepEqual(
		retiredModules.filter((relative) =>
			fs.existsSync(path.join(managerRoot, relative)),
		),
		[],
	);
	const manifest = JSON.parse(read("package.json"));
	const lockRoot = JSON.parse(read("package-lock.json")).packages[""];
	for (const name of ["tweetnacl", "bs58"]) {
		assert.equal(name in (manifest.dependencies ?? {}), false, name);
		assert.equal(name in (manifest.devDependencies ?? {}), false, name);
		assert.equal(name in (lockRoot.dependencies ?? {}), false, name);
	}
	assert.deepEqual(
		sources.filter((relative) =>
			/["'](tweetnacl|bs58)["']/.test(read(relative)),
		),
		[],
	);
	assert.deepEqual(
		sources.filter((relative) => /urnetwork:\/\//i.test(read(relative))),
		[],
	);
});

test("a sign-in code is minted only where it was before the approval page: Account Settings and the extension's sign-in", () => {
	assert.deepEqual(
		sources
			.filter(
				(relative) =>
					relative !== "src/services/api.ts" &&
					/\bcreateAuthCode\s*\(/.test(read(relative)),
			)
			.sort(),
		["src/components/AccountSettingsSection.tsx", "src/pages/LoginExtension.tsx"],
	);
});

test("Layout keeps the extension's sign-in: its route in both route blocks, and its way back after signing in", () => {
	const layout = read("src/components/Layout.tsx");
	assert.equal(
		layout.split('<Route path="/login-extension" element={<LoginExtension />} />')
			.length - 1,
		2,
	);
	assert.ok(
		layout.includes("const EXTENSION_RETURN_KEY = 'extension_return_to';"),
	);
	assert.ok(
		layout.includes(
			"if (returnTo && returnTo.startsWith('/login-extension')) {",
		),
	);
});
