"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { BadgeCheck, Store, UserRound } from "lucide-react";
import { getPublicSellerProfile, searchMarketplace } from "@/app/services/user/marketplace/marketplace.service";
import { MarketplaceListingCard } from "@/app/components/userComponents/marketplace/MarketplaceListingCard";

export default function PublicSellerProfilePage() {
    const params = useParams<{ sellerId: string }>();
    const sellerId = params?.sellerId;
    const profile = useQuery({
        queryKey: ["public-seller", sellerId],
        queryFn: () => getPublicSellerProfile(sellerId!).then((response) => response.data),
        enabled: Boolean(sellerId),
    });
    const inventory = useInfiniteQuery({
        queryKey: ["public-seller-inventory", sellerId],
        initialPageParam: 1,
        queryFn: ({ pageParam }) => searchMarketplace({ sellerId, page: pageParam, limit: 24, sort: "newest" }),
        getNextPageParam: (lastPage) => lastPage.data.pagination.hasNextPage ? lastPage.data.pagination.page + 1 : undefined,
        enabled: Boolean(sellerId),
    });

    if (profile.isLoading) return <main className="min-h-screen bg-slate-50 px-4 py-16 text-center text-sm text-slate-500">Loading seller profile…</main>;
    if (profile.isError || !profile.data) return <main className="min-h-screen bg-slate-50 px-4 py-16 text-center"><p className="font-semibold text-slate-900">Seller profile unavailable</p><Link className="mt-3 inline-block text-sm font-semibold text-blue-600" href="/marketplace">Return to marketplace</Link></main>;

    const seller = profile.data;
    const listings = inventory.data?.pages.flatMap((page) => page.data.listings) ?? [];
    const totalListings = inventory.data?.pages[0]?.data.pagination.total ?? 0;

    return (
        <main className="min-h-screen bg-slate-50 pb-16">
            <div className="h-36 bg-gradient-to-r from-[#0877D9] via-[#1491FF] to-[#56B5FF] sm:h-48" />
            <div className="mx-auto -mt-12 max-w-6xl px-4 sm:-mt-16 sm:px-6">
                <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
                    <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-blue-50 text-blue-600 ring-4 ring-white sm:size-24">
                        {seller.avatarUrl ? <Image src={seller.avatarUrl} alt="" width={96} height={96} unoptimized className="size-full object-cover" /> : seller.accountType === "DEALER" ? <Store size={32} /> : <UserRound size={32} />}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{seller.displayName || "Marketplace seller"}</h1>
                            {seller.verifiedDealer && <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"><BadgeCheck size={14} /> Verified dealer</span>}
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{seller.accountType === "DEALER" ? "Seller storefront · all approved inventory" : "Public seller profile · all approved inventory"}</p>
                    </div>
                    {seller.verifiedDealer && <Link href={`/dealers/${seller.id}`} className="inline-flex min-h-10 items-center justify-center rounded-xl border border-blue-200 px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-50">View vehicle profile</Link>}
                </section>

                <section className="mt-8" aria-labelledby="seller-inventory-title">
                    <div className="mb-4 flex items-end justify-between gap-4">
                        <div><h2 id="seller-inventory-title" className="text-lg font-bold text-slate-900">All inventory</h2><p className="mt-1 text-sm text-slate-500">Approved listings from this seller across categories</p></div>
                        <span className="text-sm font-semibold text-slate-500">{totalListings} listings</span>
                    </div>
                    {inventory.isLoading ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading listings…</div> : inventory.isError && !listings.length ? <div className="rounded-xl border border-rose-200 bg-white p-8 text-center text-sm text-rose-700">We couldn’t load this seller’s listings. Please refresh and try again.</div> : listings.length ? <><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{listings.map((item) => <MarketplaceListingCard key={item.listing.id} result={item} />)}</div>{inventory.hasNextPage && <div className="mt-8 text-center"><button type="button" onClick={() => void inventory.fetchNextPage()} disabled={inventory.isFetchingNextPage} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0877D9] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0669C3] disabled:opacity-60">{inventory.isFetchingNextPage ? "Loading…" : "Load more listings"}</button></div>}</> : <div className="rounded-xl border border-slate-200 bg-white p-10 text-center"><Store className="mx-auto text-slate-300" size={30} /><p className="mt-3 font-semibold text-slate-800">No active listings yet</p><p className="mt-1 text-sm text-slate-500">This seller’s approved inventory will appear here.</p></div>}
                </section>
            </div>
        </main>
    );
}
