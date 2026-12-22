import { NextResponse } from "next/server";

export async function GET() {
  const manifest = {
    accountAssociation: {
      header: process.env.FARCASTER_HEADER || "",
      payload: process.env.FARCASTER_PAYLOAD || "",
      signature: process.env.FARCASTER_SIGNATURE || "",
    },
    miniapp: {
      version: "1",
      name: "QryptoLauncher",
      iconUrl: "https://qryptolauncher.com/icon.png",
      homeUrl: "https://qryptolauncher.com",
      imageUrl: "https://qryptolauncher.com/og-image.png",
      buttonTitle: "Launch Token or NFT",
      splashImageUrl: "https://qryptolauncher.com/splash.png",
      splashBackgroundColor: "#000000",
      subtitle: "No-code ERC20, NFT launchpad",
      description:
        "Create, test, and launch ERC20 tokens and ERC721 NFT collections on Base and Arc without writing Solidity.",
      primaryCategory: "developer-tools",
      tags: ["base", "launchpad", "erc20", "nft", "tokens"],
      requiredChains: ["eip155:8453"],
      requiredCapabilities: ["wallet.getEthereumProvider"],
    },
  };

  return NextResponse.json(manifest);
}
