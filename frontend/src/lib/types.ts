export type Paginated<T> = {
  data: T[];
  metadata: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  photoUrl: string | null;
  price: number;
  stockQty: number;
  isActive: boolean;
  categoryId: string;
};

export type CartItem = {
  cartItemId: string;
  productId: string;
  quantity: number;
  priceAtAdd: number;
  lineTotal: number;
};
export type Cart = { cartId: string | null; items: CartItem[]; total: number };

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
  };
};

export type Category = {
  id: string;
  name: string;
  description: string;
  parentCategoryId: string | null;
};

export type CategoryNode = Category & { children: CategoryNode[] };
