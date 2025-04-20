// 分类
export interface Category {
  id?: string;
  categoryId?: string;  // 后端返回的字段
  name: string;
  description: string;
}

// 产品
export interface Product {
  id?: string;
  productId?: string;  // 后端可能使用productId
  categoryId?: string;
  name: string;
  description: string;
}

// 具体商品
export interface Item {
  id?: string;
  itemId?: string;  // 后端可能使用itemId
  productId: string;
  listPrice: number;
  unitCost: number;
  supplierId: number;
  status: string;
  attribute1?: string;
  attribute2?: string;
  attribute3?: string;
  attribute4?: string;
  attribute5?: string;
  quantity: number;
  image?: string;  // 添加可选的image属性
} 