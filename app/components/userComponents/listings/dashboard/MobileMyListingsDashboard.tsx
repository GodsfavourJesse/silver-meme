"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    ExternalLink,
    FilePlus2,
    History,
    Image as ImageIcon,
    LoaderCircle,
    MapPin,
    MoreHorizontal,
    MoreVertical,
    Pencil,
    Plus,
    RefreshCw,
    RotateCcw,
    Rocket,
    Search,
    Trash2,
    X,
    type LucideIcon,
} from "lucide-react";


import type {
    ListingStatus,
    SellerListingItem,
} from "@/app/types/user/listings/listing.types";
import { useSharedMyListingsDashboard } from "../context/my-listings-dashboard-provider";
import { CategoryFilterPicker } from "./CategoryFilterPicker";

type DashboardFilter = "ALL" | ListingStatus;

const FILTERS: { label: string; value: DashboardFilter }[] = [
    { label: "All", value: "ALL" },
    { label: "Live", value: "APPROVED" },
    { label: "Pending", value: "PENDING_REVIEW" },
    { label: "Drafts", value: "DRAFT" },
    { label: "Rejected", value: "REJECTED" },
];

const STATUS_STYLES: Record<ListingStatus, string> = {
    DRAFT: "border-slate-200 bg-slate-100/80 text-slate-600",
    PENDING_REVIEW: "border-amber-200 bg-amber-50/80 text-amber-700",
    APPROVED: "border-emerald-200 bg-emerald-50/80 text-emerald-700",
    REJECTED: "border-rose-200 bg-rose-50/80 text-rose-700",
    EXPIRED: "border-slate-200 bg-slate-100/80 text-slate-500",
    SOLD: "border-blue-200 bg-blue-50/80 text-blue-700",
    SUSPENDED: "border-rose-200 bg-rose-50/80 text-rose-700",
    DELETED: "border-slate-200 bg-slate-100/80 text-slate-500",
};

const STATUS_LABELS: Partial<Record<ListingStatus, string>> = {
    APPROVED: "Live",
    PENDING_REVIEW: "Pending",
};

/** Frosted glass surface used across the page. */
const GLASS =
    "border border-white/70 bg-white/65 backdrop-blur-xl shadow-[0_10px_30px_-14px_rgba(20,145,255,0.25)]";

const GLASS_BUTTON = `flex size-10 items-center justify-center rounded-full ${GLASS} text-slate-600 transition active:scale-95 disabled:opacity-50`;

// Helpers
function formatStatus(status: ListingStatus) {
    return (
        STATUS_LABELS[status] ??
        status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (character) => character.toUpperCase())
    );
}

function formatPrice(price: string | number, currency: string) {
    const amount = Number(price);
    if (!Number.isFinite(amount)) return `${currency} ${price}`;

    try {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(amount);
    } catch {
        return `${currency} ${amount.toLocaleString("en-NG")}`;
    }
}

function locationName(item: SellerListingItem) {
    return [item.listing.city, item.listing.state]
        .filter((value): value is string => Boolean(value?.trim()))
        .join(", ");
}

const canEdit = (status: ListingStatus) =>
    status === "DRAFT" || status === "REJECTED";

const canSubmit = (status: ListingStatus) =>
    status === "DRAFT" || status === "REJECTED";

const canMarkSold = (status: ListingStatus) =>
    status === "APPROVED";

const canReactivate = (status: ListingStatus) =>
    status === "EXPIRED" || status === "SOLD" || status === "SUSPENDED";

const canDelete = (status: ListingStatus) =>
    status !== "DELETED";

const editHref = (id: string) =>
    `/dashboard/my-listings/${encodeURIComponent(id)}/edit`;

const boostHref = (id: string) =>
    `/dashboard/my-listings/${encodeURIComponent(id)}/boost`;

const publicHref = (id: string) =>
    `/marketplace/${encodeURIComponent(id)}`;

// UI pieces
function BottomSheet({
    open,
    onClose,
    labelledBy,
    role = "dialog",
    children,
}: {
    open: boolean;
    onClose: () => void;
    labelledBy: string;
    role?: "dialog" | "alertdialog";
    children: ReactNode;
}) {
    const reduced = useReducedMotion();

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50000 flex items-end justify-center bg-slate-950/30 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) onClose();
                    }}
                >
                    <motion.section
                        role={role}
                        aria-modal="true"
                        aria-labelledby={labelledBy}
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={
                            reduced
                                ? { duration: 0 }
                                : { type: "spring", damping: 32, stiffness: 340 }
                        }
                        drag="y"
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={{ top: 0, bottom: 0.6 }}
                        onDragEnd={(_, info) => {
                            if (info.offset.y > 90 || info.velocity.y > 500) {
                                onClose();
                            }
                        }}
                        className="w-full max-w-xl rounded-t-[28px] border border-white/70 bg-white/80 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-20px_60px_-20px_rgba(15,23,42,0.35)] backdrop-blur-2xl"
                    >
                        <div
                            className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300/80"
                            aria-hidden="true"
                        />
                        {children}
                    </motion.section>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

