// products.ts
import { api } from "./client";
import type { Paginated, Product } from "../types";

type ProductQuery = {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
};

export function getProducts(query: ProductQuery = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(
    ([k, v]) => v !== undefined && params.set(k, String(v)),
  );
  return api<Paginated<Product>>(`/products?${params}`);
}

export const getProduct = (id: string) => api<Product>(`/products/${id}`);
