import { api } from "@/lib/api/client";
import { CategoryNode } from "@/lib/types";

export const getCategorieTree = () => api<CategoryNode[]>("/categories/tree");
p;
