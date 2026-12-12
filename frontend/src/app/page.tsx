import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Bundle, Product } from "@/lib/types";

export default async function Home() {
  const [] = await Promise.all([
    api<Product[]>("/products/most-bought", { next: { revalidate: 60 } }),
    api<Bundle[]>("/bundles", { next: { revalidate: 60 } }),
    getUser(),
  ]);
  return <>Home</>;
}
