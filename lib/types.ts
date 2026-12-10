export type UserRole = "admin" | "merchant";

export type Profile = {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string;
};

export type MerchantStatus = "pending" | "active" | "suspended";

export type Merchant = {
  id: string;
  profile_id: string;
  store_name: string;
  phone: string;
  wilaya: string;
  status: MerchantStatus;
  commission_rate: number | null;
};

export type ProductStatus = "draft" | "pending_review" | "approved" | "rejected";

export type Product = {
  id: string;
  merchant_id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  images: string[];
  status: ProductStatus;
  reject_reason: string | null;
  created_at: string;
  updated_at: string;
};
