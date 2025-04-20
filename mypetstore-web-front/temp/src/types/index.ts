export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl?: string;
}

export interface Item {
  id: string;
  productId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartItem {
  item: Item;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
} 