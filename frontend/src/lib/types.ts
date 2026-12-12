export type Product = {
  id: string;
  name: string;
  price: number; // in cents
  imageUrl: string;
  category: "Electronics" | "Toys" | "Pets" | "Office" | "Kitchen" | "Home";
};

export type Bundle = {
  id: string;
  total: number;
  products: [Product, Product];
};
