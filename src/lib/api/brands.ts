import getApiClient, { type ApiResponse } from "./client";

export interface Brand {
  id: string;
  name: string;
  logo?: string;
  description?: string;
  is_active?: boolean;
}

const brandsApi = {
  getAll: async (): Promise<Brand[]> => {
    const { data } = await getApiClient().get<ApiResponse<Brand[]>>("/api/brands");
    return data.data;
  },
};

export default brandsApi;
