import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, CheckCircle, TicketCheck } from "lucide-react";
import {
  fetchNetworkTransferBalanceCodes,
  redeemTransferBalanceCode,
} from "../services/api";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import { errorTexts } from "../services/errorText";
import { redeemAndRecheck } from "../services/redeemFlow";
import { useCooldown, useStillWorking } from "../hooks/useKeyedProgress";

interface RedeemTransferBalanceCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type ModalState = "initial" | "loading" | "success";

/**
 * Redeem a balance code. A redeem whose outcome is unknown is re-checked
 * against the network's redeemed codes (services/redeemFlow.ts, WEB-5), so one
 * that went through is reported as done, never as a failure.
 */
const RedeemTransferBalanceCodeModal: React.FC<RedeemTransferBalanceCodeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { token } = useAuth();
  const modalRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ModalState>("initial");
  const balanceCodeInputRef = useRef<HTMLInputElement>(null);
  const [balanceCodeFocused, setBalanceCodeFocused] = useState<boolean>(false);
  const [isBalanceCodeValid, setIsBalanceCodeValid] = useState<boolean>(false);
  // the code of the last redeem whose outcome stayed unknown: its retry's
  // "already redeemed" is the redeem that went through
  const lastUnknownCode = useRef("");
  const stillWorking = useStillWorking(state === "loading");
  const [coolingDown, startCooldown] = useCooldown();


  useEffect(() => {
    if (isOpen) {
      setState("initial");
      setIsBalanceCodeValid(false);
      if (balanceCodeInputRef.current) {
        balanceCodeInputRef.current.value = "";
      }
      setTimeout(() => {
        balanceCodeInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (state === "success") {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && state !== "loading") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, state]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as Node) &&
        isOpen &&
        state !== "loading"
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose, state]);

  const handleRedeemTransferBalance = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!token) {
        toast.error("You must be logged in to redeem a balance code.");
        return
    }

    const balanceCode = balanceCodeInputRef.current?.value?.toString().trim();

    if (!balanceCode || balanceCode.length !== 26) {
      toast.error("Please enter a valid 26-character balance code.");
      return;
    }

    if (state === "loading") return;
    setState("loading");

    try {
      const outcome = await redeemAndRecheck(
        { redeemTransferBalanceCode, fetchNetworkTransferBalanceCodes },
        token,
        balanceCode,
        lastUnknownCode.current
      );

      if (outcome.outcome === "done") {
        lastUnknownCode.current = "";
        setState("success");
        toast.success("Transfer balance redeemed!");
        onSuccess();
        return;
      }
      lastUnknownCode.current = outcome.outcome === "unknown" ? balanceCode : "";
      toast.error(outcome.text);
      if (0 < outcome.retryAfterMillis) startCooldown(outcome.retryAfterMillis);
      setState("initial");
    } catch {
      toast.error(errorTexts.api_error_failed);
      setState("initial");
    }
  };

  if (!isOpen) return null;

  const portalRoot = document.getElementById('portal-root');
  if (!portalRoot) return null;

  return createPortal(
    <div className="fixed inset-0 z-9999 bg-ur-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn overflow-visible">
      <div
        ref={modalRef}
        className="bg-ur-panel rounded-ur shadow-ur-flat max-w-md w-full mx-auto animate-scaleIn border border-ur-border"
      >
        <div className="flex items-start justify-between p-6 border-b border-ur-border">
          <div className="flex items-center space-x-3">
            <div className="shrink-0 p-2 bg-ur-green rounded-lg">
              <TicketCheck size={20} className="text-ur-black" />
            </div>
            <h3 className="text-lg font-medium text-ur-white">Redeem Transfer Balance Code</h3>
          </div>
          {state !== "loading" && (
            <button
              onClick={onClose}
              className="text-ur-gray hover:text-ur-white focus:outline-hidden focus:text-ur-white transition-colors p-1 rounded-lg hover:bg-ur-raised"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="p-6">
          {state === "success" ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-ur-green/20 rounded-full mb-4">
                <CheckCircle size={32} className="text-ur-green" />
              </div>
              <h4 className="text-lg font-medium text-ur-green mb-2">
                Transfer Balance Code Redeemed Successfully
              </h4>
            </div>
          ) : (
            <form onSubmit={handleRedeemTransferBalance}>
              <div className="mb-6">
                <input
                    id="redeemBalanceCode"
                    type="text"
                    ref={balanceCodeInputRef}
                    onFocus={() => setBalanceCodeFocused(true)}
                    onBlur={() => setBalanceCodeFocused(false)}
                    onChange={(e) =>
                        setIsBalanceCodeValid(
                            e.target.value.trim().length === 26,
                        )
                    }
                    className={`w-full px-4 py-3 bg-ur-raised border rounded-lg focus:ring-2 focus:ring-ur-blue focus:border-ur-blue transition-all duration-300 text-ur-white placeholder-ur-gray-dark ${
 balanceCodeFocused
 ? "shadow-ur-flat"
                            : ""
                    } ${
                        isBalanceCodeValid
                            ? "border-ur-green"
                            : "border-ur-border"
                    }`}
                    placeholder="Enter your transfer balance code"
                    disabled={state === "loading"}
                    aria-label="Transfer balance code"
                    aria-describedby="balance-code-help"
                    maxLength={26}
                    autoComplete="off"
                    required
                />

                <p id="balance-code-help" className="text-ur-gray-dark text-sm mt-3">
                  Redeeming transfer balance will add data credit to your network.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-ur-raised hover:bg-ur-hover text-ur-white rounded-lg transition-colors border border-ur-border"
                  disabled={state === "loading"}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={state === "loading" || coolingDown || !isBalanceCodeValid}
                  className={`px-4 py-2 bg-ur-green text-ur-black rounded-lg transition-all duration-200 ${
 state === "loading" || coolingDown || !isBalanceCodeValid
                      ? "opacity-70 cursor-not-allowed"
                      : "hover:bg-ur-green "
                  }`}
                >
                  {state === "loading" ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-ur-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {stillWorking ? errorTexts.api_still_working : "Redeeming..."}
                    </span>
                  ) : (
                    "Redeem"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    portalRoot
  );
};

export default RedeemTransferBalanceCodeModal;
