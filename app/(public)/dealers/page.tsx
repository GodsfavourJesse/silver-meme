"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    AlertCircle,
    ArrowRight,
    BadgeCheck,
    Building2,
    ChevronLeft,
    ChevronRight,
    Search,
    Store,
    UserRound,
} from "lucide-react";
import { usePublicDealers } from "@/app/hooks/user/dealer/useDealer";
import type { PublicDealerDirectoryItem } from "@/app/types/user/dealer/dealer.types";

const PAGE_SIZE = 12;

function SellerCard({ seller }: { seller: PublicDealerDirectoryItem }) {
    const name = seller.displayName || seller.companyName || "Marketplace seller";
    const isDealer = seller.accountType === "DEALER";
    const href = seller.verified
        ? `/dealers/${encodeURIComponent(seller.userId)}`
        : `/sellers/${encodeURIComponent(seller.userId)}`;

    return (
        <Link
            href={href}
            className="group relative isolate block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF] focus-visible:ring-offset-2"
            aria-label={`View ${name}'s profile and ${seller.listingCount} listings`}
        >
            <div className="relative h-14 overflow-hidden bg-gradient-to-r from-blue-100 via-sky-50 to-slate-100">
                {seller.coverPhotoUrl && <Image src={seller.coverPhotoUrl} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/10 to-transparent" />
            </div>
            <div className="flex items-center gap-3 px-3.5 pb-3.5 pt-0 sm:px-4 sm:pb-4">
                <div className="relative -mt-7 grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border-[3px] border-white bg-blue-50 text-blue-600 shadow-sm">
                    {seller.profilePictureUrl ? (
                        <Image src={seller.profilePictureUrl} alt="" fill unoptimized sizes="48px" className="object-cover" />
                    ) : isDealer ? <Building2 size={20} /> : <UserRound size={20} />}
                </div>
                <div className="min-w-0 flex-1 pt-2.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <h2 className="truncate text-sm font-bold text-slate-900 group-hover:text-blue-700">{name}</h2>
                        {seller.verified && <BadgeCheck aria-label="Verified dealer" size={15} className="shrink-0 fill-blue-600 text-blue-600" />}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{isDealer ? "Dealer" : "Seller"} · {seller.listingCount} {seller.listingCount === 1 ? "listing" : "listings"}</p>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-blue-50 group-hover:text-blue-600"><ArrowRight size={16} /></span>
            </div>
        </Link>
    );
}

function SellerSkeleton() {
    return <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="h-14 bg-slate-100" /><div className="flex items-center gap-3 p-3.5"><div className="size-12 rounded-2xl bg-slate-200" /><div className="flex-1 space-y-2"><div className="h-3 w-2/3 rounded bg-slate-200" /><div className="h-2.5 w-1/2 rounded bg-slate-100" /></div></div></div>;
}

export default function DealersPage() {
    const [searchInput, setSearchInput] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput.trim());
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const query = usePublicDealers({ search: debouncedSearch, page, limit: PAGE_SIZE });
    const sellers = query.data?.data.items ?? [];
    const pagination = query.data?.data.pagination;
    const totalPages = pagination?.totalPages ?? 0;

    return (
        <main className="min-h-screen bg-[#F5F8FC] pb-24">
            <header className="bg-gradient-to-r from-[#0759A8] via-[#0877D9] to-[#1491FF] text-white">
                <div className="mx-auto max-w-6xl px-4 pb-5 pt-[max(18px,env(safe-area-inset-top))] sm:px-6 sm:pb-8 sm:pt-8">
                    <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-white/75 transition hover:text-white"><ChevronLeft size={15} /> Home</Link>
                    <div className="flex items-end justify-between gap-4">
                        <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">EMEVEND community</p><h1 className="mt-1 text-xl font-bold tracking-tight sm:text-3xl">Sellers & dealers</h1><p className="mt-1 text-xs text-white/80 sm:text-sm">Find people with active listings across the marketplace.</p></div>
                        <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-white/15 sm:grid"><Store size={23} /></span>
                    </div>
                    <label className="mt-4 flex h-11 items-center gap-2.5 rounded-xl border border-white/30 bg-white px-3.5 text-slate-500 shadow-lg shadow-blue-950/10 focus-within:ring-2 focus-within:ring-white/70 sm:mt-6 sm:max-w-xl">
                        <Search size={17} className="shrink-0" />
                        <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search sellers or dealers" className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" />
                        {searchInput && <button type="button" onClick={() => setSearchInput("")} aria-label="Clear search" className="text-slate-400 hover:text-slate-700">×</button>}
                    </label>
                </div>
            </header>

            <section className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <div><h2 className="text-sm font-bold text-slate-900 sm:text-base">Marketplace people</h2><p className="mt-0.5 text-[11px] text-slate-500">{query.isPending ? "Loading sellers…" : `${(pagination?.total ?? 0).toLocaleString()} sellers with active listings`}</p></div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200"><UserRound size={12} /> Sellers</span>
                </div>

                {query.isError && !query.data ? (
                    <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center"><AlertCircle className="mx-auto text-rose-500" size={23} /><p className="mt-2 text-sm font-semibold text-slate-900">We couldn’t load sellers</p><button onClick={() => void query.refetch()} className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Try again</button></div>
                ) : query.isPending ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <SellerSkeleton key={i} />)}</div>
                ) : sellers.length ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{sellers.map((seller) => <SellerCard key={seller.userId} seller={seller} />)}</div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center"><Store className="mx-auto text-slate-300" size={26} /><p className="mt-2 text-sm font-semibold text-slate-900">No sellers found</p><p className="mt-1 text-xs text-slate-500">Try a different name or check back soon.</p></div>
                )}

                {sellers.length > 0 && totalPages > 1 && <nav aria-label="Seller pages" className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2.5"><p className="pl-2 text-xs text-slate-500">Page {page} of {totalPages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))} aria-label="Previous page" className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronLeft size={17} /></button><button type="button" disabled={page >= totalPages || query.isFetching} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} aria-label="Next page" className="grid size-9 place-items-center rounded-lg bg-blue-600 text-white disabled:opacity-40"><ChevronRight size={17} /></button></div></nav>}
            </section>
        </main>
    );
}
