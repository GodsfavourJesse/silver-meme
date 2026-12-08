"use client";

import { useEffect, useState } from "react";
import { getLgasByState, getNigerianStates } from "@/app/services/user/locations/location.service";

export interface ListingLocationValues {
    country: string;
    state: string;
    city: string;
}

export function ListingLocationFields({
    values,
    onChange,
    disabled = false,
    errors = {},
}: {
    values: ListingLocationValues;
    onChange: (field: keyof ListingLocationValues, value: string) => void;
    disabled?: boolean;
    errors?: Partial<Record<keyof ListingLocationValues, string>>;
}) {
    const isNigeria = values.country.trim().toLowerCase() === "nigeria";
    const [states, setStates] = useState<string[]>([]);
    const [lgas, setLgas] = useState<string[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingLgas, setLoadingLgas] = useState(false);
    const [locationError, setLocationError] = useState("");

    useEffect(() => {
        if (!isNigeria) {
            setStates([]);
            setLgas([]);
            return;
        }
        const controller = new AbortController();
        setLoadingStates(true);
        setLocationError("");
        getNigerianStates(controller.signal)
            .then(setStates)
            .catch((error: unknown) => {
                if (!controller.signal.aborted) setLocationError(error instanceof Error ? error.message : "Unable to load Nigerian states.");
            })
            .finally(() => { if (!controller.signal.aborted) setLoadingStates(false); });
        return () => controller.abort();
    }, [isNigeria]);

    useEffect(() => {
        if (!isNigeria || !values.state) {
            setLgas([]);
            return;
        }
        const controller = new AbortController();
        setLoadingLgas(true);
        setLocationError("");
        getLgasByState(values.state, controller.signal)
            .then(setLgas)
            .catch((error: unknown) => {
                if (!controller.signal.aborted) setLocationError(error instanceof Error ? error.message : "Unable to load local government areas.");
            })
            .finally(() => { if (!controller.signal.aborted) setLoadingLgas(false); });
        return () => controller.abort();
    }, [isNigeria, values.state]);

    const inputClass = "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#1491FF] focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50";
    const labelClass = "block text-xs font-semibold text-slate-700";
    const changeCountry = (country: string) => {
        onChange("country", country);
        onChange("state", "");
        onChange("city", "");
    };

    return (
        <div className="grid gap-4 sm:grid-cols-3">
            <label className={labelClass}>
                Country <span className="text-blue-600">*</span>
                <input list="listing-country-options" value={values.country} onChange={(event) => changeCountry(event.target.value)} disabled={disabled} required maxLength={100} placeholder="Type a country" className={inputClass} autoComplete="country-name" />
                <datalist id="listing-country-options">
                    <option value="Nigeria" /><option value="Ghana" /><option value="Kenya" /><option value="South Africa" /><option value="United Kingdom" /><option value="United States" /><option value="Canada" /><option value="United Arab Emirates" />
                </datalist>
                {errors.country && <span className="mt-1 block text-[11px] font-medium text-rose-600">{errors.country}</span>}
            </label>
            <label className={labelClass}>
                State / region <span className="text-blue-600">*</span>
                {isNigeria ? (
                    <select value={values.state} onChange={(event) => { onChange("state", event.target.value); onChange("city", ""); }} disabled={disabled || loadingStates || states.length === 0} required className={inputClass}>
                        <option value="">{loadingStates ? "Loading states…" : "Select state"}</option>
                        {states.map((state) => <option key={state} value={state}>{state}</option>)}
                    </select>
                ) : <input value={values.state} onChange={(event) => { onChange("state", event.target.value); onChange("city", ""); }} disabled={disabled} required maxLength={100} placeholder="State or region" className={inputClass} autoComplete="address-level1" />}
                {errors.state && <span className="mt-1 block text-[11px] font-medium text-rose-600">{errors.state}</span>}
            </label>
            <label className={labelClass}>
                {isNigeria ? "Local government area" : "City / local area"} <span className="text-blue-600">*</span>
                {isNigeria ? (
                    <select value={values.city} onChange={(event) => onChange("city", event.target.value)} disabled={disabled || !values.state || loadingLgas || lgas.length === 0} required className={inputClass}>
                        <option value="">{!values.state ? "Select state first" : loadingLgas ? "Loading areas…" : "Select local area"}</option>
                        {lgas.map((lga) => <option key={lga} value={lga}>{lga}</option>)}
                    </select>
                ) : <input value={values.city} onChange={(event) => onChange("city", event.target.value)} disabled={disabled} required maxLength={100} placeholder="City or local area" className={inputClass} autoComplete="address-level2" />}
                {errors.city && <span className="mt-1 block text-[11px] font-medium text-rose-600">{errors.city}</span>}
            </label>
            {locationError && <p role="alert" className="text-xs text-rose-600 sm:col-span-3">{locationError} Change the state or try again.</p>}
        </div>
    );
}
