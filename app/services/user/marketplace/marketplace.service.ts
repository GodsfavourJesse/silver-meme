import { apiRequest } from "@/app/lib/api/api-client";

import type {
    MarketplaceSearchParams,
    MarketplaceSearchResponse,
    PublicSellerProfileResponse,
} from "@/app/types/user/marketplace.types";
import type {
    FavoriteListResponse,
    SavedSearchInput,
    SavedSearchListResponse,
    SavedSearchMutationResponse,
    SavedSearchRecord,
    SavedSearchResponse,
} from "@/app/types/user/saved-items.types";

import type {
    VehicleDetailsApiResponse,
    VehicleDetailsActionResponse,
    VehicleDetailsFavoriteStatusResponse,
    VehicleContactResponse,
    VehicleReportReason,
    VehicleSharePlatform,
} from "@/app/types/user/vehicle-details.types";

import { getUserCsrfToken } from "../auth/csrf.service";

const MARKETPLACE_ENDPOINT = "/marketplace/search";
const MARKETPLACE_FEATURED_ENDPOINT = "/marketplace/featured";

const MARKETPLACE_LISTING_DETAILS_ENDPOINT = "/marketplace/listings";
const LISTINGS_ENDPOINT = "/listings";
const SAVED_SEARCHES_ENDPOINT = "/marketplace/saved-searches";

function getListingEndpoint(listingId: string): string {
    if (!listingId.trim()) {
        throw new Error("A listing ID is required.");
    }

    return `${LISTINGS_ENDPOINT}/${encodeURIComponent(listingId)}`;
}

/**
 * Shared query parameter serializer.
 */
function buildQueryString<T extends object>(
    params: T,
): string {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (
            value === undefined
            || value === null
            || value === ""
        ) {
            continue;
        }

        if (key === "attributes" && value && typeof value === "object") {
            for (const [attribute, attributeValue] of Object.entries(value)) {
                if (attributeValue !== "") searchParams.set(`attr_${attribute}`, String(attributeValue));
            }
            continue;
        }
        searchParams.set(key, String(value));
    }

    return searchParams.toString();
}

/**
 * Search marketplace listings.
 */
export async function searchMarketplace(
    params: MarketplaceSearchParams = {},
): Promise<MarketplaceSearchResponse> {
    const queryString = buildQueryString(params);

    const endpoint = queryString
        ? `${MARKETPLACE_ENDPOINT}?${queryString}`
        : MARKETPLACE_ENDPOINT;

    return apiRequest<MarketplaceSearchResponse>(
        endpoint,
        {
            method: "GET",
        },
    );
}

export async function getPublicSellerProfile(sellerId: string): Promise<PublicSellerProfileResponse> {
    return apiRequest<PublicSellerProfileResponse>(`/marketplace/sellers/${encodeURIComponent(sellerId)}`, { method: "GET" });
}

/**
 * Fetch currently active boosted marketplace listings.
 */
export async function getFeaturedMarketplaceListings(
    params: {
        page?: number;
        limit?: number;
    } = {},
): Promise<MarketplaceSearchResponse> {
    const queryString = buildQueryString({
        page: params.page ?? 1,
        limit: params.limit ?? 12,
    });

    const endpoint = queryString
        ? `${MARKETPLACE_FEATURED_ENDPOINT}?${queryString}`
        : MARKETPLACE_FEATURED_ENDPOINT;

    return apiRequest<MarketplaceSearchResponse>(
        endpoint,
        {
            method: "GET",
        },
    );
}

export async function getSavedSearches(signal?: AbortSignal): Promise<SavedSearchListResponse> {
    return apiRequest<SavedSearchListResponse>(SAVED_SEARCHES_ENDPOINT, { method: "GET", signal });
}

export async function createSavedSearch(input: SavedSearchInput): Promise<SavedSearchResponse> {
    const csrfToken = await getUserCsrfToken();
    return apiRequest<SavedSearchResponse>(SAVED_SEARCHES_ENDPOINT, {
        method: "POST",
        csrfToken,
        body: input,
    });
}

