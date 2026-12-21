import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Key,
  Plus,
  Trash2,
  Clock,
  AlertCircle,
  Shield,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { fetchApiKeys, deleteApiKey } from "../services/api";
import type { ApiKeyMetadata } from "../services/api";
import { errorResultText, errorTexts } from "../services/errorText";
import { apiKeyFlow } from "../services/flows";
import { useCooldown, useFlowState, useStillWorking } from "../hooks/useKeyedProgress";
import toast from "react-hot-toast";
import ApiKeyCreatedModal from "./ApiKeyCreatedModal";
import ApiKeyDeleteModal from "./ApiKeyDeleteModal";

/**
 * The network's API keys. Creating one is services/apiKeyFlow.ts's (WEB-7):
 * a secret that arrives after the person left the page is shown when they come
 * back, and a create whose outcome is unknown re-reads the list, offering to
 * delete a key that may have been made with a secret nobody holds.
 */
const ApiKeysSection: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [keys, setKeys] = useState<ApiKeyMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState("");
  const creation = apiKeyFlow.stateFor(token);
  useFlowState(apiKeyFlow.store);
  const isCreating = creation.busy;
  const createdKey = creation.created;
  const stillWorking = useStillWorking(isCreating);
  const [coolingDown, startCooldown] = useCooldown();

  const [deleteTarget, setDeleteTarget] = useState<ApiKeyMetadata | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadKeys = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const result = await fetchApiKeys(token);
      if (result.error) {
        toast.error(errorResultText(result.error));
      } else {
        setKeys(result.api_keys);
      }
    } catch {
      toast.error("Failed to load API keys");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  const handleCreate = async () => {
    if (!token || !newKeyName.trim() || isCreating) return;

    await apiKeyFlow.create(
      token,
      newKeyName.trim(),
      keys.map((key) => key.id)
    );
    const outcome = apiKeyFlow.stateFor(token);
    if (outcome.created) {
      setNewKeyName("");
      toast.success("API key created successfully!");
    } else if (outcome.notice) {
      toast.error(outcome.notice.text);
      if (0 < outcome.retryAfterMillis) startCooldown(outcome.retryAfterMillis);
    }
    // the list shows what the call did, whatever it answered
    if (outcome.keys) {
      setKeys(outcome.keys);
    } else {
      loadKeys();
    }
  };

  const handleDelete = async () => {
    if (!token || !deleteTarget) return;

    setIsDeleting(true);
    try {
      const result = await deleteApiKey(token, deleteTarget.id);
      if (result.error) {
        toast.error(errorResultText(result.error));
      } else {
        toast.success("API key deleted");
        if (creation.notice?.orphan?.id === deleteTarget.id) {
          apiKeyFlow.dismissNotice();
        }
        setDeleteTarget(null);
        loadKeys();
      }
    } catch {
      toast.error("Failed to delete API key");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-8">
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-staggerFadeUp"
        style={{ animationDelay: "0.05s" }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/account")}
            className="p-2 bg-ur-raised hover:bg-ur-hover rounded-lg transition-colors border border-ur-border"
          >
            <ArrowLeft size={20} className="text-ur-gray" />
          </button>
          <div>
            <h2 className="text-3xl font-bold text-ur-white flex items-center gap-3">
              <div className="p-2 bg-ur-yellow-light rounded-ur">
                <Key className="text-ur-black" size={28} />
              </div>
              API Key Management
            </h2>
            <p className="text-ur-gray mt-2">
              Create and manage API keys for programmatic access
            </p>
          </div>
        </div>
      </div>

      <div
        className="bg-ur-panel rounded-ur shadow-ur-flat overflow-hidden border border-ur-border animate-staggerFadeUp"
        style={{ animationDelay: "0.1s" }}
      >
        <div className="bg-ur-raised px-6 py-4 border-b border-ur-border">
          <div className="flex items-center gap-3">
            <Plus size={20} className="text-ur-white" />
            <div>
              <h3 className="font-medium text-ur-white">Create New API Key</h3>
              <p className="text-ur-gray text-sm mt-1">
                Generate a new key for programmatic access to your account
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-ur-yellow-light/10 p-4 rounded-lg border border-ur-yellow-light/30">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className="text-ur-yellow-light" />
              <span className="text-sm font-medium text-ur-yellow-light">
                Security Notice
              </span>
            </div>
            <p className="text-xs text-ur-yellow-light">
              API keys grant full access to your account via the API. Keep them
              secret and never share them publicly. The key value is only shown
              once at creation time.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-ur-gray mb-2">
              Key Name
            </label>
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="e.g., Production Server, CI/CD Pipeline"
              className="w-full px-4 py-3 bg-ur-raised border border-ur-border rounded-lg focus:ring-2 focus:ring-ur-blue focus:border-ur-blue transition-all duration-200 text-ur-white placeholder-ur-gray-dark"
              disabled={isCreating || coolingDown}
              onKeyDown={(e) => {
                if (e.key === "Enter" && newKeyName.trim()) handleCreate();
              }}
            />
            <p className="text-xs text-ur-gray mt-1">
              A descriptive name to help you identify this key later
            </p>
          </div>

          <button
            onClick={handleCreate}
            disabled={isCreating || coolingDown || !newKeyName.trim()}
            className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-medium transition-all duration-200 ${
 isCreating || coolingDown || !newKeyName.trim()
 ? "bg-ur-hover cursor-not-allowed border border-ur-border text-ur-gray"
                : "bg-ur-yellow-light hover:bg-ur-yellow-light/90 text-ur-black border border-ur-yellow-light transform hover:scale-[1.02]"
            }`}
          >
            {isCreating ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-ur-gray"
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
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                {stillWorking ? errorTexts.api_still_working : "Creating API Key..."}
              </>
            ) : (
              <>
                <Plus size={20} />
                Generate API Key
              </>
            )}
          </button>

          {creation.notice && (
            <div className="bg-ur-coral/15 border border-ur-coral p-4 rounded-ur flex items-start gap-3">
              <AlertCircle size={20} className="text-ur-coral mt-0.5 shrink-0" />
              <div className="space-y-2">
                <p className="text-ur-coral text-sm">{creation.notice.text}</p>
                {creation.notice.orphan && (
                  <button
                    onClick={() => setDeleteTarget(creation.notice?.orphan ?? null)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-ur-coral border border-ur-coral/40 hover:bg-ur-coral/10 transition-colors duration-100"
                  >
                    <Trash2 size={14} />
                    Delete it
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className="bg-ur-panel rounded-ur shadow-ur-flat overflow-hidden border border-ur-border animate-staggerFadeUp"
        style={{ animationDelay: "0.15s" }}
      >
        <div className="bg-ur-raised px-6 py-4 border-b border-ur-border">
          <div className="flex items-center gap-3">
            <Key size={20} className="text-ur-white" />
            <div>
              <h3 className="font-medium text-ur-white">Your API Keys</h3>
              <p className="text-ur-white text-sm mt-1">
                {keys.length} key{keys.length !== 1 ? "s" : ""} registered
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <svg
                className="animate-spin h-8 w-8 text-ur-gray"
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
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
          ) : keys.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-ur-raised/50 rounded-full mb-4">
                <Key size={28} className="text-ur-gray-dark" />
              </div>
              <p className="text-ur-gray font-medium">No API keys yet</p>
              <p className="text-ur-gray-dark text-sm mt-1">
                Create your first API key above to get started
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {keys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-4 bg-ur-raised/50 rounded-lg border border-ur-border hover:border-ur-active transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="p-2 bg-ur-hover rounded-lg shrink-0">
                      <Key size={16} className="text-ur-yellow-light" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-ur-white font-medium truncate">
                        {key.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Clock size={12} className="text-ur-gray-dark" />
                        <span className="text-xs text-ur-gray">
                          Created {formatDate(key.create_time)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(key)}
                    className="shrink-0 p-2 text-ur-gray hover:text-ur-coral hover:bg-ur-coral/10 rounded-lg transition-all duration-200 ml-3"
                    title="Delete key"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {!isLoading && keys.length > 0 && (
            <div className="mt-4 flex items-start gap-2 p-3 bg-ur-raised/30 rounded-lg border border-ur-border/50">
              <AlertCircle
                size={14}
                className="text-ur-gray-dark shrink-0 mt-0.5"
              />
              <p className="text-xs text-ur-gray-dark">
                API key values are not stored and cannot be retrieved after
                creation. If you lose a key, delete it and create a new one.
              </p>
            </div>
          )}
        </div>
      </div>

      <ApiKeyCreatedModal
        isOpen={!!createdKey}
        onClose={() => apiKeyFlow.createdShown()}
        apiKey={createdKey?.apiKey ?? ""}
        keyName={createdKey?.name ?? ""}
      />

      <ApiKeyDeleteModal
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        keyName={deleteTarget?.name ?? ""}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default ApiKeysSection;
