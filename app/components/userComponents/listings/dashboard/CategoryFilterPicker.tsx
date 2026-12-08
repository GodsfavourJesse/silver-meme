"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Layers, X } from "lucide-react";
import type { ListingCategorySummary } from "@/app/types/user/listings/listing.types";

export function CategoryFilterPicker({
    categories,
    selected,
    total,
    onChange,
}: {
    categories: ListingCategorySummary[];
    selected: string;
    total: number;
    onChange: (category: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const reduceMotion = useReducedMotion();
    const current = categories.find((category) => category.slug === selected);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    const choose = (slug: string) => {
        onChange(slug);
        setOpen(false);
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={open}
                className="inline-flex h-10 min-w-44 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF]"
            >
                <span className="inline-flex min-w-0 items-center gap-2">
                    <Layers size={16} className="shrink-0 text-[#0877D9]" aria-hidden="true" />
                    <span className="truncate">{current?.name ?? "All categories"}</span>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] tabular-nums text-slate-500">{current?.total ?? total}</span>
                </span>
                <ChevronDown size={15} className={`shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
                    >
                        <motion.section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="listing-category-picker-title"
                            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 14, scale: 0.98 }}
                            transition={{ duration: reduceMotion ? 0 : 0.18 }}
                            className="max-h-[82dvh] w-full overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
                        >
                            <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                                <div>
                                    <h2 id="listing-category-picker-title" className="text-base font-bold text-slate-900">Choose a category</h2>
                                    <p className="mt-0.5 text-xs text-slate-500">Filter your listings by category.</p>
                                </div>
                                <button type="button" onClick={() => setOpen(false)} aria-label="Close category picker" className="grid size-9 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF]">
                                    <X size={18} />
                                </button>
                            </header>
                            <div className="max-h-[calc(82dvh-78px)] space-y-1 overflow-y-auto p-3 sm:p-4">
                                <CategoryOption label="All categories" count={total} selected={selected === "ALL"} onClick={() => choose("ALL")} />
                                {categories.map((category) => (
                                    <CategoryOption key={category.slug} label={category.name} count={category.total} selected={selected === category.slug} onClick={() => choose(category.slug)} />
                                ))}
                            </div>
                        </motion.section>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

function CategoryOption({ label, count, selected, onClick }: { label: string; count: number; selected: boolean; onClick: () => void }) {
    return (
        <button type="button" onClick={onClick} aria-pressed={selected} className={`flex min-h-12 w-full items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1491FF] ${selected ? "bg-blue-50 text-[#075FA8]" : "text-slate-700 hover:bg-slate-50"}`}>
            <span className="truncate text-sm font-medium">{label}</span>
            <span className="flex shrink-0 items-center gap-2">
                <span className={`text-xs tabular-nums ${selected ? "text-[#0877D9]" : "text-slate-400"}`}>{count}</span>
                {selected && <Check size={16} className="text-[#0877D9]" aria-hidden="true" />}
            </span>
        </button>
    );
}