function SheetAction({
    icon: Icon,
    label,
    href,
    onClick,
    disabled,
    tone = "default",
    trailing,
}: {
    icon: LucideIcon;
    label: string;
    href?: string;
    onClick?: () => void;
    disabled?: boolean;
    tone?: "default" | "brand" | "danger";
    trailing?: ReactNode;
}) {
    const tile =
        tone === "brand"
            ? "bg-[#EAF5FF] text-[#1491FF]"
            : tone === "danger"
                ? "bg-rose-50 text-rose-600"
                : "bg-slate-100 text-slate-500";

    const text =
        tone === "brand"
            ? "text-[#0877D9]"
            : tone === "danger"
                ? "text-rose-600"
                : "text-slate-800";

    const className = `flex min-h-[52px] w-full items-center gap-3.5 px-3 text-left text-[15px] font-medium transition active:bg-slate-100/70 disabled:opacity-40 ${text}`;

    const content = (
        <>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tile}`}>
                <Icon size={18} />
            </span>
            <span className="flex-1">{label}</span>
            {trailing}
        </>
    );

    return href ? (
        <Link href={href} onClick={onClick} className={className}>
            {content}
        </Link>
    ) : (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={className}
        >
            {content}
        </button>
    );
}

function Toast({
    type,
    message,
    onDismiss,
}: {
    type: "error" | "success";
    message: string;
    onDismiss: () => void;
}) {
    const isError = type === "error";

    return (
        <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            role={isError ? "alert" : "status"}
            className={`fixed inset-x-4 top-[calc(0.75rem+env(safe-area-inset-top))] z-[600] mx-auto flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-xl ${
                isError
                    ? "border-rose-200/80 bg-rose-50/90 text-rose-800"
                    : "border-emerald-200/80 bg-emerald-50/90 text-emerald-800"
            }`}
        >
            {isError ? (
                <AlertCircle size={18} className="shrink-0" />
            ) : (
                <CheckCircle2 size={18} className="shrink-0" />
            )}

            <p className="flex-1 leading-5">{message}</p>

            <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss"
                className="rounded-full p-1 opacity-60 active:opacity-100"
            >
                <X size={15} />
            </button>
        </motion.div>
    );
}

function SkeletonCards() {
    return (
        <div
            className="space-y-3"
            aria-busy="true"
            aria-label="Loading your listings"
        >
            {[0, 1, 2, 3].map((item) => (
                <div
                    key={item}
                    className={`flex gap-3.5 rounded-3xl p-3 ${GLASS}`}
                >
                    <div className="size-[88px] shrink-0 animate-pulse rounded-2xl bg-slate-200/70" />

                    <div className="flex-1 space-y-3 py-1.5">
                        <div className="h-4 w-3/4 animate-pulse rounded-full bg-slate-200/70" />
                        <div className="h-5 w-1/3 animate-pulse rounded-full bg-slate-200/70" />
                        <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-slate-200/70" />
                    </div>
                </div>
            ))}
        </div>
    );
}

// Page
export default function MobileMyListingsDashboard() {
    const prefersReducedMotion = useReducedMotion();

    // Shared listing state and behaviour live in the dashboard hook.
    const {
        data,
        activeFilter,
        activeCategory,
        searchQuery,
        setSearchQuery,
        page,
        setPage,
        isLoading,
        isRefreshing,
        error,
        setError,
        notice,
        setNotice,
        busyListingId,
        menuListing,
        menuListingId,
        setMenuListingId,
        deleteTarget,
        setDeleteTarget,
        isDeleting,
        loadListings,
        changeFilter,
        changeCategory,
        getStatusCount,
        handleLifecycleAction,
        handleDelete,
        filteredItems,
        deletedCount,
    } = useSharedMyListingsDashboard();

    // These are mobile-only presentation states.
    const [moreOpen, setMoreOpen] = useState(false);

    const setMenuListing = (item: SellerListingItem | null) => {
        setMenuListingId(item?.listing.id ?? null);
    };

    const runAction = (
        item: SellerListingItem,
        action: "submit" | "reactivate" | "sold",
    ) => handleLifecycleAction(item, action);

    const removeListing = handleDelete;

    /* Lock page scroll while a sheet is open; Escape closes it. */
    const sheetOpen = Boolean(menuListingId || deleteTarget || moreOpen);

    useEffect(() => {
        if (!sheetOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || isDeleting) return;

            setMenuListingId(null);
            setDeleteTarget(null);
            setMoreOpen(false);
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleEscape);
        };
    }, [sheetOpen, isDeleting, setMenuListingId, setDeleteTarget]);

    const transition = prefersReducedMotion
        ? { duration: 0 }
        : { duration: 0.22, ease: "easeOut" as const };

    const stats: {
        label: string;
        value: number;
        filter: DashboardFilter;
        dot: string;
    }[] = [
        {
            label: "Live",
            value: getStatusCount("APPROVED"),
            filter: "APPROVED",
            dot: "bg-emerald-500",
        },
        {
            label: "Pending",
            value: getStatusCount("PENDING_REVIEW"),
            filter: "PENDING_REVIEW",
            dot: "bg-amber-500",
        },
        {
            label: "Drafts",
            value: getStatusCount("DRAFT"),
            filter: "DRAFT",
            dot: "bg-slate-400",
        },
    ];

    return (
        <main className="relative isolate min-h-screen overflow-x-hidden bg-white text-slate-900 lg:hidden">
            <div className="mx-auto w-full max-w-xl px-4 pb-44">
                {/* Header */}
                <header className="-mx-4 flex items-center justify-between bg-gradient-to-r from-[#0877D9] via-[#1491FF] to-[#56B5FF] px-4 pb-5 pt-[max(20px,env(safe-area-inset-top))] text-white shadow-sm">
                    <h1 className="text-[28px] font-bold tracking-tight text-white">
                        My listings
                    </h1>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => void loadListings({ silent: true })}
                            disabled={isLoading || isRefreshing}
                            aria-label="Refresh listings"
                            className="flex size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white shadow-sm transition hover:bg-white/25 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={isRefreshing ? "animate-spin" : ""}
                            />
                        </button>

                        <button
                            type="button"
                            onClick={() => setMoreOpen(true)}
                            aria-label="More options"
                            className="flex size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white shadow-sm transition hover:bg-white/25"
                        >
                            <MoreHorizontal size={19} />
                        </button>
                    </div>
                </header>

                {/* Overview: each tile also filters the list */}
                <section
                    aria-label="Overview"
                    className="mt-5 grid grid-cols-3 gap-2.5"
                >
                    {stats.map((stat) => (
                        <button
                            key={stat.label}
                            type="button"
                            onClick={() => changeFilter(stat.filter)}
                            className={`rounded-2xl p-3.5 text-left transition active:scale-[0.97] ${GLASS} ${
                                activeFilter === stat.filter
                                    ? "ring-2 ring-[#1491FF]/60"
                                    : ""
                            }`}
                        >
                            <p className="text-2xl font-bold leading-none tracking-tight text-slate-900 tabular-nums">
                                {stat.value}
                            </p>

                            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                <span className={`size-1.5 rounded-full ${stat.dot}`} />
                                {stat.label}
                            </p>
                        </button>
                    ))}
                </section>

                {/* Sticky search + category and status filters */}
                <div className="sticky top-0 z-20 -mx-4 mt-5 border-b border-slate-100 bg-white/95 px-4 pb-3 pt-2 backdrop-blur-xl">
                    <label className="relative block">
                        <span className="sr-only">Search your listings</span>

                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search"
                            className="h-11 w-full rounded-2xl border border-white/80 bg-white/70 pl-10 pr-10 text-[16px] text-slate-800 shadow-sm outline-none backdrop-blur-xl transition placeholder:text-slate-400 focus:border-[#1491FF] focus:bg-white focus:ring-4 focus:ring-[#1491FF]/10"
                        />

                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-slate-300/60 text-slate-600"
                            >
                                <X size={12} />
                            </button>
                        )}
                    </label>

                    <div className="mt-3">
                        <CategoryFilterPicker
                            categories={data.categorySummaries}
                            selected={activeCategory}
                            total={data.summary.total}
                            onChange={changeCategory}
                        />
                    </div>
                    <div
                        role="tablist"
                        aria-label="Filter listings by status"
                        className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {FILTERS.map((filter) => {
                            const selected = activeFilter === filter.value;

                            return (
                                <button
                                    key={filter.value}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => changeFilter(filter.value)}
                                    className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-medium transition active:scale-95 ${
                                        selected
                                            ? "bg-[#1491FF] text-white shadow-[0_6px_16px_-6px_rgba(20,145,255,0.7)]"
                                            : "border border-white/80 bg-white/60 text-slate-600 backdrop-blur-xl"
                                    }`}
                                >
                                    {filter.label}<span className="ml-1 opacity-75">{getStatusCount(filter.value)}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Listings */}
                <div className="mt-4">
                    {isLoading ? (
                        <SkeletonCards />
                    ) : filteredItems.length === 0 ? (
                        <section className={`rounded-3xl px-6 py-12 text-center ${GLASS}`}>
                            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EAF5FF] text-[#1491FF]">
                                {searchQuery ? (
                                    <Search size={24} />
                                ) : (
                                    <FilePlus2 size={24} />
                                )}
                            </div>

                            <h2 className="mt-4 text-base font-semibold text-slate-900">
                                {searchQuery
                                    ? "No matches"
                                    : activeFilter === "ALL"
                                        ? "No listings yet"
                                        : "Nothing here"}
                            </h2>

                            <p className="mx-auto mt-1.5 max-w-[16rem] text-sm leading-5 text-slate-500">
                                {searchQuery
                                    ? "Try another name or location."
                                    : activeFilter === "ALL"
                                        ? "Create your first listing to see it here."
                                        : "No listings in this category."}
                            </p>

                            {(searchQuery || activeFilter !== "ALL") && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        searchQuery
                                            ? setSearchQuery("")
                                            : changeFilter("ALL")
                                    }
                                    className="mt-5 inline-flex h-10 items-center rounded-full bg-[#EAF5FF] px-5 text-sm font-semibold text-[#0877D9] active:scale-95"
                                >
                                    {searchQuery ? "Clear search" : "View all"}
                                </button>
                            )}
                        </section>
                    ) : (
                        <motion.div layout className="space-y-3">
                            <AnimatePresence mode="popLayout">
                                {filteredItems.map((item) => {
                                    const { listing } = item;
                                    const busy = busyListingId === listing.id;
                                    const coverImageUrl =
                                        item.coverImage?.thumbnailUrl ||
                                        item.coverImage?.url;
                                    const location = locationName(item);
                                    const checkingPhotos =
                                        (item.imageAnalysis?.pending ?? 0) > 0;

                                    return (
                                        <motion.article
                                            layout
                                            key={listing.id}
                                            initial={
                                                prefersReducedMotion
                                                    ? false
                                                    : { opacity: 0, y: 8 }
                                            }
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={transition}
                                            className={`relative overflow-hidden rounded-3xl transition active:scale-[0.99] ${GLASS}`}
                                        >
                                            {/* Whole card opens the listing; the menu button sits above it */}
                                            <Link
                                                href={editHref(listing.id)}
                                                aria-label={`Open ${listing.title}`}
                                                className="absolute inset-0 z-0 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF]"
                                            />

                                            <div className="pointer-events-none relative z-[1] flex gap-3.5 p-3">
                                                <div className="relative size-[88px] shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                                                    {coverImageUrl ? (
                                                        <Image
                                                            src={coverImageUrl}
                                                            alt=""
                                                            fill
                                                            sizes="88px"
                                                            className="object-cover"
                                                            unoptimized
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center text-slate-300">
                                                            <ImageIcon size={24} />
                                                        </div>
                                                    )}

                                                    {busy && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                                                            <LoaderCircle
                                                                size={20}
                                                                className="animate-spin text-[#1491FF]"
                                                            />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1 py-0.5 pr-9">
                                                    <h3 className="truncate text-[15px] font-semibold text-slate-900">
                                                        {listing.title}
                                                    </h3>

                                                    <p className="mt-1 text-[17px] font-bold leading-6 tracking-tight text-slate-950 tabular-nums">
                                                        {formatPrice(
                                                            listing.price,
                                                            listing.currency,
                                                        )}
                                                    </p>

                                                    <div className="mt-1.5 flex min-w-0 items-center gap-2">
                                                        <span
                                                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[listing.status]}`}
                                                        >
                                                            {formatStatus(listing.status)}
                                                        </span>

                                                        {location && (
                                                            <span className="flex min-w-0 items-center gap-1 text-xs text-slate-500">
                                                                <MapPin
                                                                    size={12}
                                                                    className="shrink-0"
                                                                />
                                                                <span className="truncate">
                                                                    {location}
                                                                </span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setMenuListing(item)}
                                                aria-label={`Actions for ${listing.title}`}
                                                className="absolute right-1.5 top-2 z-10 flex size-10 items-center justify-center rounded-full text-slate-500 transition active:bg-slate-200/60"
                                            >
                                                <MoreVertical size={19} />
                                            </button>

                                            {(listing.rejectionReason || checkingPhotos) && (
                                                <div
                                                    className={`pointer-events-none relative z-[1] mx-3 mb-3 flex items-center gap-2 rounded-2xl px-3 py-2 text-xs ${
                                                        listing.rejectionReason
                                                            ? "bg-rose-50/80 text-rose-700"
                                                            : "bg-amber-50/80 text-amber-700"
                                                    }`}
                                                >
                                                    {listing.rejectionReason ? (
                                                        <AlertCircle
                                                            size={14}
                                                            className="shrink-0"
                                                        />
                                                    ) : (
                                                        <LoaderCircle
                                                            size={14}
                                                            className="shrink-0 animate-spin"
                                                        />
                                                    )}

                                                    <span className="line-clamp-1">
                                                        {listing.rejectionReason ??
                                                            "Checking photos"}
                                                    </span>
                                                </div>
                                            )}
                                        </motion.article>
                                    );
                                })}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* Pagination */}
                    {!isLoading && data.pagination.totalPages > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-5 flex items-center justify-center gap-3"
                        >
                            <button
                                type="button"
                                disabled={
                                    !data.pagination.hasPreviousPage || isLoading
                                }
                                onClick={() =>
                                    setPage((current) => Math.max(1, current - 1))
                                }
                                aria-label="Previous page"
                                className={`${GLASS_BUTTON} disabled:opacity-30`}
                            >
                                <ArrowLeft size={16} />
                            </button>

                            <span className="min-w-16 text-center text-sm font-medium text-slate-600 tabular-nums">
                                {data.pagination.page} / {data.pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={
                                    !data.pagination.hasNextPage || isLoading
                                }
                                onClick={() => setPage((current) => current + 1)}
                                aria-label="Next page"
                                className={`${GLASS_BUTTON} disabled:opacity-30`}
                            >
                                <ArrowRight size={16} />
                            </button>
                        </nav>
                    )}
                </div>
            </div>

            {/* New listing */}
            <Link
                href="/dashboard/my-listings/create"
                className="fixed bottom-[calc(6.75rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-[#1491FF] pl-4 pr-5 text-sm font-semibold text-white shadow-[0_14px_32px_-10px_rgba(20,145,255,0.8)] transition active:scale-95"
            >
                <Plus size={18} strokeWidth={2.4} />
                New listing
            </Link>

            {/* Toasts */}
            <AnimatePresence>
                {error ? (
                    <Toast
                        key="error"
                        type="error"
                        message={error}
                        onDismiss={() => setError(null)}
                    />
                ) : notice ? (
                    <Toast
                        key="notice"
                        type="success"
                        message={notice}
                        onDismiss={() => setNotice(null)}
                    />
                ) : null}
            </AnimatePresence>

            {/* More options */}
            <BottomSheet
                open={moreOpen}
                onClose={() => setMoreOpen(false)}
                labelledBy="more-title"
            >
                <h2 id="more-title" className="sr-only">
                    More options
                </h2>

                <div className="divide-y divide-slate-200/60 overflow-hidden rounded-2xl bg-white/60">
                    <SheetAction
                        icon={History}
                        label="Boost history"
                        href="/dashboard/boost-history"
                        onClick={() => setMoreOpen(false)}
                    />

                    <SheetAction
                        icon={Trash2}
                        label="Recently deleted"
                        href="/dashboard/my-listings/recently-deleted"
                        onClick={() => setMoreOpen(false)}
                        trailing={
                            <span className="text-sm font-semibold text-slate-400 tabular-nums">
                                {deletedCount}
                            </span>
                        }
                    />
                </div>
            </BottomSheet>

            {/* Listing actions */}
            <BottomSheet
                open={Boolean(menuListing)}
                onClose={() => setMenuListing(null)}
                labelledBy="listing-actions-title"
            >
                {menuListing && (
                    <>
                        <div className="mb-3 flex items-center gap-3 px-1">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                                {menuListing.coverImage?.thumbnailUrl ||
                                menuListing.coverImage?.url ? (
                                    <Image
                                        src={
                                            (menuListing.coverImage?.thumbnailUrl ||
                                                menuListing.coverImage?.url) as string
                                        }
                                        alt=""
                                        fill
                                        sizes="48px"
                                        className="object-cover"
                                        unoptimized
                                    />
                                ) : (
                                    <span className="flex size-full items-center justify-center text-slate-300">
                                        <ImageIcon size={18} />
                                    </span>
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2
                                    id="listing-actions-title"
                                    className="truncate text-[15px] font-semibold text-slate-900"
                                >
                                    {menuListing.listing.title}
                                </h2>

                                <p className="text-sm text-slate-500">
                                    {formatPrice(
                                        menuListing.listing.price,
                                        menuListing.listing.currency,
                                    )}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setMenuListing(null)}
                                aria-label="Close"
                                className="flex size-8 items-center justify-center rounded-full bg-slate-200/70 text-slate-500"
                            >
                                <X size={15} />
                            </button>
                        </div>

                        <div className="divide-y divide-slate-200/60 overflow-hidden rounded-2xl bg-white/60">
                            {canEdit(menuListing.listing.status) && (
                                <SheetAction
                                    icon={Pencil}
                                    label="Edit listing"
                                    href={editHref(menuListing.listing.id)}
                                    onClick={() => setMenuListing(null)}
                                />
                            )}

                            {canSubmit(menuListing.listing.status) && (
                                <SheetAction
                                    icon={CheckCircle2}
                                    label="Submit for review"
                                    disabled={Boolean(busyListingId)}
                                    onClick={() =>
                                        void runAction(menuListing, "submit")
                                    }
                                />
                            )}

                            {canMarkSold(menuListing.listing.status) && (
                                <SheetAction
                                    icon={Check}
                                    label="Mark as sold"
                                    disabled={Boolean(busyListingId)}
                                    onClick={() =>
                                        void runAction(menuListing, "sold")
                                    }
                                />
                            )}

                            {canReactivate(menuListing.listing.status) && (
                                <SheetAction
                                    icon={RotateCcw}
                                    label="Reactivate listing"
                                    disabled={Boolean(busyListingId)}
                                    onClick={() =>
                                        void runAction(menuListing, "reactivate")
                                    }
                                />
                            )}

                            {menuListing.listing.status === "APPROVED" && (
                                <>
                                    <SheetAction
                                        icon={ExternalLink}
                                        label="View live listing"
                                        href={publicHref(menuListing.listing.id)}
                                        onClick={() => setMenuListing(null)}
                                    />

                                    <SheetAction
                                        icon={Rocket}
                                        label="Boost this vehicle"
                                        tone="brand"
                                        href={boostHref(menuListing.listing.id)}
                                        onClick={() => setMenuListing(null)}
                                    />
                                </>
                            )}
                        </div>

                        {canDelete(menuListing.listing.status) && (
                            <div className="mt-3 overflow-hidden rounded-2xl bg-white/60">
                                <SheetAction
                                    icon={Trash2}
                                    label="Delete listing"
                                    tone="danger"
                                    onClick={() => {
                                        setDeleteTarget(menuListing);
                                        setMenuListing(null);
                                    }}
                                />
                            </div>
                        )}
                    </>
                )}
            </BottomSheet>

            {/* Delete confirmation */}
            <BottomSheet
                open={Boolean(deleteTarget)}
                onClose={() => {
                    if (!isDeleting) setDeleteTarget(null);
                }}
                labelledBy="delete-listing-title"
                role="alertdialog"
            >
                {deleteTarget && (
                    <div className="px-1 pb-1 text-center">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                            <Trash2 size={22} />
                        </div>

                        <h2
                            id="delete-listing-title"
                            className="mt-3 text-lg font-semibold text-slate-900"
                        >
                            Delete this listing?
                        </h2>

                        <p className="mx-auto mt-1.5 max-w-xs truncate text-sm text-slate-500">
                            {deleteTarget.listing.title}
                        </p>

                        <div className="mt-5 grid gap-2">
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => void removeListing()}
                                className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-[15px] font-semibold text-white transition active:scale-[0.98] disabled:opacity-60"
                            >
                                {isDeleting && (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                )}

                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>

                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setDeleteTarget(null)}
                                className="h-12 rounded-2xl bg-slate-200/70 text-[15px] font-semibold text-slate-700 transition active:scale-[0.98] disabled:opacity-60"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </BottomSheet>
        </main>
    );
}