export async function updateSavedSearch(id: string, input: Partial<SavedSearchInput>): Promise<SavedSearchResponse> {
    const csrfToken = await getUserCsrfToken();
    return apiRequest<SavedSearchResponse>(`${SAVED_SEARCHES_ENDPOINT}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        csrfToken,
        body: input,
    });
}

export async function deleteSavedSearch(id: string): Promise<SavedSearchMutationResponse> {
    const csrfToken = await getUserCsrfToken();
    return apiRequest<SavedSearchMutationResponse>(`${SAVED_SEARCHES_ENDPOINT}/${encodeURIComponent(id)}`, {
        method: "DELETE",
        csrfToken,
    });
}

export async function getListingFavorites(options: { page?: number; limit?: number } = {}, signal?: AbortSignal): Promise<FavoriteListResponse> {
    const query = new URLSearchParams({
        page: String(options.page ?? 1),
        limit: String(options.limit ?? 24),
    });
    return apiRequest<FavoriteListResponse>(`${LISTINGS_ENDPOINT}/favorites?${query.toString()}`, {
        method: "GET",
        signal,
    });
}

/**
 * Fetch a single marketplace listing's details.
 */
export async function getMarketplaceListingDetails(
    listingId: string,
): Promise<VehicleDetailsApiResponse> {
    if (!listingId.trim()) {
        throw new Error("A listing ID is required.");
    }

    return apiRequest<VehicleDetailsApiResponse>(
        `${MARKETPLACE_LISTING_DETAILS_ENDPOINT}/${encodeURIComponent(listingId)}`,
        {
            method: "GET",
        },
    );
}

/**
 * Get the authenticated user's favorite status.
 */
export async function getListingFavoriteStatus(
    listingId: string,
): Promise<VehicleDetailsFavoriteStatusResponse> {
    return apiRequest<VehicleDetailsFavoriteStatusResponse>(
        `${getListingEndpoint(listingId)}/favorite`,
        {
            method: "GET",
        },
    );
}

/**
 * Add a listing to favorites.
 */
export async function addListingToFavorites(
    listingId: string,
): Promise<VehicleDetailsActionResponse<{
    favorited: boolean;
}>> {
    const csrfToken = await getUserCsrfToken();

    return apiRequest(
        `${getListingEndpoint(listingId)}/favorite`,
        {
            method: "POST",
            csrfToken,
        },
    );
}

/**
 * Remove a listing from favorites.
 */
export async function removeListingFromFavorites(
    listingId: string,
): Promise<VehicleDetailsActionResponse<{
    favorited: boolean;
}>> {
    const csrfToken = await getUserCsrfToken();

    return apiRequest(
        `${getListingEndpoint(listingId)}/favorite`,
        {
            method: "DELETE",
            csrfToken,
        },
    );
}

/**
 * Report a marketplace listing.
 */
export async function reportMarketplaceListing(
    listingId: string,
    input: {
        reason: VehicleReportReason;
        details?: string;
    },
): Promise<VehicleDetailsActionResponse<{
    report: {
        id: string;
        listingId: string;
        reason: VehicleReportReason;
        status: string;
        createdAt: string;
    };
}>> {
    const csrfToken = await getUserCsrfToken();

    return apiRequest(
        `${getListingEndpoint(listingId)}/report`,
        {
            method: "POST",
            csrfToken,
            body: input,
        },
    );
}

/**
 * Contact a marketplace seller.
 */
export async function contactMarketplaceSeller(
    listingId: string,
    message?: string,
): Promise<VehicleContactResponse> {
    const csrfToken = await getUserCsrfToken();

    const trimmedMessage = message?.trim();

    return apiRequest<VehicleContactResponse>(
        `${getListingEndpoint(listingId)}/contact`,
        {
            method: "POST",
            csrfToken,
            body: trimmedMessage
                ? {
                      message: trimmedMessage,
                  }
                : {},
        },
    );
}

/**
 * Record a listing share.
 */
export async function recordMarketplaceListingShare(
    listingId: string,
    platform: VehicleSharePlatform,
): Promise<void> {
    const csrfToken = await getUserCsrfToken();

    await apiRequest(
        `${getListingEndpoint(listingId)}/share`,
        {
            method: "POST",
            csrfToken,
            body: {
                platform,
            },
        },
    );
}
