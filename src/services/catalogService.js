/**
 * The only place the UI gets catalogue data from. To move to Supabase, replace the
 * body with e.g. `supabase.from('products').select('*')` and keep the return shape.
 */
import { PRODUCTS } from '../data/products.js';

export async function listProducts() {
  return PRODUCTS;
}
