"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Apple, ArrowLeft, ArrowRight, Baby, Briefcase, BriefcaseBusiness, CarFront, Hammer, House, LoaderCircle, Monitor, Package, PawPrint, Shirt, Smartphone, Sofa, Sparkles, TentTree, Wheat, Wrench, type LucideIcon } from "lucide-react";
import { getMarketplaceCategories, type MarketplaceCategory } from "@/app/services/user/marketplace/marketplace-categories.service";
import CreateListingForm from "./CreateListingForm";
import ProductListingForm from "./ProductListingForm";

type CategoryWithImage = MarketplaceCategory & { image?: string | null; imageUrl?: string | null };

const categoryIcons: Record<string, LucideIcon> = { Apple, Baby, Briefcase, BriefcaseBusiness, CarFront, Hammer, House, Monitor, PawPrint, Shirt, Smartphone, Sofa, Sparkles, TentTree, Wheat, Wrench };
const categoryTones: Record<string, { background: string; foreground: string }> = {
    vehicles: { background: "bg-blue-100", foreground: "text-blue-700" }, property: { background: "bg-emerald-100", foreground: "text-emerald-700" }, "phones-tablets": { background: "bg-violet-100", foreground: "text-violet-700" }, electronics: { background: "bg-cyan-100", foreground: "text-cyan-700" }, "home-furniture-appliances": { background: "bg-amber-100", foreground: "text-amber-700" }, fashion: { background: "bg-pink-100", foreground: "text-pink-700" }, "beauty-personal-care": { background: "bg-rose-100", foreground: "text-rose-700" }, services: { background: "bg-indigo-100", foreground: "text-indigo-700" }, "repair-construction": { background: "bg-orange-100", foreground: "text-orange-700" }, "commercial-equipment-tools": { background: "bg-slate-200", foreground: "text-slate-700" }, "leisure-activities": { background: "bg-teal-100", foreground: "text-teal-700" }, "babies-kids": { background: "bg-fuchsia-100", foreground: "text-fuchsia-700" }, food: { background: "bg-lime-100", foreground: "text-lime-700" }, "agriculture-farming": { background: "bg-yellow-100", foreground: "text-yellow-700" }, "animals-pets": { background: "bg-sky-100", foreground: "text-sky-700" }, jobs: { background: "bg-blue-100", foreground: "text-blue-700" },
};

