// Loads the manager's own modules for node --test, as Vite would serve them: a
// .ts or .tsx file is compiled by TypeScript to CommonJS and run with the
// globals the test hands it (fetch, localStorage, window, document, timers,
// console, crypto), so each test has a page of its own. A relative import
// loads the manager's file it names, once per loader; `stubs` answers every
// other import, and replaces a manager module by its path under src
// ("hooks/useAuth"). import.meta.env reads `env`.
//
// The tests that use it also run against a copy of the manager's files before
// a fix (the root of the copy is the root here), so nothing here knows which
// modules a version has: whatever a file imports is loaded or stubbed when it
// asks. Not a test file (the test script only runs tests/*.test.mjs).

import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

export const managerSrc = fileURLToPath(new URL("../../src/", import.meta.url));

export function createAppModules({ stubs = {}, globals = {}, env = {} } = {}) {
	const root = managerSrc;
	const cache = new Map();
	const names = Object.keys(globals);
	const resolve = (fromDir, spec) => {
		const base = path.resolve(fromDir, spec);
		for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
			if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
		}
		throw new Error(`cannot resolve ${spec} from ${fromDir}`);
	};
	const load = (file) => {
		const known = cache.get(file);
		if (known) return known.exports;
		const rel = path
			.relative(root, file)
			.replace(/\\/g, "/")
			.replace(/\.(tsx?|mjs|js)$/, "");
		if (rel in stubs) {
			cache.set(file, { exports: stubs[rel] });
			return stubs[rel];
		}
		const source = fs
			.readFileSync(file, "utf8")
			.replace(/import\.meta\.env\.(\w+)/g, (_, name) =>
				name in env ? JSON.stringify(env[name]) : "undefined",
			);
		const { outputText } = ts.transpileModule(source, {
			fileName: file,
			compilerOptions: {
				module: ts.ModuleKind.CommonJS,
				target: ts.ScriptTarget.ES2022,
				jsx: ts.JsxEmit.ReactJSX,
				esModuleInterop: true,
			},
		});
		const module = { exports: {} };
		cache.set(file, module);
		const localRequire = (spec) => {
			if (spec.startsWith(".")) return load(resolve(path.dirname(file), spec));
			if (spec in stubs) return stubs[spec];
			throw new Error(`unexpected import ${spec} in ${rel}`);
		};
		new Function("require", "module", "exports", ...names, outputText)(
			localRequire,
			module,
			module.exports,
			...names.map((name) => globals[name]),
		);
		return module.exports;
	};
	return {
		/** the module at `relPath` under src ("services/api") */
		load: (relPath) => load(resolve(root, relPath)),
	};
}

/** A Storage over a Map, that logs what is done to it. */
export function fakeStorage(initial = {}) {
	const data = new Map(Object.entries(initial));
	const log = [];
	return {
		data,
		log,
		getItem: (key) => (data.has(key) ? data.get(key) : null),
		setItem: (key, value) => {
			log.push(`set ${key}`);
			data.set(key, String(value));
		},
		removeItem: (key) => {
			log.push(`remove ${key}`);
			data.delete(key);
		},
	};
}

/** Timers on a clock the test moves: nothing runs until `advance`. */
export function fakeTimers() {
	let now = 0;
	let nextId = 1;
	const timers = new Map();
	return {
		setTimeout: (fn, ms = 0) => {
			const id = nextId++;
			timers.set(id, { at: now + Math.max(0, ms), fn });
			return id;
		},
		clearTimeout: (id) => {
			timers.delete(id);
		},
		/** runs the timers that fall due within `ms`, in order */
		advance(ms) {
			const end = now + ms;
			for (;;) {
				let next = null;
				for (const [id, timer] of timers) {
					if (timer.at <= end && (next === null || timer.at < next[1].at)) next = [id, timer];
				}
				if (next === null) break;
				timers.delete(next[0]);
				now = next[1].at;
				next[1].fn();
			}
			now = end;
		},
		pending: () => timers.size,
	};
}

/** A window or a document: listeners by type, and a way to fire them. */
export function fakeEventTarget(extra = {}) {
	const listeners = [];
	return {
		...extra,
		listeners,
		addEventListener: (type, fn) => listeners.push({ type, fn }),
		removeEventListener: (type, fn) => {
			const at = listeners.findIndex((l) => l.type === type && l.fn === fn);
			if (at >= 0) listeners.splice(at, 1);
		},
		count: (type) => listeners.filter((l) => l.type === type).length,
		fire(type, event = {}) {
			for (const l of listeners.filter((x) => x.type === type)) l.fn({ type, ...event });
		},
	};
}

