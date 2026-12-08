"use client";

import {
    createContext,
    useContext,
    type ReactNode,
} from "react";
import { useMyListingsDashboard } from "../hook/useMyListingsDashboard";

type MyListingsDashboardContextType =
    ReturnType<typeof useMyListingsDashboard>;

const MyListingsDashboardContext =
    createContext<MyListingsDashboardContextType | null>(null);

export function MyListingsDashboardProvider({
    children,
}: {
    children: ReactNode;
}) {
    const dashboard = useMyListingsDashboard();

    return (
        <MyListingsDashboardContext.Provider value={dashboard}>
            {children}
        </MyListingsDashboardContext.Provider>
    );
}

export function useSharedMyListingsDashboard() {
    const context = useContext(MyListingsDashboardContext);

    if (!context) {
        throw new Error(
            "useSharedMyListingsDashboard must be used inside MyListingsDashboardProvider",
        );
    }

    return context;
}