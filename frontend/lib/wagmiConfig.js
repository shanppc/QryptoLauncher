import { createConfig, http } from "wagmi";
import { getDefaultWallets } from "@rainbow-me/rainbowkit";
import { farcasterMiniApp } from "@farcaster/miniapp-wagmi-connector";
import { SUPPORTED_CHAINS } from "@/lib/chains";

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID || "YOUR_PROJECT_ID";

const { connectors: defaultConnectors } = getDefaultWallets({
  appName: "Qrypto Launcher",
  projectId,
});

const transports = Object.fromEntries(
  SUPPORTED_CHAINS.map((chain) => [chain.id, http()])
);

// RainbowKit + wagmi config supporting Base (default), Arc, and Farcaster Mini App
export const wagmiConfig = createConfig({
  chains: SUPPORTED_CHAINS,
  connectors: [farcasterMiniApp(), ...defaultConnectors],
  transports,
  ssr: true,
});
