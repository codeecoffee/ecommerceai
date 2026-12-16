import { api } from "@/lib/api/client";
import { Cart } from "@/lib/types";

export const getCart = (token: string) => api<Cart>("/cart", { token });
export const addToCart = (token: string, productId: string, quantity: number) =>
  api<Cart>("/cart/items", {
    method: "POST",
    token,
    body: { productId, quantity },
  });
