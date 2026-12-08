"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowRight, Search } from "lucide-react";

import { useHomepageVehicles } from "@/app/hooks/user/homepage/useHomePageVehicles";

import { DesktopNavbar } from "./DesktopNavbar";
import PublicFooter from "./PublicFooter";
import { FeaturedVehiclesSection } from "../../marketplace/shared/FeaturedVehiclesSection";
import { LatestVehiclesSection } from "../../marketplace/shared/LatestVehiclesSection";
import { FloatingHomeActions } from "../FloatingHomeActions";
import { PublicSupportWidget } from "@/app/components/userComponents/support/PublicSupportWidget";
import { MarketplaceCategoryGrid } from "../../marketplace/MarketplaceCategoryGrid";

type DesktopHomeProps = {
    homepageVehicles: ReturnType<typeof useHomepageVehicles>;
};

export function DesktopHome({
    homepageVehicles,
}: DesktopHomeProps) {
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

    function handleSubmitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const searchTerm = query.trim();

        if (!searchTerm) {
            router.push("/marketplace");
            return;
        }

        const params = new URLSearchParams({ q: searchTerm });
        router.push(`/marketplace?${params.toString()}`);
    }

    return (
        <div className="min-h-screen overflow-x-hidden bg-white text-slate-900">
            <DesktopNavbar />

            <main>
                <section className="border-b border-[#0877D9] bg-gradient-to-r from-[#0877D9] via-[#1491FF] to-[#0877D9]">
                    <div className="mx-auto max-w-[1440px] px-6 py-14 lg:px-16 lg:py-20">
                        <div className="mx-auto max-w-4xl text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
                                EMEVEND Marketplace
                            </p>
                            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-white sm:text-5xl lg:text-6xl">
                                Your next great find starts here.
                            </h1>
                            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
                                Explore vehicles, property, electronics and more from one trusted marketplace.
                            </p>

                            <form
                                onSubmit={handleSubmitSearch}
                                role="search"
                                className="mx-auto mt-8 flex max-w-3xl items-center rounded-2xl border border-white/70 bg-white p-2 shadow-[0_18px_55px_rgba(5,48,103,0.22)] transition focus-within:ring-4 focus-within:ring-white/30"
                            >
                                <Search
                                    aria-hidden="true"
                                    size={20}
                                    className="ml-3 shrink-0 text-slate-400"
                                />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                            placeholder="Try iPhone, furniture, property, Lagos..."
                            aria-label="Search products, brands or location"
                                    className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                                />
                                <button
                                    type="submit"
                                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#075FA8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064F8C] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                                >
                                    Search
                                    <ArrowRight size={16} aria-hidden="true" />
                                </button>
                            </form>

                        </div>
                    </div>
                </section>

                <MarketplaceCategoryGrid />

                <section
                    id="featured-vehicles"
                    aria-labelledby="featured-heading"
                    className="bg-slate-50"
                >
                    <FeaturedVehiclesSection
                        vehicles={featuredVehicles}
                        loading={featuredLoading}
                        error={featuredError}
                        onRetry={retryFeatured}
                        variant="desktop"
                    />
                </section>

                <section
                    id="latest-vehicles"
                    aria-labelledby="latest-heading"
                    className="bg-white"
                >
                    <div className="mx-auto max-w-[1440px] px-6 py-14 lg:py-16">
                        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                                    Recently listed
                                </p>
                                <h2
                                    id="latest-heading"
                                    className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950"
                                >
                                    Latest listings
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Browse the newest listings on EMEVEND.
                                </p>
                            </div>
                            <Link
                                href="/marketplace"
                                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                            >
                                View marketplace <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        </div>

                        <LatestVehiclesSection
                            vehicles={latestVehicles}
                            loading={latestLoading}
                            error={latestError}
                            onRetry={retryLatest}
                            variant="desktop"
                        />
                    </div>
                </section>

            </main>

            <FloatingHomeActions />
            <PublicSupportWidget />
            <PublicFooter />
        </div>
    );
}
