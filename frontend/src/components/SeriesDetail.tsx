import { useState, useMemo, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Shield, Sword, Zap, Trophy, ArrowLeft, TrendingUp, Lock, Unlock, AlertTriangle, Loader2, ExternalLink, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { formatEther } from "viem";
import { useAccount } from "wagmi";
import React from "react";
import {
  useSeriesDetails,
  useTierStats,
  useSeriesPlayers,
  useEnterSeries,
  useSettleSeries,
  useClaimPrize,
  useClaimRefund,
  useAutoReveal
} from "@/hooks/useLightningHooks";
import { toast } from "sonner";

const TIERS = [
  { id: 0, name: "APEX", color: "text-neon-pink", border: "border-neon-pink", bg: "bg-neon-pink/10", icon: Shield },
  { id: 1, name: "SURGE", color: "text-neon-blue", border: "border-neon-blue", bg: "bg-neon-blue/10", icon: Zap },
  { id: 2, name: "DRIFT", color: "text-neon-green", border: "border-neon-green", bg: "bg-neon-green/10", icon: Sword }
] as const;

type SeriesDetailTuple = [
  string,
  bigint,
  bigint,
  bigint,
  boolean,
  boolean,
  boolean,
  boolean,
  number,
  bigint
];

type TierStat = {
  exposureCipher: string;
  revealedExposure: bigint;
  entrants: bigint;
};

export function SeriesDetail() {
  const { id: seriesId } = useParams();
  const { address: userAddress } = useAccount();
  const [selectedTier, setSelectedTier] = useState(0);
  const [weightInput, setWeightInput] = useState("10");

  if (!seriesId) {
    return <div className="text-red-400">Series ID missing</div>;
  }

  const { data: detail, isLoading: detailLoading, refetch: refetchDetail } = useSeriesDetails(seriesId);
  const { data: tierStats, refetch: refetchTierStats } = useTierStats(seriesId);
  const { data: players, refetch: refetchPlayers } = useSeriesPlayers(seriesId);

  const { enterSeries, isPending: enterPending, isSuccess: enterSuccess, error: enterError, hash: enterHash } = useEnterSeries(seriesId);
  const { autoReveal, isPending: autoRevealPending } = useAutoReveal(seriesId);
  const { settle, isPending: settlePending, isSuccess: settleSuccess, error: settleError, hash: settleHash } = useSettleSeries(seriesId);
  const { claimPrize, isPending: claimPrizePending, isSuccess: claimPrizeSuccess, error: claimPrizeError, hash: claimPrizeHash } = useClaimPrize(seriesId);
  const { claimRefund, isPending: claimRefundPending, isSuccess: claimRefundSuccess, error: claimRefundError, hash: claimRefundHash } = useClaimRefund(seriesId);

  // Transaction monitoring: Enter Series
  useEffect(() => {
    if (enterHash) {
      const txHash = enterHash as `0x${string}`;
      toast.loading(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-semibold">Transaction Pending...</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        {
          id: txHash,
          duration: Infinity
        }
      );
    }
  }, [enterHash]);

  useEffect(() => {
    if (enterSuccess && enterHash) {
      const txHash = enterHash as `0x${string}`;
      toast.success(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-neon-green" />
            <span className="font-semibold">Entry Successful!</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        {
          id: txHash,
          duration: 10000
        }
      );
      // Refresh data after successful entry
      setTimeout(() => {
        refetchPlayers();
        refetchTierStats();
        refetchDetail();
      }, 2000);
    }
  }, [enterSuccess, enterHash, refetchPlayers, refetchTierStats, refetchDetail]);

  useEffect(() => {
    if (enterError) {
      toast.error(
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Transaction Failed</span>
          <span className="text-sm opacity-90">{enterError.message}</span>
        </div>,
        { duration: 8000 }
      );
    }
  }, [enterError]);

  // Transaction monitoring: Settle Series
  useEffect(() => {
    if (settleHash) {
      const txHash = settleHash as `0x${string}`;
      toast.loading(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-semibold">Settling Series...</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: Infinity }
      );
    }
  }, [settleHash]);

  useEffect(() => {
    if (settleSuccess && settleHash) {
      const txHash = settleHash as `0x${string}`;
      toast.success(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="font-semibold">Series Settled Successfully!</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: 10000 }
      );
    }
  }, [settleSuccess, settleHash]);

  useEffect(() => {
    if (settleError) {
      toast.error(
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Settlement Failed</span>
          <span className="text-sm opacity-90">{settleError.message}</span>
        </div>,
        { duration: 8000 }
      );
    }
  }, [settleError]);

  // Transaction monitoring: Claim Prize
  useEffect(() => {
    if (claimPrizeHash) {
      const txHash = claimPrizeHash as `0x${string}`;
      toast.loading(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-semibold">Claiming Prize...</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: Infinity }
      );
    }
  }, [claimPrizeHash]);

  useEffect(() => {
    if (claimPrizeSuccess && claimPrizeHash) {
      const txHash = claimPrizeHash as `0x${string}`;
      toast.success(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="font-semibold">Prize Claimed Successfully!</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: 10000 }
      );
    }
  }, [claimPrizeSuccess, claimPrizeHash]);

  useEffect(() => {
    if (claimPrizeError) {
      toast.error(
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Claim Prize Failed</span>
          <span className="text-sm opacity-90">{claimPrizeError.message}</span>
        </div>,
        { duration: 8000 }
      );
    }
  }, [claimPrizeError]);

  // Transaction monitoring: Claim Refund
  useEffect(() => {
    if (claimRefundHash) {
      const txHash = claimRefundHash as `0x${string}`;
      toast.loading(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-semibold">Claiming Refund...</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: Infinity }
      );
    }
  }, [claimRefundHash]);

  useEffect(() => {
    if (claimRefundSuccess && claimRefundHash) {
      const txHash = claimRefundHash as `0x${string}`;
      toast.success(
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="font-semibold">Refund Claimed Successfully!</span>
          </div>
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-neon-cyan hover:text-neon-cyan/80 underline text-sm font-bold"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4" />
            View on Etherscan
          </a>
        </div>,
        { id: txHash, duration: 10000 }
      );
    }
  }, [claimRefundSuccess, claimRefundHash]);

  useEffect(() => {
    if (claimRefundError) {
      toast.error(
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Claim Refund Failed</span>
          <span className="text-sm opacity-90">{claimRefundError.message}</span>
        </div>,
        { duration: 8000 }
      );
    }
  }, [claimRefundError]);

  if (detailLoading) {
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading series detail...
      </div>
    );
  }

  if (!detail) {
    return <div className="text-red-400">Series {seriesId} does not exist or has been removed.</div>;
  }

  const [
    headline,
    entryFeeWei,
    lockTime,
    prizePoolWei,
    cancelled,
    exposuresReady,
    settled,
    pushAll,
    winningTier,
    winnerCount
  ] = detail as unknown as SeriesDetailTuple;

  const lockTimeMs = Number(lockTime) * 1000;
  const isLocked = Date.now() >= lockTimeMs;
  const entryFeeEth = formatEther(entryFeeWei);
  const prizePoolEth = formatEther(prizePoolWei);
  const tierList = tierStats as unknown as TierStat[] | undefined;
  const totalEntrants = tierList?.reduce((total, tier) => total + Number(tier?.entrants ?? 0n), 0) ?? 0;
  const playerPreview = useMemo(() => {
    if (!Array.isArray(players) || players.length === 0) return "None";
    return players.slice(0, 3).join(", ");
  }, [players]);

  const statusLabel = useMemo(() => {
    if (cancelled) return "Cancelled";
    if (!isLocked) return "Open";
    if (!exposuresReady) return "Awaiting Reveal";
    if (!settled) return "Ready to Settle";
    if (pushAll) return "Push / Refundable";
    return "Settled";
  }, [cancelled, exposuresReady, isLocked, pushAll, settled]);

  const statusIcon = cancelled ? AlertTriangle : !isLocked ? Unlock : Lock;

  // Check if current user has already entered this series
  const hasUserEntered = useMemo(() => {
    if (!userAddress || !players || !Array.isArray(players)) return false;
    return players.some((player: string) => player.toLowerCase() === userAddress.toLowerCase());
  }, [userAddress, players]);

  const handleEnter = async () => {
    const weight = Number(weightInput);
    if (!Number.isInteger(weight) || weight < 1 || weight > 100) {
      toast.error("Weight must be an integer between 1-100");
      return;
    }
    try {
      toast.info("Please confirm the transaction in your wallet...", { duration: 5000 });
      await enterSeries(selectedTier, weight, entryFeeWei);
    } catch (err) {
      const errorMessage = (err as Error).message;
      if (errorMessage.includes("User rejected") || errorMessage.includes("user rejected")) {
        toast.error("Transaction rejected by user");
      } else {
        toast.error(`Transaction failed: ${errorMessage}`);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Series List
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cyber-card p-6 rounded-xl">
          <h3 className="text-muted-foreground text-sm uppercase tracking-wider mb-1">Prize Pool</h3>
          <div className="text-3xl font-bold text-neon-purple flex items-center gap-2">
            <Trophy className="w-8 h-8" />
            {prizePoolEth} ETH
          </div>
        </div>
        <div className="cyber-card p-6 rounded-xl">
          <h3 className="text-muted-foreground text-sm uppercase tracking-wider mb-1">Status</h3>
          <div className="text-3xl font-bold text-white flex items-center gap-2">
            {React.createElement(statusIcon, {
              className: `w-8 h-8 ${statusLabel === "Open" ? "text-neon-green" : "text-neon-pink"}`
            })}
            {statusLabel}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Lock Time: {formatDistanceToNow(lockTimeMs, { addSuffix: true })}
          </p>
        </div>
        <div className="cyber-card p-6 rounded-xl">
          <h3 className="text-muted-foreground text-sm uppercase tracking-wider mb-1">Participants</h3>
          <div className="text-3xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-8 h-8 text-neon-cyan" />
            {totalEntrants}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Players: {playerPreview}</p>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-3xl font-display font-bold text-white">{headline}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            const tierData = tierList?.[tier.id];
            const entrants = Number(tierData?.entrants ?? 0n);
            const revealedExposure = Number(tierData?.revealedExposure ?? 0n);

            return (
              <motion.div
                key={tier.id}
                whileHover={{ y: -5 }}
                className={`relative cyber-card rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${selectedTier === tier.id ? `ring-2 ring-offset-2 ring-offset-black ${tier.border}` : "opacity-80"
                  }`}
                onClick={() => setSelectedTier(tier.id)}
              >
                <div className={`absolute inset-0 ${tier.bg} opacity-20`} />
                <div className="p-8 relative z-10 flex flex-col text-center h-full gap-3">
                  <div className={`w-20 h-20 rounded-full border-4 ${tier.border} flex items-center justify-center mx-auto`}>
                    <Icon className={`w-10 h-10 ${tier.color}`} />
                  </div>
                  <h3 className={`text-3xl font-display font-bold ${tier.color}`}>{tier.name}</h3>
                  <div className="text-sm text-muted-foreground">Entrants: {entrants}</div>
                  <div className="text-sm text-muted-foreground">
                    Revealed Exposure: {revealedExposure > 0 ? revealedExposure : "???"}
                  </div>
                  <div className="text-xs text-muted-foreground break-all">Cipher: {tierData?.exposureCipher}</div>
                  <div className="mt-auto">
                    <button
                      className={`w-full py-2 rounded font-bold uppercase tracking-widest transition-colors ${selectedTier === tier.id ? "bg-white text-black" : "bg-white/5 text-white"
                        }`}
                    >
                      {selectedTier === tier.id ? "Selected" : "Select Tier"}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="cyber-card p-8 rounded-xl border-t-4 border-neon-purple space-y-6">
        <h3 className="text-2xl font-display font-bold">Enter the Arena</h3>

        {hasUserEntered ? (
          // User has already entered - show participation status
          <div className="space-y-4">
            <div className="bg-neon-green/10 border-2 border-neon-green rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 className="w-8 h-8 text-neon-green" />
                <div>
                  <h4 className="text-xl font-bold text-neon-green">Entry Confirmed</h4>
                  <p className="text-sm text-gray-400">You have entered this series</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-neon-green/20">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Entry Fee</p>
                  <p className="text-lg font-bold text-white">{entryFeeEth} ETH</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Status</p>
                  <p className="text-lg font-bold text-neon-green">
                    {settled ? "Settled" : isLocked ? "Awaiting Results" : "Awaiting Lock"}
                  </p>
                </div>
              </div>
            </div>
            {!isLocked && !cancelled && (
              <p className="text-sm text-gray-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Series locks {formatDistanceToNow(lockTimeMs, { addSuffix: true })}. Please wait for results.
              </p>
            )}
            {isLocked && !exposuresReady && !cancelled && (
              <p className="text-sm text-yellow-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Locked. Awaiting exposure reveal and settlement.
              </p>
            )}
            {settled && !cancelled && (
              <p className="text-sm text-neon-cyan flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Series settled. Check prize/refund options below.
              </p>
            )}
          </div>
        ) : (
          // User has not entered yet - show entry form
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-400">Weight (1-100)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-4 text-xl font-mono focus:border-neon-purple outline-none"
                />
                <p className="text-xs text-muted-foreground">Automatically encrypted to externalEuint64 using fhEVM SDK.</p>
              </div>
              <div className="flex items-end">
                <button
                  className="w-full py-4 bg-neon-purple hover:bg-neon-purple/90 text-black font-bold text-xl rounded uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  disabled={enterPending || cancelled || settled || isLocked}
                  onClick={handleEnter}
                >
                  {enterPending ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    `Pay ${entryFeeEth} ETH`
                  )}
                </button>
              </div>
            </div>
            {cancelled && <p className="text-red-400 text-sm">This series has been cancelled. No further entries allowed.</p>}
            {isLocked && !cancelled && (
              <p className="text-yellow-400 text-sm">Lock time reached. No further entries allowed.</p>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="cyber-card p-6 rounded-xl space-y-4">
          <h3 className="text-xl font-display font-bold">Auto Reveal Process</h3>
          <div className="bg-neon-cyan/10 border border-neon-cyan/30 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-300 mb-2">
              Click the button below to automatically complete:
            </p>
            <ol className="text-xs text-gray-400 space-y-1 ml-4 list-decimal">
              <li>Request public decryption of ciphertext handles</li>
              <li>Wait for decryption request confirmation</li>
              <li>Auto-fetch decrypted data from Gateway</li>
              <li>Auto-submit plaintext and proof to contract</li>
            </ol>
          </div>
          <button
            className="w-full py-4 bg-gradient-to-r from-neon-green to-neon-cyan rounded text-black font-bold text-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            onClick={async () => {
              try {
                toast.info("Starting auto-reveal process, please wait...");
                await autoReveal();
                toast.success("Reveal complete!");
                setTimeout(() => {
                  refetchDetail();
                  refetchTierStats();
                }, 2000);
              } catch (err) {
                toast.error(`Auto-reveal failed: ${(err as Error).message}`);
              }
            }}
            disabled={!isLocked || exposuresReady || autoRevealPending || cancelled}
          >
            {autoRevealPending ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Auto-revealing...</span>
              </div>
            ) : (
              "One-Click Auto Reveal"
            )}
          </button>
          {!isLocked && !cancelled && (
            <p className="text-sm text-yellow-400">
              ⏳ Please wait until lock time to start reveal
            </p>
          )}
          {exposuresReady && (
            <p className="text-sm text-neon-green flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Reveal complete. Ready to settle.
            </p>
          )}
        </div>

        <div className="cyber-card p-6 rounded-xl space-y-4">
          <h3 className="text-xl font-display font-bold">Settlement & Claims</h3>

          {/* Settlement Section */}
          <div className="space-y-3">
            <button
              className="w-full py-4 bg-neon-blue/20 rounded text-neon-blue font-bold text-lg hover:bg-neon-blue/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              onClick={async () => {
                try {
                  toast.info("Starting settlement...");
                  await settle();
                  toast.success("Settlement successful!");
                  setTimeout(() => {
                    refetchDetail();
                  }, 2000);
                } catch (err) {
                  toast.error(`Settlement failed: ${(err as Error).message}`);
                }
              }}
              disabled={!exposuresReady || settled || settlePending || cancelled}
            >
              {settlePending ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Settling...</span>
                </div>
              ) : (
                "Settle Series"
              )}
            </button>
            {!exposuresReady && !settled && !cancelled && (
              <p className="text-sm text-yellow-400">
                ⏳ Complete reveal process before settlement
              </p>
            )}
            {settled && (
              <p className="text-sm text-neon-green flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Series settled
              </p>
            )}
          </div>

          {/* Claim Prize/Refund Section */}
          <div className="border-t border-white/10 pt-4 space-y-3">
            <div className="flex gap-4">
              <button
                className="flex-1 py-3 bg-neon-purple/20 rounded text-neon-purple font-bold hover:bg-neon-purple/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                onClick={async () => {
                  try {
                    toast.info("Claiming prize...");
                    await claimPrize();
                    toast.success("Prize claimed successfully!");
                  } catch (err) {
                    toast.error(`Claim failed: ${(err as Error).message}`);
                  }
                }}
                disabled={!settled || pushAll || claimPrizePending || !hasUserEntered}
              >
                {claimPrizePending ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Claiming...</span>
                  </div>
                ) : (
                  "Claim Prize"
                )}
              </button>
              <button
                className="flex-1 py-3 bg-neon-pink/20 rounded text-neon-pink font-bold hover:bg-neon-pink/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                onClick={async () => {
                  try {
                    toast.info("Claiming refund...");
                    await claimRefund();
                    toast.success("Refund claimed successfully!");
                  } catch (err) {
                    toast.error(`Refund failed: ${(err as Error).message}`);
                  }
                }}
                disabled={!(cancelled || (settled && pushAll)) || claimRefundPending || !hasUserEntered}
              >
                {claimRefundPending ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Refunding...</span>
                  </div>
                ) : (
                  "Claim Refund"
                )}
              </button>
            </div>

            {/* Status Information */}
            {settled && !pushAll && (
              <div className="bg-neon-purple/10 border border-neon-purple/30 rounded-lg p-3">
                <p className="text-sm text-gray-300">
                  Winning Tier: <span className="font-bold text-neon-purple">
                    {typeof winningTier === "number" ? TIERS[winningTier]?.name ?? winningTier : "N/A"}
                  </span>
                </p>
                <p className="text-sm text-gray-300">
                  Winners: <span className="font-bold text-neon-purple">{winnerCount.toString()}</span>
                </p>
              </div>
            )}
            {settled && pushAll && (
              <p className="text-sm text-neon-pink">
                🔄 This round is a push. All participants can claim refunds.
              </p>
            )}
            {!hasUserEntered && (
              <p className="text-sm text-gray-400">
                ℹ️ You did not enter this series. Cannot claim prize or refund.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
