"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    ArrowRight,
    Search,
    X,
} from "lucide-react";

import { useHomepageVehicles } from "@/app/hooks/user/homepage/useHomePageVehicles";

import HomeMobileNav from "./HomeMobileNav";
import { FloatingHomeActions } from "../FloatingHomeActions";
import { HomeSocialLinks } from "../HomeSocialLinks";

import { CurrentYear } from "@/app/utils/current-year";
import { FeaturedVehiclesSection } from "../../marketplace/shared/FeaturedVehiclesSection";
import { LatestVehiclesSection } from "../../marketplace/shared/LatestVehiclesSection";
import { MarketplaceCategoryGrid } from "../../marketplace/MarketplaceCategoryGrid";

/*
|--------------------------------------------------------------------------
| TYPES
|--------------------------------------------------------------------------
*/

type MobileHomeProps = {
    homepageVehicles: ReturnType<typeof useHomepageVehicles>;
};

/*
|--------------------------------------------------------------------------
| MOBILE HOME
|--------------------------------------------------------------------------
*/

export function MobileHome({
    homepageVehicles,
}: MobileHomeProps) {
    const router = useRouter();

    const [query, setQuery] = useState("");

    const {
        featuredVehicles,
        featuredLoading,
        featuredError,
        retryFeatured,

        latestVehicles,
        latestLoading,
        latestError,
        retryLatest,
    } = homepageVehicles;

    /*
    |--------------------------------------------------------------------------
    | SEARCH
    |--------------------------------------------------------------------------
    */

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const searchTerm = query.trim();

        if (!searchTerm) {
            router.push("/marketplace");
            return;
        }

        const params = new URLSearchParams({
            q: searchTerm,
        });

        router.push(`/marketplace?${params.toString()}`);
    };

    /*
    |--------------------------------------------------------------------------
    | RENDER
    |--------------------------------------------------------------------------
    */

    return (
        <main className="min-h-dvh overflow-x-clip bg-[#F7F9FC] pb-32 text-[#172337] md:hidden">

            {/* HEADER */}
            <header className="sticky top-0 z-30 border-b border-white/15 bg-[#1491FF]">

                <div className="flex items-center justify-between gap-3 px-4 pb-3.5 pt-[max(12px,env(safe-area-inset-top))]">

                    {/* LOGO */}
                    <Link
                        href="/"
                        aria-label="EMEVEND home"
                        className="group flex min-w-0 items-center gap-2.5"
                    >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-white text-[17px] font-bold tracking-[-0.08em] text-[#1491FF] shadow-[0_5px_14px_rgba(0,65,130,0.16)] transition-transform group-hover:scale-[1.03]">
                            E.
                        </span>

                        <span className="min-w-0">
                            <span className="block text-[14px] font-extrabold leading-5 tracking-[0.13em] text-white">
                                EMEVEND
                            </span>

                            <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[0.16em] text-white/75">
                                Buy and sell with confidence
                            </span>
                        </span>
                    </Link>

                </div>

                {/* SEARCH BAR */}
                <div className="px-4 pb-4">
                    <form
                        onSubmit={handleSearch}
                        className="flex min-h-[48px] items-center gap-2 rounded-xl border border-white/60 bg-white px-3 shadow-[0_5px_18px_rgba(0,65,130,0.12)] transition-all focus-within:ring-2 focus-within:ring-white/20"
                    >
                        <Search
                            size={18}
                            className="shrink-0 text-[#1491FF]"
                        />

                        <input
                            value={query}
                            onChange={(event) =>
                                setQuery(event.target.value)
                            }
                            placeholder="Search products, brands or location"
                            aria-label="Search marketplace listings"
                            className="min-w-0 flex-1 bg-transparent py-2 text-[12px] text-[#243247] outline-none placeholder:text-[#9AA5B4]"
                        />

                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Clear search"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-[#8491A3] transition hover:bg-gray-100"
                            >
                                <X size={15} />
                            </button>
                        )}

                        <button
                            type="submit"
                            aria-label="Search"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1491FF] text-white transition hover:bg-[#0877D9] active:scale-95"
                        >
                            <ArrowRight size={16} />
                        </button>
                    </form>
                </div>

            </header>

            {/* MAIN CONTENT */}
            <div className="mx-auto max-w-7xl">
                <MarketplaceCategoryGrid compact />

                {/* FEATURED VEHICLES */}
                <FeaturedVehiclesSection
                    vehicles={featuredVehicles}
                    loading={featuredLoading}
                    error={featuredError}
                    onRetry={retryFeatured}
                    variant="mobile"
                />

                {/* LATEST VEHICLES */}
                <LatestVehiclesSection
                    vehicles={latestVehicles}
                    loading={latestLoading}
                    error={latestError}
                    onRetry={retryLatest}
                    variant="mobile"
                />

            </div>

            {/* FOOTER */}
            <footer className="border-t border-[#E8EDF4] bg-white px-4 pb-7 pt-5">

                <div className="flex items-center justify-between gap-3">

                    <div>
                        <p className="text-[11px] font-extrabold tracking-[0.13em] text-[#344256]">
                            EMEVEND
                        </p>

                        <p className="mt-1 text-[10px] text-[#8491A3]">
                            Find your drive.
                        </p>
                    </div>

                    <Link
                        href="/marketplace"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0877D9]"
                    >
                        Explore marketplace
                        <ArrowRight size={12} />
                    </Link>

                </div>

                <div className="mt-4">
                    <HomeSocialLinks compact />
                </div>

                <div className="mt-5 border-t border-[#F0F2F6] pt-4 text-[10px] text-[#9AA5B4]">
                    © <CurrentYear /> EMEVEND. All rights reserved.
                </div>

            </footer>

            <FloatingHomeActions />
            <HomeMobileNav />

        </main>
    );
}
