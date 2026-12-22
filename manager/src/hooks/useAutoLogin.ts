import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "./useAuth";
import {
	authCodeAccountDecision,
	parseJwtClaims,
	takeAuthCode,
	type JwtClaims,
} from "../services/authCodeUrl";

export interface PendingAccountSwitch {
	currentNetwork: string;
	linkNetwork: string;
}

export interface PendingLinkSignIn {
	linkNetwork: string;
}

const AUTH_CODE_LINK_INVALID =
	"This sign-in link could not be used. It may have expired or already been used.";

// ?auth_code=<code> (ur.io's Operator Client UI; see services/authCodeUrl).
// The code leaves the url first, whether or not it is needed. Then it changes
// nothing for the network already signed in, and otherwise waits for an
// answer: "Sign in to <network>?" while signed out (pendingSignIn), the switch
// prompt while another network is signed in (pendingSwitch). Any page or app
// can open a link with a code, so it never signs in unasked.
//
// A question waits for the person, and another tab can sign in meanwhile. So
// the answer is held against the sign-in the browser has by then, and one that
// the question did not name is asked about first.
export function useAutoLogin() {
	const navigate = useNavigate();
	const location = useLocation();
	const {
		token,
		setToken,
		storedToken,
		exchangeAuthCode,
		commitToken,
		isLoading,
		setIsAutoLoginAttempted,
	} = useAuth();
	const handledRef = useRef(false);
	const linkedJwtRef = useRef<string | null>(null);
	// the network the switch prompt says is signed in
	const askedAboutRef = useRef<string | null>(null);
	const [pendingSwitch, setPendingSwitch] =
		useState<PendingAccountSwitch | null>(null);
	const [pendingSignIn, setPendingSignIn] =
		useState<PendingLinkSignIn | null>(null);

	/** The sign-in the browser holds now, which another tab may have made since
	 * this page read its own; a browser that keeps none has this page's. */
	const signedInNow = useCallback(
		() => storedToken() ?? token,
		[storedToken, token],
	);

	/** This page goes on with the browser's sign-in, whichever tab made it. */
	const follow = useCallback(
		(jwt: string | null) => {
			if (jwt !== null && jwt !== token) {
				setToken(jwt);
			}
		},
		[setToken, token],
	);

	const askToSwitch = useCallback(
		(current: JwtClaims | null, linked: JwtClaims | null) => {
			askedAboutRef.current = String(current?.network_id ?? "").toLowerCase();
			setPendingSwitch({
				currentNetwork: current?.network_name ?? "",
				linkNetwork: linked?.network_name ?? "",
			});
		},
		[],
	);

	useEffect(() => {
		const { authCode, search } = takeAuthCode(location.search);
		if (search === null) {
			return;
		}

		navigate(
			{ pathname: location.pathname, search, hash: location.hash },
			{ replace: true },
		);

		if (!authCode || handledRef.current) {
			return;
		}
		handledRef.current = true;

		setIsAutoLoginAttempted(true);
		console.info("Attempting auto login");

		exchangeAuthCode(authCode).then((response) => {
			const jwt = response.error ? null : (response.by_jwt ?? null);
			const linked = parseJwtClaims(jwt);
			const signedIn = signedInNow();
			const current = parseJwtClaims(signedIn);

			switch (authCodeAccountDecision(current, linked)) {
				case "confirm-sign-in":
					linkedJwtRef.current = jwt;
					setPendingSignIn({ linkNetwork: linked?.network_name ?? "" });
					setIsAutoLoginAttempted(false);
					return;
				case "same-account":
					follow(signedIn);
					setIsAutoLoginAttempted(false);
					return;
				case "ask-to-switch":
					linkedJwtRef.current = jwt;
					follow(signedIn);
					askToSwitch(current, linked);
					setIsAutoLoginAttempted(false);
					return;
				default:
					console.error(
						"Auto login failed: ",
						response.error?.message || "Invalid response received",
					);
					toast.error(AUTH_CODE_LINK_INVALID);
					setIsAutoLoginAttempted(false);
			}
		});
	}, [
		location,
		navigate,
		signedInNow,
		follow,
		askToSwitch,
		exchangeAuthCode,
		setIsAutoLoginAttempted,
	]);

	/** Yes to a question about `askedAbout`, the network that was signed in when it
	 * was asked (null: none). Another one that is signed in now is asked about. */
	const agree = (askedAbout: string | null, message: string) => {
		const jwt = linkedJwtRef.current;
		linkedJwtRef.current = null;
		setPendingSwitch(null);
		setPendingSignIn(null);
		if (!jwt) {
			return;
		}
		const linked = parseJwtClaims(jwt);
		const signedIn = signedInNow();
		const current = parseJwtClaims(signedIn);
		const decision = authCodeAccountDecision(current, linked);
		if (decision === "same-account") {
			follow(signedIn);
			return;
		}
		if (
			decision === "ask-to-switch" &&
			String(current?.network_id).toLowerCase() !== askedAbout
		) {
			linkedJwtRef.current = jwt;
			follow(signedIn);
			askToSwitch(current, linked);
			return;
		}
		commitToken(jwt, message);
	};

	const confirmSwitch = () => agree(askedAboutRef.current, "Switched accounts");

	const cancelSwitch = () => {
		linkedJwtRef.current = null;
		setPendingSwitch(null);
	};

	const confirmSignIn = () => agree(null, "Login successful");

	const cancelSignIn = () => {
		linkedJwtRef.current = null;
		setPendingSignIn(null);
		follow(signedInNow());
	};

	return {
		inProgress: isLoading,
		pendingSwitch,
		confirmSwitch,
		cancelSwitch,
		pendingSignIn,
		confirmSignIn,
		cancelSignIn,
	};
}
