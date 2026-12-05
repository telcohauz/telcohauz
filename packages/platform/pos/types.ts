export type Item = {
  id: string;
  shop: string;
  sku: string;
  barcode: string;
  name: string;
  price: number;
  qty: number;
};
export type Job = { id: string; shop: string; device: string; issue: string; status: string };
export type AssignedShop = { id: string; name: string; role: string };
export type MobileSession = { accessToken: string; userId: string; shops: AssignedShop[] };
