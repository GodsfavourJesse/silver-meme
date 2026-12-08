"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, LoaderCircle, MapPin, PackageCheck, Sparkles } from "lucide-react";
import { createSellerListing } from "@/app/services/user/listings/listing.service";
import type { CreateListingPayload } from "@/app/types/user/listings/listing-form.types";
import type { MarketplaceCategory } from "@/app/services/user/marketplace/marketplace-categories.service";
import { ListingLocationFields } from "./ListingLocationFields";

const input = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition focus:border-[#1491FF] focus:ring-4 focus:ring-blue-100 disabled:bg-slate-50";

const titlePlaceholders: Record<string, string> = {
    property: "e.g. Two-bedroom apartment in Lekki Phase 1",
    "phones-tablets": "e.g. Apple iPhone 14 Pro · 256 GB",
    electronics: "e.g. Samsung 55-inch 4K Smart TV",
    "home-furniture-appliances": "e.g. Contemporary 5-seater living room set",
    fashion: "e.g. Classic leather office shoes · size 43",
    "beauty-personal-care": "e.g. Original fragrance gift set · 100 ml",
    services: "e.g. Professional home cleaning in Ikeja",
    "repair-construction": "e.g. Plumbing and bathroom installation service",
    "commercial-equipment-tools": "e.g. Industrial 3-phase air compressor",
    "leisure-activities": "e.g. Four-person camping tent",
    "babies-kids": "e.g. Convertible baby stroller in excellent condition",
    food: "e.g. Freshly milled premium rice · 50 kg bag",
    "agriculture-farming": "e.g. Healthy broiler chicks · day-old",
    "animals-pets": "e.g. Vaccinated German Shepherd puppy",
    jobs: "e.g. Experienced customer support representative",
};

const conditions = [
    { value: "NEW", label: "Brand new" },
    { value: "USED_LIKE_NEW", label: "Used · like new" },
    { value: "USED_GOOD", label: "Used · good" },
    { value: "USED_FAIR", label: "Used · fair" },
] as const;

export default function ProductListingForm({ category }: { category: MarketplaceCategory }) {
    const router = useRouter();
    const reduceMotion = useReducedMotion();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [country, setCountry] = useState("Nigeria");
    const [state, setState] = useState("");
    const [city, setCity] = useState("");
    const idempotencyKey = useRef<string | null>(null);
    const inputProps = { disabled: busy };
    const isPhoneCategory = category.slug === "phones-tablets";
    const attributes = (category.attributes ?? []).filter((field) =>
        !(isPhoneCategory && field.key.toLowerCase() === "brand"),
    );

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        const data = new FormData(event.currentTarget);
        const specifications: Record<string, string | number | null> = {};
        for (const field of attributes) {
            const value = String(data.get(`attr_${field.key}`) ?? "").trim();
            if (value) specifications[field.key] = field.type === "number" ? Number(value) : value;
        }

        setBusy(true);
        try {
            const payload: CreateListingPayload = {
                categorySlug: category.slug,
                title: String(data.get("title") ?? "").trim(),
                description: String(data.get("description") ?? "").trim(),
                price: Number(data.get("price")),
                currency: "NGN",
                condition: "NIGERIAN_USED",
                productCondition: String(data.get("productCondition")) as CreateListingPayload["productCondition"],
                country: country.trim(),
                state: state.trim(),
                city: city.trim(),
                specifications,
            };
            idempotencyKey.current ??= crypto.randomUUID();
            const created = await createSellerListing(payload, idempotencyKey.current);
            const listingId = created.data?.listing?.id;
            if (!listingId) throw new Error("Your draft was saved, but its reference was not returned. Check My listings before trying again.");
            router.push(`/dashboard/my-listings/${encodeURIComponent(listingId)}/edit`);
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : "We couldn't save your listing. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    const sectionMotion = reduceMotion ? {} : { initial: { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.12 }, transition: { duration: 0.28 } };

    return (
        <form onSubmit={(event) => void submit(event)} className="space-y-3.5 sm:space-y-5">
            <header className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-[#0759A8] via-[#0877D9] to-[#1491FF] px-4 py-4 text-white sm:px-6 sm:py-5">
                    <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15"><PackageCheck size={20} /></span>
                        <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">Create listing</p><h2 className="truncate text-base font-bold sm:text-lg">{category.name}</h2></div>
                    </div>
                </div>
                <div className="flex items-start gap-2.5 px-4 py-3 text-xs leading-5 text-slate-600 sm:px-6"><Sparkles size={15} className="mt-0.5 shrink-0 text-[#0877D9]" /><p>Save your details first. Next, add photos and let image intelligence check them before submitting.</p></div>
            </header>

            <motion.section {...sectionMotion} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="text-sm font-bold text-slate-900">Listing details</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Title <span className="text-blue-600">*</span><input name="title" required minLength={5} maxLength={200} disabled={busy} className={`${input} mt-1.5 font-normal`} placeholder={titlePlaceholders[category.slug] ?? `Describe your ${category.name.toLowerCase()} listing`} /></label>
                    <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Description <span className="text-blue-600">*</span><textarea name="description" required minLength={10} maxLength={10000} rows={4} disabled={busy} className={`${input} mt-1.5 resize-y font-normal`} placeholder={`Share the key details buyers need to know about this ${category.name.toLowerCase()} listing.`} /></label>
                </div>
            </motion.section>

            {attributes.length > 0 && <motion.section {...sectionMotion} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="text-sm font-bold text-slate-900">{category.name} details</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {attributes.map((field) => <label key={field.key} className="text-xs font-semibold text-slate-700">
                        {field.label}{field.required && <span className="ml-1 text-blue-600">*</span>}
                        {field.type === "select" ? <select name={`attr_${field.key}`} required={field.required} {...inputProps} className={`${input} mt-1.5 font-normal`}><option value="">Choose {field.label.toLowerCase()}</option>{(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={`attr_${field.key}`} required={field.required} type={field.type === "number" ? "number" : "text"} {...inputProps} className={`${input} mt-1.5 font-normal`} placeholder={`Enter ${field.label.toLowerCase()}`} />}
                    </label>)}
                </div>
                {isPhoneCategory && <p className="mt-3 text-[11px] text-slate-500">Add the manufacturer and model to your title and description for an accurate listing.</p>}
            </motion.section>}

            <motion.section {...sectionMotion} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <h3 className="text-sm font-bold text-slate-900">Price and condition</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700">Price (NGN) <span className="text-blue-600">*</span><input name="price" required type="number" min="1" step="1" disabled={busy} className={`${input} mt-1.5 font-normal`} placeholder="e.g. 450000" /></label>
                    <label className="text-xs font-semibold text-slate-700">Condition <span className="text-blue-600">*</span><select name="productCondition" required disabled={busy} className={`${input} mt-1.5 font-normal`}><option value="">Choose condition</option>{(isPhoneCategory ? [conditions[0], { value: "USED_GOOD", label: "Used" }] : conditions).map((condition) => <option key={condition.value} value={condition.value}>{condition.label}</option>)}</select></label>
                </div>
            </motion.section>

            <motion.section {...sectionMotion} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center gap-2"><MapPin size={16} className="text-[#0877D9]" /><h3 className="text-sm font-bold text-slate-900">Location</h3></div>
                <ListingLocationFields values={{ country, state, city }} onChange={(field, value) => {
                    if (field === "country") setCountry(value);
                    if (field === "state") setState(value);
                    if (field === "city") setCity(value);
                }} disabled={busy} />
            </motion.section>

            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

            <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => router.push("/dashboard/my-listings")} disabled={busy} className="min-h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">Save and exit</button>
                <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0877D9] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#075FA8] disabled:cursor-not-allowed disabled:opacity-60">{busy ? <><LoaderCircle size={16} className="animate-spin" />Saving draft…</> : <>Continue to photos<ArrowRight size={16} /></>}</button>
            </footer>
        </form>
    );
}
