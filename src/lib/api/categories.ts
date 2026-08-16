import getApiClient, { type ApiResponse } from "./client";

export interface Category {
  id: string;
  slug: string;
  name: string;
  image?: string;
  description?: string;
  parent_id?: string;
  sort_order?: number;
  is_active?: boolean;
}

const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const { data } = await getApiClient().get<ApiResponse<Category[]>>("/api/categories");
    return data.data;
  },
  getBySlug: async (slug: string): Promise<Category | undefined> => {
    const { data } = await getApiClient().get<ApiResponse<Category>>(`/api/categories/${slug}`);
    return data.data;
  },
  getAZ: async (): Promise<Record<string, Category[]>> => {
    const { data } = await getApiClient().get<ApiResponse<Record<string, Category[]>>>("/api/categories/az");
    return data.data;
  },
};

export default categoriesApi;
