import type { Metadata } from "next";

import { MarketplaceSearchProvider } from "@/app/context/user/MarketplaceSearchProvider";

import { DesktopMarketplace } from "../../components/userComponents/marketplace/Desktop/DesktopMarketplace";
import { MobileMarketplace } from "../../components/userComponents/public/Mobile/MobileMarketplace";

export const metadata: Metadata = {
    title: "Marketplace | EMEVEND",
    description:
        "Explore products for sale across Nigeria. Search categories, compare prices, and discover listings from trusted sellers on EMEVEND.",
};

export default function MarketplacePage() {
    return (
        <MarketplaceSearchProvider>
            <div className="hidden md:block">
                <DesktopMarketplace />
            </div>

            <div className="block md:hidden">
                <MobileMarketplace />
            </div>
        </MarketplaceSearchProvider>
    );
}
