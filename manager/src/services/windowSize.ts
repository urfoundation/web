/**
 * The window size numbers of the Generate Auth Client form, as the server
 * reads them (performance_profile.window_size), and the rules it refuses a
 * profile by, said here before a request is made.
 *
 * The form always names a window type, and the server gives a named window the
 * sizes it is sent: without a maximum of at least 1 it could hold no provider,
 * so the server refuses it, whichever other number was given. A blank number,
 * or 0, is not given. With none given nothing is sent, and the server uses its
 * default window. A blank minimum is sent as 1, the default window's.
 */
import type { WindowSizeSettings } from "./types";

/** the inputs' text, as typed */
export interface WindowSizeInputs {
  min: string;
  max: string;
  hardMax: string;
  reconnectScale: string;
  keepHealthiestCount: string;
  ulimit: string;
}

export interface WindowSizeProblem {
  /** the input it is about */
  field: keyof WindowSizeInputs;
  text: string;
}

export interface WindowSizeResult {
  /** what to send; absent for the server's default window */
  windowSize?: WindowSizeSettings;
  /** why nothing can be sent */
  problem?: WindowSizeProblem;
}

const COUNTS = [
  ["min", "Window Size Min"],
  ["max", "Window Size Max"],
  ["hardMax", "Window Size Hard Max"],
  ["keepHealthiestCount", "Keep Healthiest Count"],
  ["ulimit", "ULimit"],
] as const;

export const WINDOW_SIZE_NOTE =
  "Leave these numbers blank for the defaults. If you set any of them, set Window Size Max too. " +
  "A hosted proxy holds only a few providers at once, so it lowers larger values.";

export const WINDOW_SIZE_MAX_NEEDED = "Set Window Size Max to at least 1.";
export const WINDOW_SIZE_MAX_BELOW_MIN = "Window Size Max must be at least Window Size Min.";
export const WINDOW_SIZE_RECONNECT_SCALE_INVALID = "Window Size Reconnect Scale must be a number, 0 or more.";

export function windowSizeCountInvalid(label: string): string {
  return `${label} must be a whole number, 0 or more.`;
}

/** The window size to send for the inputs, or why the server would refuse it. */
export function windowSizeFromInputs(inputs: WindowSizeInputs): WindowSizeResult {
  for (const [field, label] of COUNTS) {
    const value = Number(inputs[field]);
    if (!Number.isSafeInteger(value) || value < 0) {
      return { problem: { field, text: windowSizeCountInvalid(label) } };
    }
  }
  const reconnectScale = Number(inputs.reconnectScale);
  if (!Number.isFinite(reconnectScale) || reconnectScale < 0) {
    return { problem: { field: "reconnectScale", text: WINDOW_SIZE_RECONNECT_SCALE_INVALID } };
  }

  const given = Object.values(inputs).some((value) => Number(value) !== 0);
  if (!given) return {};

  const max = Number(inputs.max);
  if (max < 1) return { problem: { field: "max", text: WINDOW_SIZE_MAX_NEEDED } };
  const min = inputs.min.trim() === "" ? 1 : Number(inputs.min);
  if (max < min) return { problem: { field: "max", text: WINDOW_SIZE_MAX_BELOW_MIN } };

  const windowSize: WindowSizeSettings = { window_size_min: min, window_size_max: max };
  const hardMax = Number(inputs.hardMax);
  const keepHealthiestCount = Number(inputs.keepHealthiestCount);
  const ulimit = Number(inputs.ulimit);
  if (hardMax) windowSize.window_size_hard_max = hardMax;
  if (reconnectScale) windowSize.window_size_reconnect_scale = reconnectScale;
  if (keepHealthiestCount) windowSize.keep_healthiest_count = keepHealthiestCount;
  if (ulimit) windowSize.ulimit = ulimit;
  return { windowSize };
}
