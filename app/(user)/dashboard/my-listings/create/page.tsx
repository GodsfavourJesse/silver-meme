import type {
    Metadata,
} from "next";

import ProductListingEntry from "@/app/components/userComponents/listings/create/ProductListingEntry";

export const metadata: Metadata = {
    title: "Create Listing | EMEVEND",
    description:
        "Create a product listing on EMEVEND.",
    robots: {
        index: false,
        follow: false,
    },
};

export default function CreateListingPage() {
    return (
        <main className="min-h-screen bg-[#F5F8FC] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
            <ProductListingEntry />
        </main>
    );
}
