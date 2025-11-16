import { Link } from "react-router-dom";
import { Timer, Users, Trophy, ArrowRight, Zap } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface SeriesCardProps {
    id: string;
    headline: string;
    entryFee: string;
    prizePool: string;
    lockTime: number;
    status: "active" | "settled" | "cancelled";
    participants: number;
}

export function SeriesCard({ id, headline, entryFee, prizePool, lockTime, status, participants }: SeriesCardProps) {
    const isLocked = Date.now() > lockTime;

    return (
        <Link to={`/series/${id}`} className="block group">
            <div className="cyber-card electro-border h-full p-6 rounded-xl transition-all duration-300 hover:scale-[1.02] holo-effect">
                <div className="flex justify-between items-start mb-4">
                    <div className={`px-3 py-1.5 rounded clip-polygon text-xs font-mono font-bold uppercase border-2 transition-all ${status === 'active'
                            ? 'border-neon-green text-neon-green bg-neon-green/10 shadow-[0_0_15px_rgba(0,255,0,0.3)]'
                            : 'border-red-500 text-red-500 bg-red-500/10'
                        }`}>
                        <span className="flex items-center gap-1">
                            <Zap className="w-3 h-3" fill="currentColor" />
                            {status === 'active' && isLocked ? 'LOCKED' : status.toUpperCase()}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 border border-white/10 text-sm">
                        <Users className="w-4 h-4 text-neon-cyan" />
                        <span className="font-mono font-bold">{participants}</span>
                    </div>
                </div>

                <h3 className="text-xl md:text-2xl font-bold font-display mb-4 text-white group-hover:text-neon-cyan transition-colors leading-tight">
                    {headline}
                </h3>

                <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-sm p-3 rounded bg-gradient-to-r from-neon-purple/10 to-transparent border-l-2 border-neon-purple">
                        <span className="text-muted-foreground uppercase tracking-wide text-xs">Prize Pool</span>
                        <div className="flex items-center gap-1.5 text-neon-purple font-bold text-base">
                            <Trophy className="w-5 h-5" />
                            <span>{prizePool} ETH</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm p-3 rounded bg-white/5">
                        <span className="text-muted-foreground uppercase tracking-wide text-xs">Entry Fee</span>
                        <span className="text-white font-mono font-bold">{entryFee} ETH</span>
                    </div>

                    <div className="flex items-center justify-between text-sm p-3 rounded bg-gradient-to-r from-neon-pink/10 to-transparent border-l-2 border-neon-pink">
                        <span className="text-muted-foreground uppercase tracking-wide text-xs">Lock Time</span>
                        <div className="flex items-center gap-1.5 text-neon-pink">
                            <Timer className="w-4 h-4" />
                            <span className="font-mono text-xs">{formatDistanceToNow(lockTime, { addSuffix: true })}</span>
                        </div>
                    </div>
                </div>

                <div className="relative group/btn">
                    <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink opacity-0 group-hover/btn:opacity-100 blur transition-opacity rounded"></div>
                    <div className="relative w-full py-3 flex items-center justify-center gap-2 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 hover:from-neon-purple/30 hover:to-neon-cyan/30 rounded border border-neon-purple/50 transition-all text-sm font-bold uppercase tracking-wider clip-polygon">
                        <span>Enter Arena</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </div>
        </Link>
    );
}
