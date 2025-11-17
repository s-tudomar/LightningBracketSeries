import { useCallback } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from "wagmi";
import { parseEther, decodeEventLog } from "viem";
import { LIGHTNING_BRACKET_SERIES_ADDRESS, LIGHTNING_BRACKET_SERIES_ABI } from "@/constants/contracts";
import { encryptWeight, decryptExposures } from "@/lib/fhe";

export function useListSeries() {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "listReplicaSeriesIds"
  });
}

export function useSeriesDetails(seriesId?: string) {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "getReplicaSeries",
    args: seriesId ? [seriesId] : undefined,
    query: { enabled: Boolean(seriesId) }
  });
}

export function useTierStats(seriesId?: string) {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "getReplicaTierStats",
    args: seriesId ? [seriesId] : undefined,
    query: { enabled: Boolean(seriesId) }
  });
}

export function useSeriesPlayers(seriesId?: string) {
  return useReadContract({
    address: LIGHTNING_BRACKET_SERIES_ADDRESS,
    abi: LIGHTNING_BRACKET_SERIES_ABI,
    functionName: "getReplicaPlayers",
    args: seriesId ? [seriesId] : undefined,
    query: { enabled: Boolean(seriesId) }
  });
}

export function useCreateSeries() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const createSeries = useCallback(
    (seriesId: string, headline: string, entryFeeEth: string, durationMinutes: number) => {
      const entryFeeWei = parseEther(entryFeeEth);
      const durationSeconds = BigInt(durationMinutes) * 60n;
      writeContract({
        address: LIGHTNING_BRACKET_SERIES_ADDRESS,
        abi: LIGHTNING_BRACKET_SERIES_ABI,
        functionName: "createReplicaSeries",
        args: [seriesId, headline, entryFeeWei, durationSeconds]
      });
    },
    [writeContract]
  );
  return { createSeries, isPending: isPending || isConfirming, isSuccess, error, hash };
}

