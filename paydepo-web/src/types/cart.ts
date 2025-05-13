import { Product } from './models';

export interface CartItemFromApi {
  id: string; 
  userId: string;
  productId: string;
  quantity: number;
  product: Product; 
}