/** The stubs a component needs: react, whose hooks are those of `hooks()`, the
 * hooks runtime that runs the component now; the jsx runtime; a portal that is
 * its children; icons by name; and toasts that are recorded. */
export function componentStubs(hooks, { toasts = [], navigate = () => {}, pathname = "/" } = {}) {
	const toast = Object.assign((message) => toasts.push({ kind: "info", message }), {
		success: (message) => toasts.push({ kind: "success", message }),
		error: (message) => toasts.push({ kind: "error", message }),
	});
	const react = {
		__esModule: true,
		createContext: (fallback) => ({ Provider: "Provider", fallback }),
	};
	for (const name of ["useState", "useEffect", "useCallback", "useRef"]) {
		react[name] = (...args) => hooks().react[name](...args);
	}
	react.default = react;
	return {
		react,
		"react/jsx-runtime": {
			jsx: (type, props) => ({ type, props }),
			jsxs: (type, props) => ({ type, props }),
			Fragment: "Fragment",
		},
		"react-dom": { __esModule: true, createPortal: (node) => node },
		"lucide-react": new Proxy(
			{},
			{ get: (_, name) => (name === "__esModule" ? true : String(name)) },
		),
		"react-hot-toast": { __esModule: true, default: toast },
		"react-router-dom": {
			__esModule: true,
			useNavigate: () => navigate,
			useLocation: () => ({ pathname }),
		},
	};
}

/** Every element of a rendered tree (the jsx stub's { type, props }) that `match` takes. */
export function findAll(node, match, found = []) {
	if (Array.isArray(node)) {
		for (const child of node) findAll(child, match, found);
	} else if (node && typeof node === "object" && "props" in node) {
		if (match(node)) found.push(node);
		findAll(node.props?.children, match, found);
	}
	return found;
}

/** The text of an element, its children's included. */
export function textOf(node) {
	if (node === null || node === undefined || node === false || node === true) return "";
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(textOf).join("");
	if (typeof node === "object" && "props" in node) return textOf(node.props?.children);
	return "";
}

/** The one element whose own text, or a prop, matches. */
export function findOne(tree, match, what = "element") {
	const found = findAll(tree, match);
	if (found.length !== 1) throw new Error(`expected one ${what}, found ${found.length}`);
	return found[0];
}

/** A button (or anything with onClick) whose text includes `text`. */
export const byText = (type, text) => (node) =>
	node.type === type && textOf(node).includes(text);

/**
 * A page of the manager for one component: its modules over `fetch` and a
 * fresh browser (storage, window, document, timers the test moves), the
 * component run on the hooks runtime, its toasts recorded. `stubs` adds to the
 * standard ones (a manager module by its path under src, "hooks/useAuth").
 */
export function createPage({ fetch, hooks: firstHooks, storage = fakeStorage(), stubs = {}, pathname = "/", crypto = globalThis.crypto }) {
	let hooks = firstHooks;
	const toasts = [];
	const navigated = [];
	const timers = fakeTimers();
	const win = fakeEventTarget();
	const doc = fakeEventTarget({ getElementById: () => ({}), body: {} });
	const quiet = { log: () => {}, warn: () => {}, error: () => {}, info: () => {} };
	const modules = createAppModules({
		stubs: {
			...componentStubs(() => hooks, { toasts, navigate: (to) => navigated.push(to), pathname }),
			...stubs,
		},
		globals: {
			fetch,
			localStorage: storage,
			window: win,
			document: doc,
			setTimeout: timers.setTimeout,
			clearTimeout: timers.clearTimeout,
			console: quiet,
			crypto,
		},
	});
	return {
		modules,
		toasts,
		navigated,
		timers,
		win,
		doc,
		storage,
		/** mounts the default export of `path` with `props()` on every render */
		async mount(path, props) {
			const component = modules.load(path).default;
			hooks.mount(() => component(props()));
			hooks.render();
			await hooks.flush();
		},
		/** the person left the screen and came back: `path` is drawn anew, on a
		 * new hooks runtime, over the same page (its modules and their state) */
		async remount(nextHooks, path, props) {
			hooks = nextHooks;
			await this.mount(path, props);
		},
		tree: () => hooks.latest(),
		flush: () => hooks.flush(),
		/** the component, drawn again with the state it has */
		render: () => hooks.render(),
		/** moves the page's clock, then lets the component draw what changed */
		async advance(ms) {
			timers.advance(ms);
			await hooks.flush();
		},
	};
}

/** A promise and its resolve, for an answer the test releases. */
export function deferred() {
	let resolve;
	const promise = new Promise((r) => {
		resolve = r;
	});
	return { promise, resolve };
}
