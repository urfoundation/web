// The Generate Auth Client form and its result say a hosted proxy has no
// sealed session.
//
// A hosted proxy's end of the connection runs inside the operator, whatever
// its protocol, so it is not sealed to the provider the way the URnetwork apps
// seal theirs. ur.io's create flow says so for every type; the manager made
// HTTPS and SOCKS URLs and WireGuard configs ("secure proxy access") without
// a word of it (owner, 2026-12-14: "Fix both"). It now says it in ur.io's
// words: the HTTPS and SOCKS note above the form and beside the URLs it makes,
// the WireGuard note under the WireGuard switch once it is on and with the
// config it makes. The component is read as text, in the order a user reads
// it, as tests/subscription-portal.test.mjs reads it.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { HTTPS_SOCKS_NO_SEAL_NOTE, WIREGUARD_NO_SEAL_NOTE } from "../src/services/hostedProxyNoSeal.ts";

const source = fs.readFileSync(new URL("../src/components/AccountSettingsSection.tsx", import.meta.url), "utf8");

test("the notes are ur.io's words: no sealed session, the connection ends on our servers, the app is the most private path", () => {
	assert.equal(
		HTTPS_SOCKS_NO_SEAL_NOTE,
		"HTTPS and SOCKS have no sealed session: the connection ends on our servers. Where a device can run the URnetwork app, the app is the most private path.",
	);
	assert.equal(
		WIREGUARD_NO_SEAL_NOTE,
		"WireGuard has no sealed session: the connection ends on our servers. Where a device can run the URnetwork app, the app is the most private path.",
	);
});

test("the form says it before a proxy is made, and the result beside the credentials it makes", () => {
	assert.match(source, /import \{ HTTPS_SOCKS_NO_SEAL_NOTE, WIREGUARD_NO_SEAL_NOTE \} from '\.\.\/services\/hostedProxyNoSeal';/);
	// each place in reading order: [what comes before it, the note, what comes after it]
	const at = (text, from) => {
		const i = source.indexOf(text, from);
		assert.ok(i >= 0, `${text} after ${from}`);
		return i;
	};
	const form = at("Generate Auth Client");
	const explainer = at("Generate credentials to connect applications, scripts, or devices through HTTPS, SOCKS5 or WireGuard.", form);
	const formNote = at("{HTTPS_SOCKS_NO_SEAL_NOTE}", explainer);
	assert.ok(formNote < at("<strong>Use Cases:</strong>", explainer), "the HTTPS and SOCKS note sits under the explainer");

	const wgSwitch = at("Enable WireGuard", formNote);
	const switchNote = at("{enableWg && <p className=\"text-xs text-ur-gray mt-1\">{WIREGUARD_NO_SEAL_NOTE}</p>}", wgSwitch);
	assert.ok(switchNote < at("id=\"enableWgToggle\"", wgSwitch), "the WireGuard note sits under the switch's description, once it is on");

	const socksUrl = at("{authClientResponse.proxy_config_result.socks_proxy_url}", switchNote);
	const resultNote = at("{HTTPS_SOCKS_NO_SEAL_NOTE}", socksUrl);
	assert.ok(resultNote < at("Auth Token", socksUrl), "the HTTPS and SOCKS note follows the URLs");

	// the WireGuard note is with the config, under its file's line
	const wgConfig = at("WireGuard Configuration", resultNote);
	const fileLine = at("Contains private key", wgConfig);
	assert.equal(source.indexOf("{WIREGUARD_NO_SEAL_NOTE}", wgConfig), at("{WIREGUARD_NO_SEAL_NOTE}", fileLine));

	// two of each, no more
	assert.equal(source.split("{HTTPS_SOCKS_NO_SEAL_NOTE}").length - 1, 2);
	assert.equal(source.split("{WIREGUARD_NO_SEAL_NOTE}").length - 1, 2);
});
