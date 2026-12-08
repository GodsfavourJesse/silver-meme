"use client";

import { useEffect, useState } from "react";

import Image from "next/image";
import Link from "next/link";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Car,
    Check,
    CheckCircle2,
    Clock3,
    ExternalLink,
    Eye,
    FilePlus2,
    History,
    LayoutGrid,
    List,
    LoaderCircle,
    MapPin,
    MoreHorizontal,
    Pencil,
    RefreshCw,
    RotateCcw,
    Rocket,
    Search,
    Trash2,
    X,
} from "lucide-react";

import type {
    ListingStatus,
    SellerListingItem,
} from "@/app/types/user/listings/listing.types";

import {
    DEFAULT_STATUS_ICON,
    STATUS_FILTERS,
    STATUS_ICONS,
    STATUS_STYLES,
    type DashboardFilter,
    type LifecycleAction,
} from "../helpers/my-listings.contants";

import {
    canDelete,
    canEdit,
    canMarkSold,
    canReactivate,
    canSubmit,
    formatDate,
    formatPrice,
    formatStatus,
    getListingLocation,
    getSummaryCards,
    getVehicleName,
} from "../helpers/my-listings.helpers";
import { useSharedMyListingsDashboard } from "../context/my-listings-dashboard-provider";
import { CategoryFilterPicker } from "./CategoryFilterPicker";

/* -------------------------------------------------------------------------- */
/* Routes                                                                     */
/* -------------------------------------------------------------------------- */

const getEditHref = (listingId: string) =>
    `/dashboard/my-listings/${encodeURIComponent(listingId)}/edit`;

const getBoostHref = (listingId: string) =>
    `/dashboard/my-listings/${encodeURIComponent(listingId)}/boost`;

const getPublicHref = (listingId: string) =>
    `/marketplace/${encodeURIComponent(listingId)}`;

/* -------------------------------------------------------------------------- */
/* Design tokens                                                              */
/* -------------------------------------------------------------------------- */

/** Highest layer on the page: dialogs and toasts always sit above everything. */
const Z_MODAL = "z-[100000]";
const Z_TOAST = "z-[100010]";

const SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

/** Large frosted panels (header, toolbar). */
const GLASS_PANEL =
    "border border-white/70 bg-white/60 backdrop-blur-2xl shadow-[0_24px_60px_-34px_rgba(15,45,80,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]";

/** Frosted surfaces for cards, rows and stat tiles. */
const GLASS_CARD =
    "border border-white/70 bg-white/65 backdrop-blur-xl shadow-[0_14px_36px_-20px_rgba(20,100,200,0.32),inset_0_1px_0_rgba(255,255,255,0.85)]";

const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

const CHIP_FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1491FF]";

