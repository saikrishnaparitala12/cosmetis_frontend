import getApiClient, { type ApiResponse } from "./client";

export interface OrderItem {
  product_id: string;
  name: string;
  image?: string;
  price: number;
  sale_price?: number;
  qty: number;
  variant_id?: string;
  variant_label?: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  coupon_code?: string;
  address_id?: string;
  payment_status?: "pending" | "paid" | "failed" | "refunded";
  payment_method?: string;
  notes?: string;
  created_at?: string;
}

export interface CreateOrderPayload {
  items: OrderItem[];
  address_id?: string;
  coupon_code?: string;
  payment_method?: string;
  notes?: string;
}

const ordersApi = {
  getMyOrders: async (token: string): Promise<Order[]> => {
    const { data } = await getApiClient().get<ApiResponse<Order[]>>("/api/orders/my", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  getById: async (id: string, token: string): Promise<Order> => {
    const { data } = await getApiClient().get<ApiResponse<Order>>(`/api/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  create: async (payload: CreateOrderPayload, token: string): Promise<Order> => {
    const { data } = await getApiClient().post<ApiResponse<Order>>("/api/orders", payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data;
  },
  cancel: async (id: string, token: string): Promise<Order> => {
    const { data } = await getApiClient().post<ApiResponse<Order>>(
      `/api/orders/${id}/cancel`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return data.data;
  },
  updateStatus: async (id: string, status: Order["status"], adminToken: string): Promise<Order> => {
    const { data } = await getApiClient().patch<ApiResponse<Order>>(
      `/api/orders/${id}`,
      { status },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    return data.data;
  },
};

export default ordersApi;
