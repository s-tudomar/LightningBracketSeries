import "@rainbow-me/rainbowkit/styles.css";

import { PropsWithChildren, useMemo } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { sepolia } from "wagmi/chains";
import { getDefaultConfig, midnightTheme, RainbowKitProvider } from "@rainbow-me/rainbowkit";

const config = getDefaultConfig({
  appName: "Lightning Bracket Series",
  projectId: "LIGHTNING-BRACKET-SERIES",
  chains: [sepolia],
  ssr: false
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      retry: 1
    }
  }
});

export function Providers({ children }: PropsWithChildren) {
  const theme = useMemo(
    () =>
      midnightTheme({
        accentColor: "#7C6FFF",
        accentColorForeground: "#040510",
        borderRadius: "large",
        overlayBlur: "small",
        fontStack: "system"
      }),
    []
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={theme} modalSize="compact">
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
