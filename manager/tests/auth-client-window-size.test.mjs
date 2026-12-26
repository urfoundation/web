// The Generate Auth Client form has no field for a minimum of providers that
// are reached over peer to peer only. The option is being retired, so the form
// neither shows nor sends it, which is its default. The other window size
// fields stay.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (file) => fs.readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");

test("the form shows and sends no peer to peer only minimum, and keeps the other window size fields", () => {
	const form = read("components/AccountSettingsSection.tsx");
	const types = read("services/types.ts");
	for (const source of [form, types]) {
		assert.doesNotMatch(source, /p2p_?only/i);
	}
	assert.doesNotMatch(form, /P2P Only/i);
	for (const label of ["Min", "Max", "Hard Max", "Reconnect Scale"]) {
		assert.match(form, new RegExp(`^\\s*Window Size ${label}$`, "m"));
	}
	for (const name of ["min", "max", "hard_max", "reconnect_scale"]) {
		assert.match(types, new RegExp(`^\\s*window_size_${name}\\?: number;$`, "m"));
	}
});
