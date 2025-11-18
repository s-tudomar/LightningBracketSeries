import { Play, Zap, Shield, Trophy, Lock, Users, TrendingUp, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export function Learn() {
  return (
    <div className="max-w-5xl mx-auto space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-6xl font-display font-bold bg-gradient-to-r from-neon-purple via-neon-pink to-neon-cyan bg-clip-text text-transparent"
        >
          How to Play
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-400 max-w-2xl mx-auto"
        >
          Learn how to participate in Lightning Bracket Series - a privacy-preserving tournament system powered by FHE
        </motion.p>
      </div>

      {/* Demo Video Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="cyber-card p-8 rounded-2xl"
      >
        <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-3">
          <Play className="w-8 h-8 text-neon-cyan" />
          Demo Video
        </h2>
        <div className="relative aspect-video bg-black/50 rounded-xl border-2 border-neon-cyan/30 overflow-hidden hover:border-neon-cyan/60 transition-colors">
          {/* Video Player */}
          <video
            controls
            className="w-full h-full object-contain"
            poster="/demo-poster.jpg"
          >
            <source src="/demo.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
        <p className="text-sm text-gray-400 mt-4">
          Watch a complete walkthrough of creating and participating in a tournament series
        </p>
      </motion.div>

      {/* What is Lightning Bracket Series */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-display font-bold text-white">What is Lightning Bracket Series?</h2>
        <div className="cyber-card p-6 rounded-xl space-y-4">
          <p className="text-gray-300 leading-relaxed">
            Lightning Bracket Series is a <span className="text-neon-cyan font-semibold">privacy-preserving tournament system</span> built on Zama's fhEVM technology.
            Players choose from three tiers (Apex, Surge, Drift) and submit encrypted weights. All entries remain completely private until the reveal phase,
            ensuring a fair and transparent competition.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="flex items-start gap-3 p-4 bg-neon-purple/10 rounded-lg border border-neon-purple/30">
              <Shield className="w-6 h-6 text-neon-purple flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-white mb-1">Private</h4>
                <p className="text-xs text-gray-400">Your choices stay encrypted until reveal</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-neon-cyan/10 rounded-lg border border-neon-cyan/30">
              <Zap className="w-6 h-6 text-neon-cyan flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-white mb-1">Fast</h4>
                <p className="text-xs text-gray-400">Quick entry and instant settlement</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-neon-pink/10 rounded-lg border border-neon-pink/30">
              <Trophy className="w-6 h-6 text-neon-pink flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-white mb-1">Fair</h4>
                <p className="text-xs text-gray-400">Verifiable on-chain settlement</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* How to Create a Series */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-display font-bold text-white">How to Create a Series</h2>
        <div className="space-y-4">
          <StepCard
            number={1}
            icon={Users}
            title="Click 'Create Series'"
            description="On the main page, click the 'Create Series' button to open the creation modal"
          />
          <StepCard
            number={2}
            icon={TrendingUp}
            title="Set Parameters"
            description="Define your series ID (unique identifier), headline, entry fee (minimum 0.00035 ETH), and duration (10 minutes to 72 hours)"
          />
          <StepCard
            number={3}
            icon={CheckCircle2}
            title="Submit & Wait"
            description="Confirm the transaction in your wallet. Once confirmed, your series will appear in the lobby for players to join"
          />
        </div>
      </motion.div>

      {/* How to Join a Series */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-display font-bold text-white">How to Join a Series</h2>
        <div className="space-y-4">
          <StepCard
            number={1}
            icon={Trophy}
            title="Choose a Series"
            description="Browse the series list and click on one that interests you. Check the entry fee, prize pool, and time remaining"
          />
          <StepCard
            number={2}
            icon={Shield}
            title="Select Your Tier"
            description="Choose from three tiers: APEX (Shield), SURGE (Lightning), or DRIFT (Sword). Each tier competes separately"
          />
          <StepCard
            number={3}
            icon={Zap}
            title="Set Your Weight"
            description="Enter your weight (1-100). This represents your commitment level. Higher weight means greater influence, but all weights are encrypted using FHE"
          />
          <StepCard
            number={4}
            icon={CheckCircle2}
            title="Pay & Enter"
            description="Pay the entry fee to join. Your encrypted weight will be added to your chosen tier. You can adjust your entry before lock time"
          />
        </div>
      </motion.div>

      {/* Settlement Process */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-display font-bold text-white">Settlement Process</h2>
        <div className="space-y-4">
          <StepCard
            number={1}
            icon={Lock}
            title="Lock Time"
            description="When the series lock time is reached, no more entries are allowed. The series enters the reveal phase"
          />
          <StepCard
            number={2}
            icon={Zap}
            title="Auto Reveal"
            description="Anyone can trigger the 'One-Click Auto Reveal' button. This automatically decrypts all tier exposures using the FHE Gateway"
          />
          <StepCard
            number={3}
            icon={TrendingUp}
            title="Settlement"
            description="Once exposures are revealed, click 'Settle Series'. The contract determines the winning tier (highest total exposure)"
          />
          <StepCard
            number={4}
            icon={Trophy}
            title="Claim Rewards"
            description="If you're in the winning tier, click 'Claim Prize' to receive your share of the prize pool. In case of a push, everyone can claim refunds"
          />
        </div>
      </motion.div>

      {/* Key Concepts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="space-y-6"
      >
        <h2 className="text-3xl font-display font-bold text-white">Key Concepts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ConceptCard
            title="Encrypted Weight"
            description="Your weight (1-100) is encrypted using Zama's fhEVM technology. Nobody, including the contract owner, can see individual weights until the reveal phase."
            color="neon-purple"
          />
          <ConceptCard
            title="Tier Exposure"
            description="The sum of all encrypted weights in a tier. Calculated privately on-chain and only revealed after lock time."
            color="neon-cyan"
          />
          <ConceptCard
            title="Winning Tier"
            description="The tier with the highest total exposure wins. All participants in the winning tier share the prize pool equally."
            color="neon-pink"
          />
          <ConceptCard
            title="Push Scenario"
            description="If the winning tier has zero participants, the series becomes a 'push' and all participants can claim refunds."
            color="neon-green"
          />
        </div>
      </motion.div>

      {/* Tips & Best Practices */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="cyber-card p-8 rounded-xl border-l-4 border-neon-cyan"
      >
        <h2 className="text-2xl font-display font-bold mb-6 flex items-center gap-3">
          <Zap className="w-7 h-7 text-neon-cyan" />
          Tips & Best Practices
        </h2>
        <ul className="space-y-3 text-gray-300">
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-neon-green flex-shrink-0 mt-0.5" />
            <span><strong className="text-white">Start small:</strong> Try with lower entry fees to understand the mechanics before committing larger amounts</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-neon-green flex-shrink-0 mt-0.5" />
            <span><strong className="text-white">Diversify tiers:</strong> Consider the current participant distribution across tiers before choosing</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-neon-green flex-shrink-0 mt-0.5" />
            <span><strong className="text-white">Watch timing:</strong> You can adjust your entry before lock time, so don't worry if you change your mind</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-neon-green flex-shrink-0 mt-0.5" />
            <span><strong className="text-white">Participate in reveal:</strong> Anyone can trigger the reveal - help the community by clicking when available</span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-neon-green flex-shrink-0 mt-0.5" />
            <span><strong className="text-white">Claim promptly:</strong> Remember to claim your prizes or refunds after settlement</span>
          </li>
        </ul>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="text-center space-y-6 py-12"
      >
        <h2 className="text-3xl font-display font-bold text-white">Ready to Start?</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Connect your wallet and explore active series, or create your own tournament to get started!
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/"
            className="px-8 py-4 bg-gradient-to-r from-neon-purple to-neon-pink rounded-lg font-bold text-white hover:opacity-90 transition-opacity"
          >
            Browse Series
          </a>
          <a
            href="/"
            className="px-8 py-4 bg-white/10 border-2 border-white/20 rounded-lg font-bold text-white hover:bg-white/20 transition-colors"
          >
            Create Series
          </a>
        </div>
      </motion.div>
    </div>
  );
}

interface StepCardProps {
  number: number;
  icon: React.ElementType;
  title: string;
  description: string;
}

function StepCard({ number, icon: Icon, title, description }: StepCardProps) {
  return (
    <div className="cyber-card p-6 rounded-xl flex gap-4 hover:border-neon-cyan/50 transition-colors">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center font-display font-bold text-xl">
          {number}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-5 h-5 text-neon-cyan" />
          <h3 className="font-bold text-white text-lg">{title}</h3>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

interface ConceptCardProps {
  title: string;
  description: string;
  color: string;
}

function ConceptCard({ title, description, color }: ConceptCardProps) {
  return (
    <div className={`cyber-card p-6 rounded-xl border-l-4 border-${color} hover:border-${color}/80 transition-colors`}>
      <h3 className={`font-bold text-white text-lg mb-2 text-${color}`}>{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
