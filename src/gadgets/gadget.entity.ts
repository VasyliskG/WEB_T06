export interface GadgetEntity {
  id: string;
  title: string;
  slug: string;
  price: number;
  warrantyMonths: number;
  cpu: string;
  ramGb: number;
  stock: number;
  description?: string;
}
