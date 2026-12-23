"use client";

import { useEffect, useState } from "react";
import { useAccount, useWatchAsset } from "wagmi";

function getFriendlyWatchAssetError(err, type) {
  const code = err?.code ?? err?.cause?.code;
  const msg = String(err?.shortMessage || err?.message || "").toLowerCase();

  if (code === 4001 || msg.includes("rejected") || msg.includes("denied")) {
    return "Request rejected in wallet.";
  }

  if (
    type === "ERC721" &&
    (code === 4200 ||
      code === -32601 ||
      msg.includes("not supported") ||
      msg.includes("unsupported") ||
      msg.includes("method not found") ||
      msg.includes("erc721"))
  ) {
    return "This wallet doesn't support automatic NFT import. Add it manually in your wallet using the contract address and Token ID.";
  }

  if (
    type === "ERC721" &&
    (msg.includes("owner") || msg.includes("tokenid") || msg.includes("nonexistent"))
  ) {
    return "Wallet could not verify ownership of that Token ID on the active network.";
  }

  return err?.shortMessage || "Could not import asset into wallet.";
}

/**
 * Prompts the connected wallet (via EIP-747 `wallet_watchAsset`) to import
 * a deployed ERC20 token or an ERC721 NFT by contract address (and tokenId for NFTs).
 */
export function ImportToWalletButton({
  type = "ERC20",
  address,
  symbol = "",
  decimals = 18,
  tokenId,
  mintedCount,
  image,
  size = "md",
  className = "",
}) {
  const { isConnected } = useAccount();
  const { watchAssetAsync } = useWatchAsset();

  const [status, setStatus] = useState("idle"); // idle | pending | success | error
  const [feedback, setFeedback] = useState("");
  const [editingTokenId, setEditingTokenId] = useState(false);
  const [inputTokenId, setInputTokenId] = useState("0");

  useEffect(() => {
    if (status !== "success") return undefined;
    const timer = setTimeout(() => {
      setStatus("idle");
      setFeedback("");
    }, 3000);
    return () => clearTimeout(timer);
  }, [status]);

  if (!address) return null;

  const hasKnownTokenId = tokenId !== undefined && tokenId !== null && tokenId !== "";
  const mintedTotal =
    mintedCount !== undefined && mintedCount !== null ? Number(mintedCount) : null;
  const noNftsMinted = type === "ERC721" && !hasKnownTokenId && mintedTotal === 0;
  const missingErc20Meta = type === "ERC20" && !symbol;

  const sizeClass =
    size === "sm"
      ? "px-2.5 py-1.5 text-xs rounded-md"
      : "px-3.5 py-2 text-xs rounded-md";

  async function submitImport(resolvedTokenId) {
    setStatus("pending");
    setFeedback("");

    try {
      const params =
        type === "ERC721"
          ? {
              type: "ERC721",
              options: {
                address,
                tokenId: String(resolvedTokenId),
              },
            }
          : {
              type: "ERC20",
              options: {
                address,
                symbol: symbol.slice(0, 11),
                decimals,
                ...(image ? { image } : {}),
              },
            };

      const added = await watchAssetAsync(params);
      if (added) {
        setStatus("success");
        setFeedback(type === "ERC721" ? `NFT #${resolvedTokenId} imported` : "Token imported");
        setEditingTokenId(false);
      } else {
        setStatus("idle");
      }
    } catch (err) {
      setStatus("error");
      setFeedback(getFriendlyWatchAssetError(err, type));
    }
  }

  function handlePrimaryClick() {
    if (!isConnected || status === "pending") return;

    if (type === "ERC721" && !hasKnownTokenId) {
      setStatus("idle");
      setFeedback("");
      setEditingTokenId(true);
      return;
    }

    submitImport(tokenId);
  }

  function handleTokenIdConfirm() {
    const trimmed = inputTokenId.trim();
    if (!/^\d+$/.test(trimmed)) {
      setStatus("error");
      setFeedback("Enter a valid numeric Token ID (0 or higher).");
      return;
    }
    if (mintedTotal !== null && Number(trimmed) >= mintedTotal) {
      setStatus("error");
      setFeedback(`Token ID must be between 0 and ${mintedTotal - 1}.`);
      return;
    }
    submitImport(trimmed);
  }

  const label =
    status === "pending"
      ? "Importing..."
      : status === "success"
        ? feedback
        : noNftsMinted
          ? "Mint NFT first"
          : type === "ERC721"
            ? hasKnownTokenId
              ? `Import NFT #${tokenId} to Wallet`
              : "Import NFT"
            : "Import Token to Wallet";

  const buttonTone =
    status === "success"
      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
      : "border-violet-500/40 bg-violet-600/20 text-violet-200 hover:bg-violet-600/35";

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      {editingTokenId ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="sr-only" htmlFor={`token-id-${address}`}>
            Token ID
          </label>
          <input
            id={`token-id-${address}`}
            type="number"
            min={0}
            max={mintedTotal !== null && mintedTotal > 0 ? mintedTotal - 1 : undefined}
            value={inputTokenId}
            onChange={(e) => setInputTokenId(e.target.value)}
            disabled={status === "pending"}
            placeholder="ID"
            className="w-20 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs font-mono text-zinc-100 focus:border-violet-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleTokenIdConfirm}
            disabled={status === "pending" || !isConnected}
            className="rounded-md bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {status === "pending" ? "Adding..." : "Add"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingTokenId(false);
              setStatus("idle");
              setFeedback("");
            }}
            disabled={status === "pending"}
            className="rounded-md border border-white/10 px-2 py-1 text-xs text-zinc-400 hover:text-zinc-200"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handlePrimaryClick}
          disabled={!isConnected || status === "pending" || noNftsMinted || missingErc20Meta}
          title={
            noNftsMinted
              ? "Mint at least 1 NFT from this collection before importing to your wallet"
              : !isConnected
                ? "Connect your wallet to import"
                : undefined
          }
          className={`inline-flex items-center gap-1.5 border font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sizeClass} ${buttonTone}`}
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {status === "success" ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            )}
          </svg>
          <span>{label}</span>
        </button>
      )}

      {status === "error" && feedback && (
        <p className="max-w-xs text-xs text-amber-300">{feedback}</p>
      )}
    </div>
  );
}
