import getApiClient, { type ApiResponse } from "./client";

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  mobile_image?: string;
  cta?: string;
  href?: string;
  bg?: string;
  sort_order?: number;
  is_active?: boolean;
}

const bannersApi = {
  getAll: async (): Promise<Banner[]> => {
    const { data } = await getApiClient().get<ApiResponse<Banner[]>>("/api/banners");
    return data.data.filter((banner) => banner.is_active !== false);
  },
};

export default bannersApi;
