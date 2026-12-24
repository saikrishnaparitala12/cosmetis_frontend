import getApiClient, { type ApiResponse } from "./client";

export interface Category {
  id: string;
  slug: string;
  name: string;
  image?: string;
  description?: string;
  parent_id?: string | null;
  sort_order?: number;
  is_active?: boolean;
  sub_categories?: Category[];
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
  // Build a tree: parent categories with their sub_categories nested
  getTree: async (): Promise<Category[]> => {
    const { data } = await getApiClient().get<ApiResponse<Category[]>>("/api/categories");
    const all: Category[] = data.data;
    const map = new Map<string, Category>();
    all.forEach((c) => map.set(c.id, { ...c, sub_categories: [] }));
    const roots: Category[] = [];
    map.forEach((c) => {
      if (c.parent_id) {
        const parent = map.get(c.parent_id);
        if (parent) parent.sub_categories!.push(c);
        else roots.push(c);
      } else {
        roots.push(c);
      }
    });
    return roots;
  },
};

export default categoriesApi;
