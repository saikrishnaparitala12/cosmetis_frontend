import getApiClient, { type ApiResponse } from "./client";

export interface Coupon {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  description?: string;
  max_discount?: number;
  min_order?: number;
  max_uses?: number;
  used_count?: number;
  is_active?: boolean;
  expires_at?: string;
}

export interface CouponValidateResult {
  coupon: Coupon;
  discount: number;
}

const couponsApi = {
  getActive: async (): Promise<Coupon[]> => {
    const { data } = await getApiClient().get<ApiResponse<Coupon[]>>("/api/coupons/active");
    return data.data;
  },
  validate: async (code: string, subtotal: number): Promise<CouponValidateResult> => {
    const { data } = await getApiClient().post<ApiResponse<CouponValidateResult>>("/api/coupons/validate", {
      code,
      subtotal,
    });
    return data.data;
  },
};

export default couponsApi;