export function useEnterSeries(seriesId: string) {
  const { address: userAddress } = useAccount();
  const { writeContract, data: hash, isPending: isWritePending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const enterSeries = useCallback(
    async (tier: number, weight: number, entryFeeWei: bigint) => {
      if (!userAddress) throw new Error("Wallet not connected");
      const { encryptedHandle, proof } = await encryptWeight(weight, LIGHTNING_BRACKET_SERIES_ADDRESS, userAddress);
      writeContract({
        address: LIGHTNING_BRACKET_SERIES_ADDRESS,
        abi: LIGHTNING_BRACKET_SERIES_ABI,
        functionName: "enterReplicaSeries",
        args: [seriesId, tier, encryptedHandle, proof],
        value: entryFeeWei
      });
    },
    [seriesId, userAddress, writeContract]
  );
  return { enterSeries, isPending: isWritePending || isConfirming, isSuccess, error, hash };
}

export function useAdjustEntry(seriesId: string) {
  const { address: userAddress } = useAccount();
  const { writeContract, data: hash, isPending: isWritePending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const adjustEntry = useCallback(async (newTier: number, newWeight: number) => {
    if (!userAddress) throw new Error("Wallet not connected");
    const { encryptedHandle, proof } = await encryptWeight(newWeight, LIGHTNING_BRACKET_SERIES_ADDRESS, userAddress);
    writeContract({
      address: LIGHTNING_BRACKET_SERIES_ADDRESS,
      abi: LIGHTNING_BRACKET_SERIES_ABI,
      functionName: "adjustReplicaEntry",
      args: [seriesId, newTier, encryptedHandle, proof]
    });
  }, [seriesId, userAddress, writeContract]);
  return { adjustEntry, isPending: isWritePending || isConfirming, isSuccess, error, hash };
}

export function useRequestReveal(seriesId: string) {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const requestReveal = useCallback(() => {
    writeContract({
      address: LIGHTNING_BRACKET_SERIES_ADDRESS,
      abi: LIGHTNING_BRACKET_SERIES_ABI,
      functionName: "requestReplicaExposureReveal",
      args: [seriesId]
    });
  }, [seriesId, writeContract]);
  return { requestReveal, isPending: isPending || isConfirming, isSuccess, error, hash };
}

export function useSubmitReveal(seriesId: string) {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const submitReveal = useCallback(
    (clearExposures: `0x${string}`, decryptionProof: `0x${string}`) => {
      writeContract({
        address: LIGHTNING_BRACKET_SERIES_ADDRESS,
        abi: LIGHTNING_BRACKET_SERIES_ABI,
        functionName: "submitReplicaExposureReveal",
        args: [seriesId, clearExposures, decryptionProof]
      });
    },
    [seriesId, writeContract]
  );
  return { submitReveal, isPending: isPending || isConfirming, isSuccess, error, hash };
}

export function useSettleSeries(seriesId: string) {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const settle = useCallback(() => {
    writeContract({
      address: LIGHTNING_BRACKET_SERIES_ADDRESS,
      abi: LIGHTNING_BRACKET_SERIES_ABI,
      functionName: "settleReplicaSeries",
      args: [seriesId]
    });
  }, [seriesId, writeContract]);
  return { settle, isPending: isPending || isConfirming, isSuccess, error, hash };
}

export function useClaimPrize(seriesId: string) {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const claimPrize = useCallback(() => {
    writeContract({
      address: LIGHTNING_BRACKET_SERIES_ADDRESS,
      abi: LIGHTNING_BRACKET_SERIES_ABI,
      functionName: "claimReplicaPrize",
      args: [seriesId]
    });
  }, [seriesId, writeContract]);
  return { claimPrize, isPending: isPending || isConfirming, isSuccess, error, hash };
}

export function useClaimRefund(seriesId: string) {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const claimRefund = useCallback(() => {
    writeContract({
      address: LIGHTNING_BRACKET_SERIES_ADDRESS,
      abi: LIGHTNING_BRACKET_SERIES_ABI,
      functionName: "claimReplicaRefund",
      args: [seriesId]
    });
  }, [seriesId, writeContract]);
  return { claimRefund, isPending: isPending || isConfirming, isSuccess, error, hash };
}

/**
 * Auto-reveal: Request reveal + automatically decrypt and submit
 */
export function useAutoReveal(seriesId: string) {
  const publicClient = usePublicClient();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const autoReveal = useCallback(async () => {
    if (!publicClient) {
      throw new Error("Public client not available");
    }

    try {
      // Step 1: Request reveal
      console.log("[AutoReveal] Step 1: Requesting reveal...");
      const requestPromise = new Promise<`0x${string}`>((resolve, reject) => {
        writeContract(
          {
            address: LIGHTNING_BRACKET_SERIES_ADDRESS,
            abi: LIGHTNING_BRACKET_SERIES_ABI,
            functionName: "requestReplicaExposureReveal",
            args: [seriesId]
          },
          {
            onSuccess: (hash) => resolve(hash),
            onError: (error) => reject(error)
          }
        );
      });

      const requestHash = await requestPromise;
      console.log("[AutoReveal] Request transaction sent:", requestHash);

      // Step 2: Wait for transaction confirmation
      console.log("[AutoReveal] Step 2: Waiting for confirmation...");
      const requestReceipt = await publicClient.waitForTransactionReceipt({
        hash: requestHash,
        confirmations: 1
      });

      console.log("[AutoReveal] Request confirmed!");

      // Step 3: Extract handles from event logs
      console.log("[AutoReveal] Step 3: Extracting handles from logs...");
      const revealEvent = requestReceipt.logs.find((log) => {
        try {
          const decoded = decodeEventLog({
            abi: LIGHTNING_BRACKET_SERIES_ABI,
            data: log.data,
            topics: log.topics
          });
          return decoded.eventName === "ExposureRevealRequested";
        } catch {
          return false;
        }
      });

      if (!revealEvent) {
        throw new Error("ExposureRevealRequested event not found in logs");
      }

      const decoded = decodeEventLog({
        abi: LIGHTNING_BRACKET_SERIES_ABI,
        data: revealEvent.data,
        topics: revealEvent.topics
      }) as any;

      const handles: readonly [`0x${string}`, `0x${string}`, `0x${string}`] = [
        decoded.args.apexHandle,
        decoded.args.surgeHandle,
        decoded.args.driftHandle
      ];

      console.log("[AutoReveal] Handles extracted:", handles);

      // Step 4: Decrypt exposures
      console.log("[AutoReveal] Step 4: Decrypting exposures...");
      const { clearExposures, decryptionProof } = await decryptExposures(handles);

      console.log("[AutoReveal] Decryption complete!");

      // Step 5: Submit reveal
      console.log("[AutoReveal] Step 5: Submitting reveal...");
      const submitPromise = new Promise<`0x${string}`>((resolve, reject) => {
        writeContract(
          {
            address: LIGHTNING_BRACKET_SERIES_ADDRESS,
            abi: LIGHTNING_BRACKET_SERIES_ABI,
            functionName: "submitReplicaExposureReveal",
            args: [seriesId, clearExposures, decryptionProof]
          },
          {
            onSuccess: (hash) => resolve(hash),
            onError: (error) => reject(error)
          }
        );
      });

      const submitHash = await submitPromise;
      console.log("[AutoReveal] Submit transaction sent:", submitHash);

      // Wait for submit confirmation
      await publicClient.waitForTransactionReceipt({
        hash: submitHash,
        confirmations: 1
      });

      console.log("[AutoReveal] ✅ Auto-reveal complete!");
      return submitHash;
    } catch (err) {
      console.error("[AutoReveal] ❌ Failed:", err);
      throw err;
    }
  }, [seriesId, writeContract, publicClient]);

  return {
    autoReveal,
    isPending: isPending || isConfirming,
    isSuccess,
    error,
    hash
  };
}
