export interface Brand {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
}

export interface ClothStyle {
  id: number;
  name: string;
  slug: string;
  speciesScope: 'DOG' | 'CAT' | 'BOTH';
  ethnic: boolean;
  description: string | null;
  active: boolean;
}

export interface BreedProfile {
  id: number;
  species: 'DOG' | 'CAT';
  breedName: string;
  morphologyCut: 'BARREL' | 'LONG_BACK' | 'DEEP_CHEST' | 'TOY' | 'FELINE_AGILE';
  defaultSize: string;
  neckCmMin: number;
  neckCmMax: number;
  chestCmMin: number;
  chestCmMax: number;
  backLengthCmMin: number;
  backLengthCmMax: number;
  tailorTip: string;
}

export interface ProductVariant {
  id: number;
  size: string;
  color: string;
  sku: string;
  priceInr: number;
  stockQty: number;
  lowStockThreshold: number;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  species: 'DOG' | 'CAT' | 'BOTH';
  brandId: number;
  brandName: string;
  clothStyleId: number;
  clothStyleName: string;
  collectionName: string;
  occasion: string;
  closureType: string;
  basePriceInr: number;
  imageUrl: string;
  ethnic: boolean;
  active: boolean;
  variants: ProductVariant[];
}

export interface CatalogFilters {
  brands: Brand[];
  clothStyles: ClothStyle[];
  collections: string[];
  occasions: string[];
  closureTypes: string[];
  sizes: string[];
}

export interface CartItem {
  variantId: number;
  productId: number;
  productName: string;
  imageUrl: string;
  size: string;
  color: string;
  priceInr: number;
  quantity: number;
  maxStock: number;
}

export interface OrderItemDto {
  id: number;
  productId: number;
  variantId: number;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceInr: number;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  paymentMethod: string;
  paymentStatus: 'PENDING_UPI' | 'PAID' | 'REFUND_PENDING' | 'REFUNDED' | 'CANCELLED';
  orderStatus: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  totalInr: number;
  whatsappUrl: string;
  upiId: string;
  cancellable: boolean;
  cancelDeadline: string;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  items: OrderItemDto[];
}

export type StitchingStatus =
  | 'PENDING_REVIEW'
  | 'FABRIC_CUTTING'
  | 'EMBROIDERY'
  | 'STITCHING'
  | 'READY_TO_SHIP'
  | 'CANCELLED';

export interface CustomOrderDto {
  id: number;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  petName: string;
  species: 'DOG' | 'CAT';
  breed: string;
  morphologyCut: string;
  clothStyleId: number;
  clothStyleName: string;
  neckCm: number;
  chestCm: number;
  backLengthCm: number;
  preferredSize: string;
  embroideryText: string | null;
  fabricColorPreference: string;
  occasion: string;
  referencePhotoUrl: string | null;
  stitchingStatus: StitchingStatus;
  tailorNotes: string | null;
  estimatedPriceInr: number;
  whatsappCustomerUrl: string;
  cancellable: boolean;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LowStockAlert {
  variantId: number;
  productId: number;
  productName: string;
  size: string;
  color: string;
  sku: string;
  stockQty: number;
  lowStockThreshold: number;
}

export interface AdminKpis {
  totalProducts: number;
  totalOrders: number;
  pendingBespokeOrders: number;
  lowStockCount: number;
  totalRevenueInr: number;
  lowStockAlerts: LowStockAlert[];
}

export interface UserInfo {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export type FitFeedback = 'RUNS_SMALL' | 'TRUE_TO_SIZE' | 'RUNS_LARGE';

export interface ReviewDto {
  id: number;
  orderId: number;
  orderNumber: string;
  productId: number;
  productName: string;
  productSlug: string;
  customerName: string;
  petName: string;
  breedName: string;
  rating: number;
  fitFeedback: FitFeedback;
  comment: string;
  petPhotoUrl: string | null;
  verifiedPurchase: boolean;
  approved: boolean;
  featuredTestimonial: boolean;
  createdAt: string;
}

export interface FitBreakdownDto {
  runsSmall: number;
  trueToSize: number;
  runsLarge: number;
}

export interface ProductReviewsResponse {
  averageRating: number;
  totalReviews: number;
  fitBreakdown: FitBreakdownDto;
  reviews: ReviewDto[];
}
