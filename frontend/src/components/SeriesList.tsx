import { useState, useMemo } from "react";
import { SeriesCard } from "./SeriesCard";
import { CreateSeriesModal } from "./CreateSeriesModal";
import { Plus, Activity, Trophy, Users2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { formatEther } from "viem";
import { useListSeries, useSeriesDetails, useTierStats } from "@/hooks/useLightningHooks";

type SeriesDetailTuple = [
  string, // headline
  bigint, // entryFee
  bigint, // lockTime
  bigint, // prizePool
  boolean, // cancelled
  boolean, // exposuresReady
  boolean, // settled
  boolean, // pushAll
  number, // winningTier
  bigint  // winnerCount
];

type TierStat = {
  exposureCipher: string;
  revealedExposure: bigint;
  entrants: bigint;
};

// Wrapper component to fetch individual series data
function SeriesCardWrapper({ seriesId, index }: { seriesId: string; index: number }) {
  const { data: detail } = useSeriesDetails(seriesId);
  const { data: tierStats } = useTierStats(seriesId);

  if (!detail) {
    return null;
  }

  const [
    headline,
    entryFeeWei,
    lockTime,
    prizePoolWei,
    cancelled,
    ,
    settled,
  ] = detail as unknown as SeriesDetailTuple;

  const tierList = tierStats as unknown as TierStat[] | undefined;
  const participants = tierList?.reduce((total, tier) => total + Number(tier?.entrants ?? 0n), 0) ?? 0;

  const lockTimeMs = Number(lockTime) * 1000;

  const status: "active" | "settled" | "cancelled" = cancelled ? "cancelled" : settled ? "settled" : "active";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 + 0.3 }}
    >
      <SeriesCard
        id={seriesId}
        headline={headline}
        entryFee={formatEther(entryFeeWei)}
        prizePool={formatEther(prizePoolWei)}
        lockTime={lockTimeMs}
        status={status}
        participants={participants}
      />
    </motion.div>
  );
}

export function SeriesList() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Fetch series IDs from contract
  const { data: seriesIds, isLoading } = useListSeries();

  // Calculate stats from all series
  const stats = useMemo(() => {
    if (!seriesIds || !Array.isArray(seriesIds)) {
      return { totalPrizePool: 0, totalParticipants: 0, activeSeries: 0 };
    }

    let totalPrizePool = 0;
    let totalParticipants = 0;
    let activeSeries = 0;

    // Note: This is simplified - in production you'd fetch all series details
    // For now just return counts
    activeSeries = seriesIds.length;

    return { totalPrizePool, totalParticipants, activeSeries };
  }, [seriesIds]);

  return (
    <div className="space-y-8">
      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
      >
        <div className="relative cyber-card p-6 rounded-xl group hover:scale-[1.02] transition-all">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-purple via-neon-purple/50 to-transparent"></div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-neon-purple/20 flex items-center justify-center">
              <Activity className="w-6 h-6 text-neon-purple" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Series</p>
              <p className="text-2xl font-bold font-display text-white">{stats.activeSeries}</p>
            </div>
          </div>
        </div>

        <div className="relative cyber-card p-6 rounded-xl group hover:scale-[1.02] transition-all">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-cyan via-neon-cyan/50 to-transparent"></div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-neon-cyan/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-neon-cyan" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Prize Pool</p>
              <p className="text-2xl font-bold font-display text-white">{stats.totalPrizePool.toFixed(2)} ETH</p>
            </div>
          </div>
        </div>

        <div className="relative cyber-card p-6 rounded-xl group hover:scale-[1.02] transition-all">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-pink via-neon-pink/50 to-transparent"></div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-neon-pink/20 flex items-center justify-center">
              <Users2 className="w-6 h-6 text-neon-pink" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Players</p>
              <p className="text-2xl font-bold font-display text-white">{stats.totalParticipants}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display mb-2 text-white relative inline-block">
            Active Operations
            <div className="absolute -bottom-2 left-0 w-20 h-1 bg-gradient-to-r from-neon-purple to-transparent"></div>
          </h2>
          <p className="text-muted-foreground mt-3">Join a bracket, shield your strategy, claim the prize.</p>
        </motion.div>

        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsCreateModalOpen(true)}
          className="relative group px-8 py-4 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 border-2 border-neon-purple/50 text-white hover:border-neon-purple transition-all duration-300 font-bold tracking-wider uppercase clip-polygon overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-neon-purple to-neon-cyan opacity-0 group-hover:opacity-20 transition-opacity"></div>
          <span className="relative flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Initialize Series
          </span>
          {/* Corner decorations */}
          <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-neon-cyan"></div>
          <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-neon-cyan"></div>
          <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-neon-cyan"></div>
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-neon-cyan"></div>
        </motion.button>
      </div>

      {/* Series Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-3 text-muted-foreground py-12">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading series from blockchain...</span>
        </div>
      ) : !seriesIds || !Array.isArray(seriesIds) || seriesIds.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No active series found.</p>
          <p className="text-sm mt-2">Create one to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(seriesIds as string[]).map((seriesId: string, index: number) => (
            <SeriesCardWrapper key={seriesId} seriesId={seriesId} index={index} />
          ))}
        </div>
      )}

      <CreateSeriesModal open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen} />
    </div>
  );
}

