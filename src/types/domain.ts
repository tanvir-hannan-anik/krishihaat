import type { CropCategory } from "@/constants/categories";

/** Shapes returned by the Express API (krishihaat_server docs/API.md). Dates arrive as ISO strings. */

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
export type OrderStatus = "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refund_pending";
export type TransactionStatus = "VALID" | "FAILED" | "CANCELLED";

/** GET /batches and /batches/:id (public: no operatorEmail). */
export type Batch = {
  _id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  farmName: string;
  createdAt: string;
  /** Derived by the server. */
  soldKg: number;
  /** Fewer than one minimum order left. */
  isSoldOut: boolean;
  /** Open, not sold out and before harvest day: the only state that takes orders. */
  isOrderable: boolean;
};

export type BatchSort = "newest" | "price-asc" | "price-desc" | "harvest-asc";

export type BatchListResult = {
  batches: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type Order = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  createdAt: string;
};

/** POST /orders → 201 */
export type CreateOrderResult = { orderId: string; tranId: string; totalAmount: number; gatewayUrl: string; order: Order };

export type Payment = {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string | null;
  amount: number;
  currency: "BDT";
  status: TransactionStatus;
  cardType?: string | null;
  cropName: string;
  createdAt: string;
};
