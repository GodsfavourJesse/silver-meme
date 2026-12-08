"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    deleteSellerListing,
    getSellerListings,
    performSellerListingAction,
} from "@/app/services/user/listings/listing.service";

import type {
    SellerListingItem,
} from "@/app/types/user/listings/listing.types";

import {
    INITIAL_DATA,
    PAGE_SIZE,
    POLL_INTERVAL_MS,
    type DashboardData,
    type DashboardFilter,
    type LifecycleAction,
} from "../helpers/my-listings.contants";

import {
    getEmptyStateCopy,
    getErrorMessage,
    getStatusCount,
    getSummaryCards,
    hasPendingImageAnalysis,
    matchesSearch,
} from "../helpers/my-listings.helpers";

type LoadOptions = {
    silent?: boolean;
};

export function useMyListingsDashboard() {
    const [data, setData] = useState<DashboardData>(INITIAL_DATA);
    const [activeFilter, setActiveFilter] =
        useState<DashboardFilter>("ALL");
    const [activeCategory, setActiveCategory] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const [busyListingId, setBusyListingId] =
        useState<string | null>(null);

    const [menuListingId, setMenuListingId] =
        useState<string | null>(null);

    const [deleteTarget, setDeleteTarget] =
        useState<SellerListingItem | null>(null);

    const [isDeleting, setIsDeleting] = useState(false);

    const requestIdRef = useRef(0);

    // Fetch listings
    const loadListings = useCallback(
        async (options: LoadOptions = {}) => {
            const silent = options.silent ?? false;
            const requestId = ++requestIdRef.current;

            if (silent) {
                setIsRefreshing(true);
            } else {
                setIsLoading(true);
            }

            try {
                const response = await getSellerListings({
                    page,
                    limit: PAGE_SIZE,
                    ...(activeCategory !== "ALL" ? { category: activeCategory } : {}),
                    ...(activeFilter !== "ALL"
                        ? { status: activeFilter }
                        : {}),
                });

                if (requestId !== requestIdRef.current) return;

                setData({
                    summary: response.data.summary,
                    categorySummaries: response.data.categorySummaries ?? [],
                    items: response.data.items,
                    pagination: response.data.pagination,
                });

                setError(null);
            } catch (requestError) {
                if (requestId !== requestIdRef.current) return;

                setError(
                    getErrorMessage(
                        requestError,
                        "Unable to load your listings. Please try again."
                    )
                );
            } finally {
                if (requestId === requestIdRef.current) {
                    setIsLoading(false);
                    setIsRefreshing(false);
                }
            }
        },
        [activeCategory, activeFilter, page]
    );

    // Initial loading and filter/page changes
    useEffect(() => {
        void loadListings();

        return () => {
            requestIdRef.current += 1;
        };
    }, [loadListings]);

    // Poll while image analysis is pending
    useEffect(() => {
        if (!hasPendingImageAnalysis(data.items)) return;

        const timeoutId = window.setTimeout(() => {
            void loadListings({ silent: true });
        }, POLL_INTERVAL_MS);

        return () => window.clearTimeout(timeoutId);
    }, [data.items, loadListings]);

    // Automatically dismiss notices
    useEffect(() => {
        if (!notice) return;

        const timeoutId = window.setTimeout(() => {
            setNotice(null);
        }, 4000);

        return () => window.clearTimeout(timeoutId);
    }, [notice]);

    // Reset feedback
    const resetFeedback = useCallback(() => {
        setError(null);
        setNotice(null);
    }, []);

    // Change listing filter
    const changeFilter = useCallback(
        (filter: DashboardFilter) => {
            setActiveFilter(filter);
            setPage(1);
            setNotice(null);
            setError(null);
            setMenuListingId(null);
        },
        []
    );

    const changeCategory = useCallback((category: string) => {
        setActiveCategory(category);
        setPage(1);
        setNotice(null);
        setError(null);
        setMenuListingId(null);
    }, []);

    // Listing lifecycle actions
    const handleLifecycleAction = useCallback(
        async (
            item: SellerListingItem,
            action: LifecycleAction
        ) => {
            if (busyListingId) return;

            setBusyListingId(item.listing.id);
            resetFeedback();
            setMenuListingId(null);

            try {
                const response = await performSellerListingAction(
                    item.listing.id,
                    action
                );

                setNotice(
                    response.message ??
                    "Your listing has been updated."
                );

                await loadListings({ silent: true });
            } catch (requestError) {
                setError(
                    getErrorMessage(
                        requestError,
                        "The listing action could not be completed."
                    )
                );
            } finally {
                setBusyListingId(null);
            }
        },
        [busyListingId, loadListings, resetFeedback]
    );

    // Delete listing
    const handleDelete = useCallback(async () => {
        if (!deleteTarget || isDeleting) return;

        setIsDeleting(true);
        resetFeedback();

        try {
            const response = await deleteSellerListing(
                deleteTarget.listing.id
            );

            setNotice(
                response.message ?? "Your listing was deleted."
            );

            setDeleteTarget(null);
            setMenuListingId(null);

            await loadListings({ silent: true });
        } catch (requestError) {
            setError(
                getErrorMessage(
                    requestError,
                    "Unable to delete this listing."
                )
            );
        } finally {
            setIsDeleting(false);
        }
    }, [deleteTarget, isDeleting, loadListings, resetFeedback]);

    // Open delete confirmation
    const openDelete = useCallback(
        (item: SellerListingItem) => {
            setDeleteTarget(item);
            setMenuListingId(null);
        },
        []
    );

    // Cancel delete confirmation
    const cancelDelete = useCallback(() => {
        if (!isDeleting) {
            setDeleteTarget(null);
        }
    }, [isDeleting]);

    // Toggle listing menu
    const toggleMenu = useCallback((listingId: string) => {
        setMenuListingId((current) =>
            current === listingId ? null : listingId
        );
    }, []);

    // Search listings
    const filteredItems = useMemo(
        () =>
            data.items.filter((item) =>
                matchesSearch(item, searchQuery)
            ),
        [data.items, searchQuery]
    );

    // Empty state
    const emptyState = useMemo(
        () => getEmptyStateCopy(searchQuery, activeFilter),
        [searchQuery, activeFilter]
    );

    // Deleted listings count
    const deletedCount =
        data.summary.deleted ??
        data.summary.DELETED ??
        0;

    const selectedCategorySummary = data.categorySummaries.find(
        (category) => category.slug === activeCategory,
    );

    // Keep overview cards aligned with the selected category.
    const summaryCards = useMemo(() => {
        if (!selectedCategorySummary) return getSummaryCards(data.summary);
        return getSummaryCards({
            ...data.summary,
            total: selectedCategorySummary.total,
            APPROVED: selectedCategorySummary.live,
            PENDING_REVIEW: selectedCategorySummary.pending,
            DRAFT: selectedCategorySummary.draft,
            REJECTED: selectedCategorySummary.rejected,
        });
    }, [data.summary, selectedCategorySummary]);

    const getSelectedStatusCount = (status: DashboardFilter) => {
        if (status === "ALL") return selectedCategorySummary?.total ?? data.summary.total;
        if (!selectedCategorySummary) return getStatusCount(data.summary, status);
        const categoryStatusCounts = {
            APPROVED: selectedCategorySummary.live,
            PENDING_REVIEW: selectedCategorySummary.pending,
            DRAFT: selectedCategorySummary.draft,
            REJECTED: selectedCategorySummary.rejected,
        };
        return categoryStatusCounts[status as keyof typeof categoryStatusCounts] ?? 0;
    };

    // Derive selected menu listing from current data
    const menuListing =
        data.items.find(
            (item) => item.listing.id === menuListingId
        ) ?? null;

    return {
        data,
        setData,

        activeFilter,
        setActiveFilter,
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
        menuListing,

        deleteTarget,
        setDeleteTarget,
        isDeleting,

        loadListings,
        changeFilter,
        changeCategory,

        handleLifecycleAction,
        handleDelete,

        openDelete,
        cancelDelete,

        toggleMenu,
        resetFeedback,

        filteredItems,
        summaryCards,
        emptyState,
        deletedCount,

        getStatusCount: getSelectedStatusCount,
    };
}
