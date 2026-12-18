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
  /** The gateway the order is paid through. Orders from before Stripe have none: SSLCommerz. */
  gateway?: PaymentGateway;
  createdAt: string;
};

/** The server picks the gateway for new orders (its PAYMENT_PROVIDER); the client only names it. */
export type PaymentGateway = "sslcommerz" | "stripe";
export const GATEWAY_LABEL: Record<PaymentGateway, string> = { sslcommerz: "SSLCommerz", stripe: "Stripe" };

/** POST /orders → 201 */
export type CreateOrderResult = {
  orderId: string;
  tranId: string;
  totalAmount: number;
  gateway?: PaymentGateway;
  gatewayUrl: string;
  order: Order;
};

export type Payment = {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  gateway?: PaymentGateway;
  valId?: string | null;
  amount: number;
  currency: "BDT";
  status: TransactionStatus;
  cardType?: string | null;
  cropName: string;
  createdAt: string;
};

/** GET /batches/mine (the operator's own batches, any status). */
export type OwnBatch = Batch & { operatorEmail: string };

/** GET /admin/batches (read-only monitoring). */
export type AdminBatch = Batch & { operatorEmail: string };

/** POST /batches body (PATCH takes any subset except cropId). Server-derived fields are never sent. */
export type BatchInput = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  minOrderKg: number;
  pricePerKg: number;
  deliveryCharge: number;
};

export type BatchStatusTarget = "dispatched" | "delivered" | "cancelled";

/** PATCH /batches/:id/status → what changed, including the order cascade. */
export type BatchStatusResult = {
  batch: OwnBatch;
  from: BatchStatus;
  to: BatchStatus;
  orders: { from: OrderStatus; to: OrderStatus; paymentStatus?: PaymentStatus; count: number }[];
};

/** GET /batches/:id/orders: buyers who paid (paid + refund_pending) and the sales summary. */
export type BatchOrdersResult = {
  summary: {
    batchStatus: BatchStatus;
    totalOrders: number;
    kgSold: number;
    kgRemaining: number;
    revenue: number;
    refundPendingOrders: number;
    refundPendingAmount: number;
  };
  orders: Pick<
    Order,
    | "_id"
    | "buyerName"
    | "buyerEmail"
    | "buyerPhone"
    | "deliveryDistrict"
    | "deliveryAddress"
    | "quantityKg"
    | "totalAmount"
    | "status"
    | "paymentStatus"
    | "tranId"
    | "createdAt"
  >[];
};

/** GET /operator/stats (verified operators only). */
export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  paidOrders: number;
  refundPendingOrders: number;
  refundPendingAmount: number;
  batchesByStatus: Record<BatchStatus, number>;
};

export type Crop = {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
};

/** GET /admin/crops adds how many batches use the crop (delete vs deactivate). */
export type AdminCrop = Crop & { batchCount: number };

export type CropInput = {
  name: string;
  category: CropCategory;
  image: string;
  season?: string;
  description?: string;
  isActive?: boolean;
};

/** GET /admin/users rows. */
export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: "user" | "operator" | "admin" | null;
  isVerified?: boolean;
  phone?: string | null;
  district?: string | null;
  farmName?: string | null;
  createdAt?: string;
};

export type MonthPoint = { month: string; orders: number; kgSold: number; revenue: number };
export type CategoryRevenue = { category: CropCategory; revenue: number; kgSold: number; orders: number };

/** GET /admin/stats (all figures from server aggregations). */
export type AdminStats = {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  pendingOperators: number;
  totalAdmins: number;
  totalBatches: number;
  batchesByStatus: Record<BatchStatus, number>;
  totalRevenue: number;
  totalKgSold: number;
  paidOrders: number;
  refundPendingOrders: number;
  refundPendingAmount: number;
  charts: { revenueByCategory: CategoryRevenue[]; ordersPerMonth: MonthPoint[] };
};

/** GET /admin/payments rows (payment records carry emails, not names). */
export type AdminPayment = Payment & { buyerEmail: string; operatorEmail: string; reason?: string };

export type AdminPaymentsMeta = {
  total: number;
  totalValidRevenue: number;
  revenue: number;
  refundPendingAmount: number;
  refundPendingOrders: number;
};
