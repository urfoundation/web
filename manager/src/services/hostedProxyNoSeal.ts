/**
 * The no-sealed-session notes of the Generate Auth Client form and its result.
 *
 * A hosted proxy has no sealed session, whatever its protocol: its end of the
 * connection runs inside the operator, so it is not sealed to the provider the
 * way the URnetwork apps seal theirs (owner, 2026-12-14). Where the manager
 * makes a proxy and shows its credentials, it says so in the words ur.io's
 * create flow uses (localizations site_https_socks_no_seal and
 * site_wireguard_no_seal; the manager is English only), with the app as the
 * most private path: the HTTPS and SOCKS note above the form and beside the
 * URLs, the WireGuard note under its switch once it is on and with the config.
 */
export const HTTPS_SOCKS_NO_SEAL_NOTE =
  "HTTPS and SOCKS have no sealed session: the connection ends on our servers. " +
  "Where a device can run the URnetwork app, the app is the most private path.";

export const WIREGUARD_NO_SEAL_NOTE =
  "WireGuard has no sealed session: the connection ends on our servers. " +
  "Where a device can run the URnetwork app, the app is the most private path.";
