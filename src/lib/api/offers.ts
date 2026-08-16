import getApiClient, { type ApiResponse } from "./client";

export interface Offer {
  id: string;
  label: string;
  description?: string;
  discount?: number;
  image?: string;
  is_active?: boolean;
}

const offersApi = {
  getAll: async (): Promise<Offer[]> => {
    const { data } = await getApiClient().get<ApiResponse<Offer[]>>("/api/offers");
    return data.data.filter((offer) => offer.is_active !== false);
  },
};

export default offersApi;