const BUTTON_BASE = `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

const PRIMARY_BUTTON = `${BUTTON_BASE} bg-gradient-to-b from-[#2A9DFF] to-[#1491FF] text-white shadow-[0_10px_24px_-10px_rgba(20,145,255,0.85),inset_0_1px_0_rgba(255,255,255,0.35)] hover:from-[#1491FF] hover:to-[#0877D9] active:scale-[0.98]`;

const SECONDARY_BUTTON = `${BUTTON_BASE} border border-white/80 bg-white/70 text-zinc-700 shadow-sm backdrop-blur-md hover:bg-white hover:text-zinc-900 active:scale-[0.98]`;

const ICON_BUTTON = `inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/80 bg-white/70 px-3 text-sm font-medium text-zinc-600 shadow-sm backdrop-blur-md transition-all duration-200 hover:bg-white hover:text-[#0877D9] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

const MENU_ITEM =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-zinc-700 transition-colors hover:bg-[#EAF5FF]/70 hover:text-zinc-900 focus-visible:bg-[#EAF5FF] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Shared column template so the list header lines up with each row. */
const LIST_COLUMNS =
    "grid-cols-[minmax(0,1fr)_9rem_9.5rem_8rem_8.5rem]";

const menuVariants = {
    hidden: { opacity: 0, y: -6, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.16, ease: "easeOut" as const },
    },
    exit: {
        opacity: 0,
        y: -4,
        scale: 0.98,
        transition: { duration: 0.1 },
    },
};

type ViewMode = "grid" | "list";

/* -------------------------------------------------------------------------- */
/* Ambient backdrop                                                           */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Small pieces                                                               */
/* -------------------------------------------------------------------------- */

function StatusChip({ status }: { status: ListingStatus }) {
    const Icon = STATUS_ICONS[status] ?? DEFAULT_STATUS_ICON;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${STATUS_STYLES[status]}`}
        >
            <Icon size={12} strokeWidth={2.3} />
            {formatStatus(status)}
        </span>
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
        <div
            className={`pointer-events-none fixed inset-x-0 top-6 flex justify-center px-4 ${Z_TOAST}`}
        >
            <motion.div
                initial={{ opacity: 0, y: -18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={SPRING}
                role={isError ? "alert" : "status"}
                className={`pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-2xl backdrop-blur-2xl ${
                    isError
                        ? "border-rose-200/80 bg-rose-50/85 text-rose-800 shadow-rose-900/10"
                        : "border-emerald-200/80 bg-emerald-50/85 text-emerald-800 shadow-emerald-900/10"
                }`}
            >
                <span
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                        isError ? "bg-rose-100" : "bg-emerald-100"
                    }`}
                >
                    {isError ? (
                        <AlertCircle size={16} />
                    ) : (
                        <CheckCircle2 size={16} />
                    )}
                </span>

                <p className="flex-1 py-1 font-medium leading-5">{message}</p>

                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss message"
                    className="shrink-0 rounded-lg p-1.5 opacity-60 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                    <X size={15} />
                </button>
            </motion.div>
        </div>
    );
}

function FilterChip({
    selected,
    onClick,
    label,
    count,
    layoutId,
    variant,
}: {
    selected: boolean;
    onClick: () => void;
    label: string;
    count: number;
    layoutId: string;
    variant: "solid" | "soft";
}) {
    const reduced = useReducedMotion();
    const solid = variant === "solid";

    return (
        <button
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={onClick}
            className={`relative inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${CHIP_FOCUS} ${
                selected
                    ? solid
                        ? "text-white"
                        : "text-[#0877D9]"
                    : "text-zinc-600 hover:text-zinc-900"
            }`}
        >
            {selected && (
                <motion.span
                    layoutId={layoutId}
                    transition={reduced ? { duration: 0 } : SPRING}
                    className={`absolute inset-0 rounded-full ${
                        solid
                            ? "bg-gradient-to-b from-[#2A9DFF] to-[#1491FF] shadow-[0_8px_20px_-8px_rgba(20,145,255,0.85)]"
                            : "bg-white shadow-[0_6px_16px_-8px_rgba(20,100,200,0.4)] ring-1 ring-[#1491FF]/25"
                    }`}
                />
            )}

            <span className="relative">{label}</span>

            <span
                className={`relative rounded-full px-1.5 text-xs tabular-nums transition-colors ${
                    selected
                        ? solid
                            ? "bg-white/25 text-white"
                            : "bg-[#EAF5FF] text-[#0877D9]"
                        : "bg-white/70 text-zinc-500"
                }`}
            >
                {count}
            </span>
        </button>
    );
}

function StatsStrip({
    cards,
}: {
    cards: ReturnType<typeof getSummaryCards>;
}) {
    const reduced = useReducedMotion();
    const icons = [Car, Clock3, CheckCircle2, Eye];

    return (
        <section
            aria-label="Listing summary"
            className="grid grid-cols-4 gap-4"
        >
            {cards.map((card, index) => {
                const Icon = icons[index] ?? Car;

                return (
                    <motion.div
                        key={card.label}
                        initial={reduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.35,
                            delay: reduced ? 0 : 0.05 + index * 0.06,
                            ease: "easeOut",
                        }}
                        className={`flex min-w-0 items-center gap-4 rounded-3xl p-5 ${GLASS_CARD}`}
                    >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EAF5FF] to-white text-[#1491FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_14px_-8px_rgba(20,145,255,0.5)] ring-1 ring-[#1491FF]/10">
                            <Icon size={21} strokeWidth={1.9} />
                        </span>

                        <div className="min-w-0">
                            <p className="text-3xl font-semibold leading-none tracking-tight text-zinc-900 tabular-nums">
                                {card.value}
                            </p>

                            <p className="mt-2 truncate text-[13px] font-medium text-zinc-500">
                                {card.label}
                            </p>
                        </div>
                    </motion.div>
                );
            })}
        </section>
    );
}

function ListingSkeleton({ view }: { view: ViewMode }) {
    if (view === "list") {
        return (
            <div
                className="space-y-3"
                aria-busy="true"
                aria-label="Loading your listings"
            >
                {Array.from({ length: 5 }).map((_, index) => (
                    <div
                        key={index}
                        className={`flex items-center gap-4 rounded-3xl p-3.5 ${GLASS_CARD}`}
                    >
                        <div className="h-[4.5rem] w-28 shrink-0 animate-pulse rounded-2xl bg-zinc-200/60" />

                        <div className="flex-1 space-y-2.5">
                            <div className="h-4 w-1/3 animate-pulse rounded-full bg-zinc-200/60" />
                            <div className="h-3 w-1/4 animate-pulse rounded-full bg-zinc-200/60" />
                        </div>

                        <div className="h-5 w-24 animate-pulse rounded-full bg-zinc-200/60" />
                        <div className="h-7 w-28 animate-pulse rounded-full bg-zinc-200/60" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div
            className="grid grid-cols-3 gap-5 2xl:grid-cols-4"
            aria-busy="true"
            aria-label="Loading your listings"
        >
            {Array.from({ length: 6 }).map((_, index) => (
                <div
                    key={index}
                    className={`rounded-3xl p-2 ${GLASS_CARD}`}
                >
                    <div className="aspect-[4/3] animate-pulse rounded-2xl bg-zinc-200/60" />

                    <div className="space-y-3 p-4">
                        <div className="h-4 w-3/4 animate-pulse rounded-full bg-zinc-200/60" />
                        <div className="h-6 w-1/3 animate-pulse rounded-full bg-zinc-200/60" />
                        <div className="h-10 animate-pulse rounded-xl bg-zinc-200/60" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function BusyOverlay({ busy }: { busy: boolean }) {
    return (
        <AnimatePresence>
            {busy && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-40 flex items-center justify-center rounded-3xl bg-white/70 backdrop-blur-sm"
                    role="status"
                    aria-label="Updating listing"
                >
                    <LoaderCircle
                        size={24}
                        className="animate-spin text-[#1491FF]"
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* -------------------------------------------------------------------------- */
/* Listing menu                                                               */
/* -------------------------------------------------------------------------- */

type ListingActionProps = {
    item: SellerListingItem;
    index: number;
    busy: boolean;
    menuOpen: boolean;
    onToggleMenu: () => void;
    onCloseMenu: () => void;
    onAction: (item: SellerListingItem, action: LifecycleAction) => void;
    onDelete: (item: SellerListingItem) => void;
};

function ListingMenu({
    item,
    busy,
    menuOpen,
    onToggleMenu,
    onCloseMenu,
    onAction,
    onDelete,
}: ListingActionProps) {
    const { listing } = item;
    const status = listing.status;
    const approved = status === "APPROVED";

    const hasLifecycle =
        canEdit(status) ||
        canSubmit(status) ||
        canMarkSold(status) ||
        canReactivate(status);

    const hasDelete = canDelete(status);

    return (
        <div data-listing-menu className="relative">
            <button
                type="button"
                aria-label={`Actions for ${listing.title}`}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={onToggleMenu}
                className={`flex size-9 items-center justify-center rounded-xl border bg-white/80 text-zinc-600 shadow-sm backdrop-blur-md transition hover:bg-white hover:text-[#0877D9] ${FOCUS} ${
                    menuOpen
                        ? "border-[#1491FF]/30 text-[#0877D9]"
                        : "border-white/80"
                }`}
            >
                <MoreHorizontal size={18} />
            </button>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        role="menu"
                        variants={menuVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="absolute right-0 top-11 z-30 w-60 origin-top-right rounded-2xl border border-white/80 bg-white/95 p-1.5 shadow-[0_24px_60px_-16px_rgba(15,45,80,0.35)] backdrop-blur-2xl"
                    >
                        {canEdit(status) && (
                            <Link
                                href={getEditHref(listing.id)}
                                role="menuitem"
                                onClick={onCloseMenu}
                                className={MENU_ITEM}
                            >
                                <Pencil size={15} className="text-zinc-400" />
                                Edit listing
                            </Link>
                        )}

                        {canSubmit(status) && (
                            <button
                                type="button"
                                role="menuitem"
                                disabled={busy}
                                onClick={() => onAction(item, "submit")}
                                className={MENU_ITEM}
                            >
                                <CheckCircle2
                                    size={15}
                                    className="text-zinc-400"
                                />
                                Submit for review
                            </button>
                        )}

                        {canMarkSold(status) && (
                            <button
                                type="button"
                                role="menuitem"
                                disabled={busy}
                                onClick={() => onAction(item, "sold")}
                                className={MENU_ITEM}
                            >
                                <Check size={15} className="text-zinc-400" />
                                Mark as sold
                            </button>
                        )}

                        {canReactivate(status) && (
                            <button
                                type="button"
                                role="menuitem"
                                disabled={busy}
                                onClick={() => onAction(item, "reactivate")}
                                className={MENU_ITEM}
                            >
                                <RotateCcw
                                    size={15}
                                    className="text-zinc-400"
                                />
                                Reactivate listing
                            </button>
                        )}

                        {approved && (
                            <>
                                {hasLifecycle && (
                                    <div className="my-1.5 border-t border-zinc-200/60" />
                                )}

                                <Link
                                    href={getPublicHref(listing.id)}
                                    role="menuitem"
                                    onClick={onCloseMenu}
                                    className={MENU_ITEM}
                                >
                                    <ExternalLink
                                        size={15}
                                        className="text-zinc-400"
                                    />
                                    View live listing
                                </Link>

                                <Link
                                    href={getBoostHref(listing.id)}
                                    role="menuitem"
                                    onClick={onCloseMenu}
                                    className={`${MENU_ITEM} font-medium text-[#0877D9]`}
                                >
                                    <Rocket size={15} />
                                    Boost this vehicle
                                </Link>
                            </>
                        )}

                        {hasDelete && (
                            <>
                                {(hasLifecycle || approved) && (
                                    <div className="my-1.5 border-t border-zinc-200/60" />
                                )}

                                <button
                                    type="button"
                                    role="menuitem"
                                    disabled={busy}
                                    onClick={() => onDelete(item)}
                                    className={`${MENU_ITEM} text-rose-600 hover:bg-rose-50 hover:text-rose-700`}
                                >
                                    <Trash2 size={15} />
                                    Delete listing
                                </button>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Grid card                                                                  */
/* -------------------------------------------------------------------------- */

function ListingCard(props: ListingActionProps) {
    const reduced = useReducedMotion();
    const { item, index, busy, menuOpen } = props;
    const { listing } = item;

    const vehicleName = getVehicleName(item);
    const location = getListingLocation(item);
    const coverImage = item.coverImage?.thumbnailUrl || item.coverImage?.url;

    const editHref = getEditHref(listing.id);
    const approved = listing.status === "APPROVED";

    return (
        <motion.article
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reduced || menuOpen ? undefined : { y: -3 }}
            transition={{
                duration: 0.35,
                delay: reduced ? 0 : Math.min(index, 11) * 0.04,
                ease: "easeOut",
            }}
            className={`group relative flex min-w-0 flex-col rounded-3xl p-2 transition-[border-color,box-shadow] duration-300 ${GLASS_CARD} ${
                menuOpen
                    ? "z-30 !border-[#1491FF]/30"
                    : "z-0 hover:border-[#1491FF]/25 hover:shadow-[0_22px_44px_-20px_rgba(20,100,200,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]"
            }`}
        >
            {/* Photo */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100">
                <Link
                    href={editHref}
                    aria-label={`Open ${listing.title}`}
                    className="absolute inset-0"
                >
                    {coverImage ? (
                        <Image
                            src={coverImage}
                            alt={listing.title}
                            fill
                            sizes="(max-width: 1536px) 33vw, 25vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            unoptimized
                        />
                    ) : (
                        <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100 text-zinc-300">
                            <Car size={44} strokeWidth={1.4} />
                        </span>
                    )}
                </Link>

                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/30 to-transparent" />

                <div className="absolute left-3 top-3">
                    <StatusChip status={listing.status} />
                </div>
            </div>

            <div className="absolute right-5 top-5 z-20">
                <ListingMenu {...props} />
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col px-3.5 pb-3 pt-4">
                <h3
                    className="truncate text-[15px] font-semibold text-zinc-900"
                    title={listing.title}
                >
                    {listing.title}
                </h3>

                {vehicleName && vehicleName !== listing.title && (
                    <p className="mt-0.5 truncate text-sm text-zinc-500">
                        {vehicleName}
                    </p>
                )}

                <p className="mt-3 text-2xl font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
                    {formatPrice(listing.price, listing.currency)}
                </p>

                <p className="mt-3 flex min-w-0 items-center gap-1.5 text-[13px] text-zinc-500">
                    <MapPin size={14} className="shrink-0 text-[#1491FF]" />
                    <span className="truncate">
                        {location || "Location not provided"}
                    </span>
                </p>

                {listing.rejectionReason && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50/80 p-2.5 text-xs leading-5 text-rose-700">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span className="line-clamp-2">
                            {listing.rejectionReason}
                        </span>
                    </p>
                )}

                <div className="mt-auto flex items-center gap-2 pt-4">
                    {canEdit(listing.status) ? (
                        <Link
                            href={editHref}
                            className={`${PRIMARY_BUTTON} min-h-10 flex-1`}
                        >
                            <Pencil size={14} />
                            Manage
                        </Link>
                    ) : (
                        <Link
                            href={editHref}
                            className={`${SECONDARY_BUTTON} min-h-10 flex-1`}
                        >
                            <Eye size={15} />
                            View
                        </Link>
                    )}

                    {approved && (
                        <Link
                            href={getBoostHref(listing.id)}
                            className={`${BUTTON_BASE} min-h-10 border border-[#1491FF]/20 bg-[#EAF5FF]/80 text-[#0877D9] hover:border-[#1491FF]/40 hover:bg-[#DCEEFF]`}
                        >
                            <Rocket size={15} />
                            Boost
                        </Link>
                    )}
                </div>
            </div>

            <BusyOverlay busy={busy} />
        </motion.article>
    );
}

/* -------------------------------------------------------------------------- */
/* List row                                                                   */
/* -------------------------------------------------------------------------- */

function ListingHeaderRow() {
    return (
        <div
            aria-hidden="true"
            className={`grid gap-4 px-[15px] pb-1 text-xs font-medium text-zinc-400 ${LIST_COLUMNS}`}
        >
            <span>Vehicle</span>
            <span>Price</span>
            <span>Status</span>
            <span>Updated</span>
            <span />
        </div>
    );
}

function ListingRow(props: ListingActionProps) {
    const reduced = useReducedMotion();
    const { item, index, busy, menuOpen } = props;
    const { listing } = item;

    const vehicleName = getVehicleName(item);
    const location = getListingLocation(item);
    const coverImage = item.coverImage?.thumbnailUrl || item.coverImage?.url;

    const editHref = getEditHref(listing.id);
    const approved = listing.status === "APPROVED";
    const price = formatPrice(listing.price, listing.currency);

    return (
        <motion.article
            initial={reduced ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
                duration: 0.3,
                delay: reduced ? 0 : Math.min(index, 11) * 0.035,
                ease: "easeOut",
            }}
            className={`relative grid items-center gap-4 rounded-3xl p-3.5 transition-[border-color,box-shadow] duration-300 ${LIST_COLUMNS} ${GLASS_CARD} ${
                menuOpen
                    ? "z-30 !border-[#1491FF]/30"
                    : "z-0 hover:border-[#1491FF]/25 hover:shadow-[0_18px_38px_-20px_rgba(20,100,200,0.4),inset_0_1px_0_rgba(255,255,255,0.9)]"
            }`}
        >
            {/* Vehicle */}
            <div className="flex min-w-0 items-center gap-4">
                <Link
                    href={editHref}
                    aria-label={`Open ${listing.title}`}
                    className="relative h-[4.5rem] w-28 shrink-0 overflow-hidden rounded-2xl bg-zinc-100"
                >
                    {coverImage ? (
                        <Image
                            src={coverImage}
                            alt=""
                            fill
                            sizes="112px"
                            className="object-cover"
                            unoptimized
                        />
                    ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-zinc-300">
                            <Car size={26} strokeWidth={1.5} />
                        </span>
                    )}
                </Link>

                <div className="min-w-0 flex-1">
                    <Link
                        href={editHref}
                        title={listing.title}
                        className={`block truncate rounded text-sm font-semibold text-zinc-900 transition-colors hover:text-[#0877D9] ${FOCUS}`}
                    >
                        {listing.title}
                    </Link>

                    <p className="mt-0.5 truncate text-[13px] text-zinc-500">
                        {vehicleName && vehicleName !== listing.title
                            ? vehicleName
                            : location || "Location not provided"}
                    </p>

                    {vehicleName &&
                        vehicleName !== listing.title &&
                        location && (
                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-400">
                                <MapPin size={12} className="shrink-0" />
                                <span className="truncate">{location}</span>
                            </p>
                        )}

                    {listing.rejectionReason && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-700">
                            <AlertCircle size={13} className="shrink-0" />
                            <span className="line-clamp-1">
                                {listing.rejectionReason}
                            </span>
                        </p>
                    )}
                </div>
            </div>

            <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                {price}
            </p>

            <div>
                <StatusChip status={listing.status} />
            </div>

            <p className="text-[13px] text-zinc-500">
                {formatDate(listing.updatedAt)}
            </p>

            <div className="flex items-center justify-end gap-2">
                {approved && (
                    <Link
                        href={getBoostHref(listing.id)}
                        className={`${BUTTON_BASE} min-h-9 border border-[#1491FF]/20 bg-[#EAF5FF]/80 px-3 py-1.5 text-[#0877D9] hover:border-[#1491FF]/40 hover:bg-[#DCEEFF]`}
                    >
                        <Rocket size={14} />
                        Boost
                    </Link>
                )}

                <ListingMenu {...props} />
            </div>

            <BusyOverlay busy={busy} />
        </motion.article>
    );
}

