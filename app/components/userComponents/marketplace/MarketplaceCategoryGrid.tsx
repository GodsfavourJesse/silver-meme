"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Apple,
    ArrowRight,
    ArrowUpRight,
    Baby,
    Briefcase,
    BriefcaseBusiness,
    CarFront,
    Hammer,
    House,
    Monitor,
    Package,
    PawPrint,
    Shirt,
    Smartphone,
    Sofa,
    Sparkles,
    TentTree,
    Wheat,
    Wrench,
    type LucideIcon,
} from "lucide-react";
import { getMarketplaceCategories, type MarketplaceCategory } from "@/app/services/user/marketplace/marketplace-categories.service";

/**
 * Optional fields the API may return. Everything is optional so the grid
 * works today and gets richer as the backend supplies more data.
 */
type CategoryExtras = {
    image?: string | null;
    imageUrl?: string | null;
    adsCount?: number | null;
    listingCount?: number | null;
    count?: number | null;
};
type Category = MarketplaceCategory & CategoryExtras;

const iconByName: Record<string, LucideIcon> = {
    Apple,
    Baby,
    Briefcase,
    BriefcaseBusiness,
    CarFront,
    Hammer,
    House,
    Monitor,
    PawPrint,
    Shirt,
    Smartphone,
    Sofa,
    Sparkles,
    TentTree,
    Wheat,
    Wrench,
};

/** Gradient shown behind the photo, and on its own if the photo is missing. */
const categoryGradient: Record<string, string> = {
    vehicles: "from-blue-500 to-blue-800",
    property: "from-emerald-500 to-emerald-800",
    "phones-tablets": "from-violet-500 to-violet-800",
    electronics: "from-cyan-500 to-cyan-800",
    "home-furniture-appliances": "from-amber-500 to-amber-700",
    fashion: "from-pink-500 to-pink-800",
    "beauty-personal-care": "from-rose-500 to-rose-800",
    services: "from-indigo-500 to-indigo-800",
    "repair-construction": "from-orange-500 to-orange-700",
    "commercial-equipment-tools": "from-slate-500 to-slate-800",
    "leisure-activities": "from-teal-500 to-teal-800",
    "babies-kids": "from-fuchsia-500 to-fuchsia-800",
    food: "from-lime-600 to-lime-800",
    "agriculture-farming": "from-yellow-500 to-yellow-700",
    "animals-pets": "from-sky-500 to-sky-800",
    jobs: "from-blue-500 to-blue-800",
};
const defaultGradient = "from-slate-500 to-slate-800";

const numberFormat = new Intl.NumberFormat("en-NG");

function getAdCount(category: Category): number | null {
    const value = category.adsCount ?? category.listingCount ?? category.count;
    return typeof value === "number" ? value : null;
}

/** One card design for every screen size: photo as background, name on top of it. */
function CategoryCard({ category }: { category: Category }) {
    const [failed, setFailed] = useState(false);
    const Icon = iconByName[category.icon] ?? Package;
    const gradient = categoryGradient[category.slug] ?? defaultGradient;
    const src = category.image ?? category.imageUrl ?? `/images/categories/${category.slug}.jpg`;
    const adCount = getAdCount(category);

    return (
        <Link
            href={`/marketplace?category=${encodeURIComponent(category.slug)}`}
            aria-label={category.name}
            className="group relative block aspect-square overflow-hidden rounded-lg sm:rounded-xl bg-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-10px_rgba(15,23,42,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0877D9] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none"
        >
            {/* Background: gradient first, photo on top when it loads */}
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} aria-hidden="true" />
            {failed ? (
                <Icon
                    className="absolute left-1/2 top-[36%] size-[34%] -translate-x-1/2 -translate-y-1/2 text-white/85"
                    strokeWidth={1.4}
                    aria-hidden="true"
                />
            ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed(true)}
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
            )}

            {/* Legibility overlay */}
            <div
                className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent"
                aria-hidden="true"
            />

            {/* Hover affordance */}
            <span
                className="absolute right-1.5 top-1.5 hidden size-6 place-items-center rounded-full bg-white/90 text-slate-800 opacity-0 shadow-sm transition group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none sm:grid"
                aria-hidden="true"
            >
                <ArrowUpRight size={13} />
            </span>

            {/* Text */}
            <div className="absolute inset-x-0 bottom-0 p-1.5 sm:p-2">
                <p className="line-clamp-2 text-[10px] font-semibold leading-[12px] text-white sm:text-xs sm:leading-[14px]">
                    {category.name}
                </p>
                {adCount !== null && (
                    <p className="mt-px text-[9px] font-medium text-white/75 sm:text-[10px]">
                        {numberFormat.format(adCount)} ads
                    </p>
                )}
            </div>
        </Link>
    );
}

function CategorySkeleton() {
    return <div className="aspect-square animate-pulse rounded-lg bg-slate-200 sm:rounded-xl" />;
}

/**
 * `compact` only trims the section chrome (padding, background, subtitle).
 * The cards themselves are identical in both modes.
 */
export function MarketplaceCategoryGrid({ compact = false }: { compact?: boolean }) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();
        getMarketplaceCategories(controller.signal)
            .then((data) => setCategories(data as Category[]))
            .catch(() => undefined)
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, []);

    if (!loading && !categories.length) return null;

    return (
        <section
            aria-labelledby="marketplace-categories-title"
            className={compact ? "px-4 py-5" : "bg-white px-4 py-8 sm:px-6 lg:px-16 lg:py-12"}
        >
            <div className={`mx-auto ${compact ? "" : "max-w-[1440px]"}`}>
                <header className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
                    <div>
                        <h2
                            id="marketplace-categories-title"
                            className="text-lg font-bold tracking-tight text-slate-900 sm:text-2xl"
                        >
                            Shop by category
                        </h2>
                        {!compact && (
                            <p className="mt-1 hidden text-sm text-slate-500 sm:block">
                                Browse thousands of listings from verified sellers.
                            </p>
                        )}
                    </div>
                    <Link
                        href="/marketplace"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-semibold text-[#0877D9] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0877D9] focus-visible:ring-offset-2 sm:text-sm"
                    >
                        See all listings <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                </header>

                <div
                    className="grid grid-cols-4 gap-3 sm:grid-cols-5 sm:gap-4 md:grid-cols-6 lg:grid-cols-8 lg:gap-5 xl:grid-cols-10"
                    aria-busy={loading}
                >
                    {loading
                        ? Array.from({ length: 12 }).map((_, i) => <CategorySkeleton key={i} />)
                        : categories.map((category) => <CategoryCard key={category.id} category={category} />)}
                </div>
            </div>
        </section>
    );
}