function CategoryArtwork({ category }: { category: CategoryWithImage }) {
    const [imageFailed, setImageFailed] = useState(false);
    const Icon = categoryIcons[category.icon] ?? Package;
    const tone = categoryTones[category.slug] ?? { background: "bg-slate-200", foreground: "text-slate-700" };
    const image = category.image ?? category.imageUrl ?? "/images/categories/" + category.slug + ".jpg";

    return <span className={"absolute inset-0 overflow-hidden " + tone.background} aria-hidden="true">
        {imageFailed ? <Icon size={104} strokeWidth={1.1} className={"absolute -bottom-5 -right-4 opacity-30 " + tone.foreground} /> : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" decoding="async" onError={() => setImageFailed(true)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        )}
    </span>;
}

function CategorySkeleton() {
    return <div className="aspect-[1.1/1] animate-pulse rounded-2xl bg-slate-200 sm:aspect-[1.25/1] sm:rounded-3xl" />;
}

export default function ProductListingEntry() {
    const [categories, setCategories] = useState<CategoryWithImage[]>([]);
    const [selectedSlug, setSelectedSlug] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        getMarketplaceCategories(controller.signal)
            .then((items) => setCategories(items as CategoryWithImage[]))
            .catch((requestError: unknown) => {
                if (!controller.signal.aborted) setError(requestError instanceof Error ? requestError.message : "Categories could not be loaded. Please try again.");
            })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, []);

    const selected = categories.find((item) => item.slug === selectedSlug);

    return <div className="mx-auto w-full max-w-6xl text-slate-900">
        <Link href="/dashboard/my-listings" className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-[#0877D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0877D9] focus-visible:ring-offset-2">
            <ArrowLeft size={16} aria-hidden="true" /> My listings
        </Link>

        {!selected ? (
            <section aria-labelledby="listing-entry-title" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <header className="border-b border-blue-700/30 bg-gradient-to-r from-[#0759A8] via-[#0877D9] to-[#1491FF] px-5 py-7 text-white sm:px-8 sm:py-9">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white"><Package size={14} aria-hidden="true" /> Create a listing</div>
                    <h1 id="listing-entry-title" className="text-2xl font-bold tracking-tight sm:text-3xl">What would you like to sell?</h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">Choose a category to get the right listing form. Add your details and photos in a few simple steps.</p>
                </header>

                <div className="p-4 sm:p-8">
                    {/* <div className="mb-4 flex items-end justify-between gap-3">
                        <div><h2 className="text-base font-bold text-slate-900 sm:text-lg">Choose a category</h2><p className="mt-1 text-xs text-slate-500 sm:text-sm">Select one to continue.</p></div>
                        {loading && <LoaderCircle size={18} className="animate-spin text-[#0877D9]" aria-label="Loading categories" />}
                    </div> */}

                    {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error} Refresh the page to try again.</p>}

                    <div role="radiogroup" aria-label="Listing categories" aria-busy={loading} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                        {loading ? Array.from({ length: 8 }).map((_, index) => <CategorySkeleton key={index} />) : categories.map((item) => {
                            const Icon = categoryIcons[item.icon] ?? Package;
                            return <button key={item.id} type="button" role="radio" aria-checked={selectedSlug === item.slug} onClick={() => setSelectedSlug(item.slug)} className="group relative isolate flex aspect-[1.1/1] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0877D9] focus-visible:ring-offset-2 active:scale-[0.985] motion-reduce:transition-none sm:aspect-[1.25/1] sm:rounded-3xl">
                                <CategoryArtwork category={item} />
                                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-slate-950/0" aria-hidden="true" />
                                <span className="relative z-10 flex w-full items-start justify-between p-3 sm:p-4">
                                    <span className="grid size-9 place-items-center rounded-full border border-white/30 bg-slate-950/20 text-white shadow-sm backdrop-blur-md sm:size-10"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                                    <span className="grid size-7 place-items-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md sm:size-8"><ArrowRight size={14} aria-hidden="true" /></span>
                                </span>
                                <span className="relative z-10 mt-auto block p-3 sm:p-4">
                                    <span className="block line-clamp-2 text-sm font-bold leading-5 text-white sm:text-base sm:leading-6">{item.name}</span>
                                    <span className="mt-1 block line-clamp-2 text-[10px] leading-4 text-white/80 sm:text-xs">{item.description || "Add a listing in this category"}</span>
                                </span>
                            </button>;
                        })}
                    </div>
                </div>
            </section>
        ) : (
            <section aria-labelledby="listing-form-title">
                <header className="mb-5 flex flex-col gap-4 rounded-3xl border border-blue-700/30 bg-gradient-to-r from-[#0759A8] via-[#0877D9] to-[#1491FF] p-4 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/15 text-white">{(() => { const Icon = categoryIcons[selected.icon] ?? Package; return <Icon size={23} strokeWidth={1.8} aria-hidden="true" />; })()}</span>
                        <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/75">Selected category</span><h1 id="listing-form-title" className="mt-0.5 truncate text-lg font-bold text-white sm:text-xl">{selected.name}</h1></span>
                    </div>
                    <button type="button" onClick={() => setSelectedSlug("")} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0877D9] sm:w-auto"><ArrowLeft size={15} aria-hidden="true" /> Change category</button>
                </header>
                {selected.slug === "vehicles" ? <CreateListingForm /> : <ProductListingForm category={selected} />}
            </section>
        )}
    </div>;
}
