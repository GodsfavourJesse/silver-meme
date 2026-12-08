import type { Metadata } from "next";

import { MarketplaceHomeClient } from "../components/userComponents/public/MarketplaceHomeClient";

export const metadata: Metadata = {
    title: "EMEVEND | Buy and Sell in Every Category",
    description:
        "Discover products across every category and connect with trusted sellers on EMEVEND.",

    applicationName: "EMEVEND",

    openGraph: {
        title: "EMEVEND | Buy and Sell in Every Category",
        description:
            "Find what you need or reach buyers for your products on EMEVEND.",
        siteName: "EMEVEND",
        type: "website",
    },
};

export default function HomePage() {
    return <MarketplaceHomeClient />;
}
