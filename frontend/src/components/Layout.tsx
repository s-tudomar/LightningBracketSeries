import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Zap, BookOpen } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface LayoutProps {
    children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation();

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            {/* Animated Background Effects */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-neon-purple/20 blur-[120px] rounded-full animate-pulse"></div>
                <div className="absolute bottom-0 left-1/4 w-[600px] h-[400px] bg-neon-pink/10 blur-[100px] rounded-full"></div>
                <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-neon-cyan/10 blur-[100px] rounded-full"></div>
            </div>

            {/* Header with Electro Border */}
            <header className="relative z-10 border-b border-neon-purple/20 bg-black/60 backdrop-blur-xl sticky top-0">
                <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/5 via-transparent to-neon-pink/5"></div>
                <div className="container mx-auto px-4 h-20 flex items-center justify-between relative">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-neon-cyan blur-xl opacity-50 group-hover:opacity-100 transition-opacity pulse-ring"></div>
                            <div className="relative z-10 w-10 h-10 rounded-lg bg-gradient-to-br from-neon-purple to-neon-cyan flex items-center justify-center electro-border">
                                <Zap className="w-6 h-6 text-white" fill="currentColor" />
                            </div>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tighter font-display cyber-glitch neon-text" data-text="LIGHTNING SERIES">
                            LIGHTNING SERIES
                        </h1>
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link
                            to="/learn"
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                                location.pathname === '/learn'
                                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                                    : 'text-gray-400 hover:text-neon-cyan hover:bg-white/5'
                            }`}
                        >
                            <BookOpen className="w-5 h-5" />
                            <span className="hidden sm:inline">Learn</span>
                        </Link>
                        <ConnectButton
                            accountStatus={{
                                smallScreen: 'avatar',
                                largeScreen: 'full',
                            }}
                            showBalance={false}
                        />
                    </div>
                </div>
                {/* Bottom scan line */}
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>
            </header>

            {/* Main Content */}
            <main className="flex-1 relative z-10 container mx-auto px-4 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-neon-purple/10 bg-black/50 backdrop-blur-md py-8 mt-auto">
                <div className="absolute inset-0 bg-gradient-to-t from-neon-purple/5 to-transparent"></div>
                <div className="container mx-auto px-4 text-center text-muted-foreground text-sm relative">
                    <p className="mb-2">© 2024 Lightning Bracket Series</p>
                    <p className="text-xs opacity-60">Powered by <span className="text-neon-purple font-semibold">Zama FHE</span></p>
                </div>
            </footer>
        </div>
    );
}