/* -------------------------------------------------------------------------- */
/* Delete dialog                                                              */
/* -------------------------------------------------------------------------- */

function DeleteDialog({
    target,
    isDeleting,
    onCancel,
    onConfirm,
}: {
    target: SellerListingItem | null;
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    const reduced = useReducedMotion();

    useEffect(() => {
        if (!target) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !isDeleting) onCancel();
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [target, isDeleting, onCancel]);

    const thumbnail = target?.coverImage?.thumbnailUrl || target?.coverImage?.url;

    return (
        <AnimatePresence>
            {target && (
                <motion.div
                    key="delete-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`fixed inset-0 flex items-center justify-center bg-slate-950/40 p-6 backdrop-blur-md ${Z_MODAL}`}
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isDeleting) {
                            onCancel();
                        }
                    }}
                >
                    <motion.section
                        initial={
                            reduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 18, scale: 0.96 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                            reduced
                                ? { opacity: 0 }
                                : { opacity: 0, y: 10, scale: 0.97 }
                        }
                        transition={reduced ? { duration: 0 } : SPRING}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-listing-title"
                        aria-describedby="delete-listing-description"
                        className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/80 bg-white/80 p-7 shadow-[0_40px_100px_-24px_rgba(15,23,42,0.5),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-3xl"
                    >
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 left-1/2 size-48 -translate-x-1/2 rounded-full bg-rose-300/30 blur-3xl"
                        />

                        <div className="relative flex flex-col items-center text-center">
                            <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-b from-rose-50 to-rose-100 text-rose-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-10px_rgba(225,29,72,0.45)] ring-1 ring-rose-200/70">
                                <Trash2 size={24} />
                            </span>

                            <h2
                                id="delete-listing-title"
                                className="mt-5 text-xl font-semibold tracking-tight text-zinc-900"
                            >
                                Delete this listing?
                            </h2>

                            <p
                                id="delete-listing-description"
                                className="mt-2 max-w-xs text-sm leading-6 text-zinc-600"
                            >
                                It will be taken off the marketplace. You may be
                                able to restore it later from Recently deleted.
                            </p>
                        </div>

                        <div className="relative mt-5 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/70 p-2.5 shadow-sm">
                            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                                {thumbnail ? (
                                    <Image
                                        src={thumbnail}
                                        alt=""
                                        fill
                                        sizes="56px"
                                        className="object-cover"
                                        unoptimized
                                    />
                                ) : (
                                    <span className="absolute inset-0 flex items-center justify-center text-zinc-300">
                                        <Car size={20} strokeWidth={1.5} />
                                    </span>
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-zinc-900">
                                    {target.listing.title}
                                </p>
                                <p className="mt-0.5 text-[13px] text-zinc-500 tabular-nums">
                                    {formatPrice(
                                        target.listing.price,
                                        target.listing.currency,
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="relative mt-6 grid grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={onCancel}
                                disabled={isDeleting}
                                autoFocus
                                className={`${SECONDARY_BUTTON} min-h-11`}
                            >
                                Keep listing
                            </button>

                            <button
                                type="button"
                                onClick={onConfirm}
                                disabled={isDeleting}
                                className={`${BUTTON_BASE} min-h-11 bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_10px_24px_-10px_rgba(225,29,72,0.8),inset_0_1px_0_rgba(255,255,255,0.3)] hover:from-rose-600 hover:to-rose-700 active:scale-[0.98]`}
                            >
                                {isDeleting ? (
                                    <LoaderCircle
                                        size={15}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Trash2 size={15} />
                                )}

                                {isDeleting ? "Deleting..." : "Delete listing"}
                            </button>
                        </div>
                    </motion.section>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function MyListingsDashboard() {
    const shouldReduceMotion = useReducedMotion();

    // This state belongs to the desktop presentation, not the shared logic.
    const [view, setView] = useState<ViewMode>("grid");

    // Shared dashboard functionality.
    const dashboard = useSharedMyListingsDashboard();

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

        menuListingId,
        setMenuListingId,

        deleteTarget,
        isDeleting,

        loadListings,
        changeFilter,
        changeCategory,

        handleLifecycleAction,
        handleDelete,

        openDelete,
        cancelDelete,

        toggleMenu,

        filteredItems,
        summaryCards,
        emptyState,
        deletedCount,
        getStatusCount,
    } = dashboard;

    /* ---------------------------------------------------------------------- */
    /* Close menu on outside click / Escape                                   */
    /* ---------------------------------------------------------------------- */

    useEffect(() => {
        if (!menuListingId) return;

        const handlePointerDown = (event: MouseEvent) => {
            const target = event.target as Element | null;

            if (!target?.closest("[data-listing-menu]")) {
                setMenuListingId(null);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuListingId(null);
            }
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [menuListingId, setMenuListingId]);

    /* ---------------------------------------------------------------------- */
    /* Shared dashboard actions                                               */
    /* ---------------------------------------------------------------------- */

    const handleFilterChange = (filter: DashboardFilter) => {
        changeFilter(filter);
    };

    const handleOpenDelete = (item: SellerListingItem) => {
        openDelete(item);
    };

    const handleCancelDelete = () => {
        cancelDelete();
    };

    /* ---------------------------------------------------------------------- */
    /* Listing presentation                                                   */
    /* ---------------------------------------------------------------------- */

    const renderItem = (item: SellerListingItem, index: number) => {
        const shared: ListingActionProps = {
            item,
            index,

            busy: busyListingId === item.listing.id,

            menuOpen: menuListingId === item.listing.id,

            onToggleMenu: () => toggleMenu(item.listing.id),

            onCloseMenu: () => setMenuListingId(null),

            onAction: (target, action) =>
                void handleLifecycleAction(target, action),

            onDelete: handleOpenDelete,
        };

        return view === "grid" ? (
            <ListingCard key={item.listing.id} {...shared} />
        ) : (
            <ListingRow key={item.listing.id} {...shared} />
        );
    };

    /* ---------------------------------------------------------------------- */
    /* Render                                                                 */
    /* ---------------------------------------------------------------------- */

    return (
        <main className="relative isolate hidden min-h-screen overflow-x-hidden bg-white px-10 py-8 text-zinc-900 lg:block">
            <div className="mx-auto max-w-[1440px] space-y-6">
                {/* Header */}
                <motion.header
                    initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className={`flex items-center justify-between gap-6 rounded-[28px] p-6 ${GLASS_PANEL}`}
                >
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
                            My listings
                        </h1>

                        <p className="mt-1 text-sm text-zinc-500">
                            Manage, boost and track every product you have listed.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/dashboard/boost-history"
                            title="Boost history"
                            className={ICON_BUTTON}
                        >
                            <History size={17} />
                            Boost history
                        </Link>

                        <Link
                            href="/dashboard/my-listings/recently-deleted"
                            aria-label={`Recently deleted, ${deletedCount}`}
                            title="Recently deleted"
                            className={ICON_BUTTON}
                        >
                            <Trash2 size={17} />
                            Recently deleted
                            {deletedCount > 0 && (
                                <span className="rounded-full bg-zinc-900/[0.07] px-1.5 text-xs font-semibold leading-5 text-zinc-600 tabular-nums">
                                    {deletedCount}
                                </span>
                            )}
                        </Link>

                        <button
                            type="button"
                            onClick={() => void loadListings({ silent: true })}
                            disabled={isLoading || isRefreshing}
                            aria-label="Refresh listings"
                            title="Refresh"
                            className={ICON_BUTTON}
                        >
                            {isRefreshing ? (
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                            ) : (
                                <RefreshCw size={17} />
                            )}
                        </button>

                        <Link
                            href="/dashboard/my-listings/create"
                            className={`${PRIMARY_BUTTON} min-h-10`}
                        >
                            <FilePlus2 size={16} />
                            Create a listing
                        </Link>
                    </div>
                </motion.header>

                <StatsStrip cards={summaryCards} />

                {/* Toolbar */}
                <section
                    aria-label="Filters"
                    className={`sticky top-4 z-40 space-y-3 rounded-[28px] p-4 ${GLASS_PANEL}`}
                >
                    <CategoryFilterPicker
                        categories={data.categorySummaries}
                        selected={activeCategory}
                        total={data.summary.total}
                        onChange={changeCategory}
                    />

                    <div className="flex items-center justify-between gap-4">
                        <div
                            role="tablist"
                            aria-label="Filter listings by status"
                            className="flex gap-1 overflow-x-auto rounded-full border border-white/70 bg-white/40 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {STATUS_FILTERS.map((filter) => (
                                <FilterChip
                                    key={filter.value}
                                    variant="solid"
                                    layoutId="status-pill"
                                    selected={activeFilter === filter.value}
                                    onClick={() =>
                                        handleFilterChange(filter.value)
                                    }
                                    label={filter.label}
                                    count={getStatusCount(filter.value)}
                                />
                            ))}
                        </div>

                        <div className="flex items-center gap-2.5">
                            <div className="relative w-80">
                                <Search
                                    size={16}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                                />

                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) =>
                                        setSearchQuery(event.target.value)
                                    }
                                    placeholder="Search listings"
                                    aria-label="Search your listings"
                                    className="h-11 w-full rounded-xl border border-white/80 bg-white/70 pl-10 pr-9 text-sm text-zinc-900 shadow-sm outline-none backdrop-blur-md transition placeholder:text-zinc-400 hover:bg-white/90 focus:border-[#1491FF] focus:bg-white focus:ring-4 focus:ring-[#1491FF]/10"
                                />

                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            <div
                                role="group"
                                aria-label="Layout"
                                className="flex shrink-0 gap-0.5 rounded-xl border border-white/70 bg-white/40 p-1"
                            >
                                {(
                                    [
                                        {
                                            value: "grid",
                                            label: "Grid view",
                                            icon: LayoutGrid,
                                        },
                                        {
                                            value: "list",
                                            label: "List view",
                                            icon: List,
                                        },
                                    ] as const
                                ).map(({ value, label, icon: Icon }) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setView(value)}
                                        aria-pressed={view === value}
                                        aria-label={label}
                                        title={label}
                                        className={`relative flex size-9 items-center justify-center rounded-lg transition-colors ${CHIP_FOCUS} ${
                                            view === value
                                                ? "text-[#0877D9]"
                                                : "text-zinc-500 hover:text-zinc-900"
                                        }`}
                                    >
                                        {view === value && (
                                            <motion.span
                                                layoutId="view-pill"
                                                transition={
                                                    shouldReduceMotion
                                                        ? { duration: 0 }
                                                        : SPRING
                                                }
                                                className="absolute inset-0 rounded-lg bg-white shadow-[0_4px_12px_-6px_rgba(20,100,200,0.4)] ring-1 ring-[#1491FF]/20"
                                            />
                                        )}
                                        <Icon size={16} className="relative" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Listings */}
                <section aria-label="Listings" className="space-y-5 pb-6">
                    {isLoading ? (
                        <ListingSkeleton view={view} />
                    ) : filteredItems.length === 0 ? (
                        <motion.div
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, scale: 0.98 }
                            }
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="rounded-[28px] border border-dashed border-[#1491FF]/25 bg-white/55 px-6 py-20 text-center backdrop-blur-xl"
                        >
                            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EAF5FF] to-white text-[#1491FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_-10px_rgba(20,145,255,0.5)] ring-1 ring-[#1491FF]/10">
                                {searchQuery ? (
                                    <Search size={23} />
                                ) : (
                                    <Car size={24} />
                                )}
                            </div>

                            <h3 className="mt-5 text-base font-semibold text-zinc-900">
                                {emptyState.title}
                            </h3>

                            <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-zinc-500">
                                {emptyState.description}
                            </p>

                            <div className="mt-6">
                                {searchQuery ? (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className={SECONDARY_BUTTON}
                                    >
                                        <X size={15} />
                                        Clear search
                                    </button>
                                ) : activeFilter === "ALL" ? (
                                    <Link
                                        href="/dashboard/my-listings/create"
                                        className={PRIMARY_BUTTON}
                                    >
                                        <FilePlus2 size={16} />
                                        Create your first listing
                                    </Link>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleFilterChange("ALL")}
                                        className={SECONDARY_BUTTON}
                                    >
                                        View all listings
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            <div
                                key={`listings-${view}-${activeCategory}-${activeFilter}-${page}`}
                                className={
                                    view === "grid"
                                        ? "grid grid-cols-3 gap-5 2xl:grid-cols-4"
                                        : "space-y-3"
                                }
                            >
                                {view === "list" && <ListingHeaderRow />}

                                {filteredItems.map(renderItem)}
                            </div>

                            {data.pagination.totalPages > 1 && (
                                <nav
                                    aria-label="Listing pagination"
                                    className={`flex items-center justify-between gap-3 rounded-2xl px-5 py-3 ${GLASS_CARD}`}
                                >
                                    <p className="text-sm text-zinc-500">
                                        Page{" "}
                                        <span className="font-semibold text-zinc-900">
                                            {data.pagination.page}
                                        </span>{" "}
                                        of {data.pagination.totalPages}
                                    </p>

                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPage((current) =>
                                                    Math.max(1, current - 1),
                                                )
                                            }
                                            disabled={
                                                !data.pagination
                                                    .hasPreviousPage ||
                                                isLoading
                                            }
                                            className={SECONDARY_BUTTON}
                                        >
                                            <ArrowLeft size={14} />
                                            Previous
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPage((current) => current + 1)
                                            }
                                            disabled={
                                                !data.pagination.hasNextPage ||
                                                isLoading
                                            }
                                            className={SECONDARY_BUTTON}
                                        >
                                            Next
                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </nav>
                            )}
                        </>
                    )}
                </section>
            </div>

            {/* Feedback */}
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

            <DeleteDialog
                target={deleteTarget}
                isDeleting={isDeleting}
                onCancel={handleCancelDelete}
                onConfirm={() => void handleDelete()}
            />
        </main>
    );
}
