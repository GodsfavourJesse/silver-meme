import type { Metadata } from "next";

import MyListingsDashboard from "@/app/components/userComponents/listings/dashboard/MyListingsDashboard";
import MobileMyListingsDashboard from "@/app/components/userComponents/listings/dashboard/MobileMyListingsDashboard";
import { MyListingsDashboardProvider } from "@/app/components/userComponents/listings/context/my-listings-dashboard-provider";

export const metadata: Metadata = {
    title: "My Listings | EMEVEND",
    description:
        "Manage your EMEVEND vehicle listings, track review status, and update your marketplace vehicles.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function MyListingsPage() {
    return (
        <MyListingsDashboardProvider>
            <div className="hidden lg:block">
                <MyListingsDashboard />
            </div>

            <div className="lg:hidden">
                <MobileMyListingsDashboard />
            </div>
        </MyListingsDashboardProvider>
    );
}
