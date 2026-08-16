import getApiClient, { type ApiResponse } from "./client";

export interface Address {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  is_default?: boolean;
}

export type CreateAddressPayload = Omit<Address, "id" | "user_id">;

const addressesApi = {
  getAll: async (token: string): Promise<Address[]> => {
    const { data } = await getApiClient().get<ApiResponse<Address[]>>("/api/addresses", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  create: async (payload: CreateAddressPayload, token: string): Promise<Address> => {
    const { data } = await getApiClient().post<ApiResponse<Address>>("/api/addresses", payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  update: async (id: string, payload: Partial<CreateAddressPayload>, token: string): Promise<Address> => {
    const { data } = await getApiClient().patch<ApiResponse<Address>>(`/api/addresses/${id}`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  delete: async (id: string, token: string): Promise<void> => {
    await getApiClient().delete(`/api/addresses/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};

export default addressesApi;
