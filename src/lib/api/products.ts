import getApiClient, { type ApiResponse } from "./client";
import type { AxiosError } from "axios";

export interface Product {
  id: string;
  name: string;
  description?: string;
  brand?: string;
  category?: string;
  price?: number;
  sale_price?: number;
  sku?: string;
  stock?: number;
  rating?: number;
  reviews_count?: number;
  size?: string;
  featured?: boolean;
  tag?: string;
  images: string[];
  tags?: string[];
  subcategory?: string;
  subcategory_slug?: string;
  colors?: string[];
  size_options?: string[];
  variants?: ProductVariant[];
  benefits?: string[];
  ingredients?: string[];
  how_to_use?: string[];
  skin_types?: string[];
  hair_types?: string[];
  bundle_ids?: string[];
  is_new?: boolean;
  is_bestseller?: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  size?: string;
  color?: string;
  price: number;
  sale_price?: number;
  available: boolean;
}

const productsApi = {
  getAll: async (): Promise<Product[]> => {
    const { data } = await getApiClient().get<ApiResponse<Product[]>>("/api/products");
    return data.data;
  },
  getById: async (id: string): Promise<Product | undefined> => {
    try {
      const { data } = await getApiClient().get<ApiResponse<Product>>(`/api/products/${id}`);
      return data.data;
    } catch (err) {
      if ((err as AxiosError).response?.status === 404) return undefined;
      throw err;
    }
  },
  getByCategory: async (category: string): Promise<Product[]> => {
    const { data } = await getApiClient().get<ApiResponse<Product[]>>("/api/products", {
      params: { category },
    });
    return data.data;
  },
  getByBrand: async (brand: string): Promise<Product[]> => {
    const { data } = await getApiClient().get<ApiResponse<Product[]>>("/api/products", {
      params: { brand },
    });
    return data.data;
  },
  getFeatured: async (): Promise<Product[]> => {
    const { data } = await getApiClient().get<ApiResponse<Product[]>>("/api/products", {
      params: { featured: true },
    });
    return data.data;
  },
  search: async (q: string): Promise<Product[]> => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const { data } = await getApiClient().get<ApiResponse<Product[]>>("/api/products", {
      params: { q: query },
    });
    return data.data;
  },
  getReviews: async (productId: string) => {
    const { data } = await getApiClient().get(`/api/products/${productId}/reviews`);
    return data.data;
  },
};

export default productsApi;
