import { apiRequest } from "@/app/lib/api/api-client";

export interface MarketplaceCategoryAttribute {
    key: string;
    label: string;
    type: "text" | "number" | "select" | "boolean";
    options?: string[];
    filterable?: boolean;
    required?: boolean;
}

export interface MarketplaceCategory {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    icon: string;
    sortOrder: number;
    attributes: MarketplaceCategoryAttribute[];
}

interface CategoryResponse {
    success: boolean;
    data: { categories: MarketplaceCategory[] };
}

export async function getMarketplaceCategories(signal?: AbortSignal) {
    const response = await apiRequest<CategoryResponse>("/marketplace/categories", { method: "GET", signal });
    return response.data?.categories ?? [];
}
