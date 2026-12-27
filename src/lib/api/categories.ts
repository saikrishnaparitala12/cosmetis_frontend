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
    return data.data.filter((category) => category.is_active !== false);
  },
  getBySlug: async (slug: string): Promise<Category | undefined> => {
    const { data } = await getApiClient().get<ApiResponse<Category>>(`/api/categories/${slug}`);
    return data.data.is_active === false ? undefined : data.data;
  },
  getAZ: async (): Promise<Record<string, Category[]>> => {
    const { data } = await getApiClient().get<ApiResponse<Record<string, Category[]>>>("/api/categories/az");
    return Object.fromEntries(
      Object.entries(data.data).map(([letter, categories]) => [
        letter,
        categories.filter((category) => category.is_active !== false),
      ]),
    );
  },
  // Build a tree: parent categories with their sub_categories nested
  getTree: async (): Promise<Category[]> => {
    const { data } = await getApiClient().get<ApiResponse<Category[]>>("/api/categories");
    const all: Category[] = data.data.filter((category) => category.is_active !== false);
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
