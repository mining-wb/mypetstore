import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import { useAuth } from './AuthContext';
import { cartApi } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface CartItem {
  itemId?: string;  // 后端可能不返回itemId
  productId?: string;  // 后端可能不返回productId
  name: string;
  quantity: number;
  price: number;
  inStock?: boolean;  // 后端可能不返回inStock
  image?: string;
  totalPrice?: number; // 后端可能返回总价
}

interface Cart {
  userId: string;
  items: CartItem[];
  total: number;
}

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: () => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// 处理商品图片URL
const processImageUrl = (imageUrl: string | undefined): string | undefined => {
  if (!imageUrl) return undefined;
  
  // 检查是否是HTML标签中的图片
  const imageTagRegex = /<image\s+src=["']([^"']+)["'][^>]*>/i;
  const imgTagRegex = /<img\s+src=["']([^"']+)["'][^>]*>/i;
  
  const imageMatch = imageUrl.match(imageTagRegex) || imageUrl.match(imgTagRegex);
  
  if (imageMatch && imageMatch[1]) {
    return imageMatch[1];
  }
  
  return imageUrl;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>({
    userId: '',
    items: [],
    total: 0
  });
  const [loading, setLoading] = useState(false);

  // 当用户登录状态改变时，加载对应的购物车
  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      // 未登录时设置空购物车
      setCart({
        userId: '',
        items: [],
        total: 0
      });
    }
  }, [user]);

  const loadCart = async () => {
    if (!user) {
      console.log('用户未登录，无法加载购物车');
      return;
    }

    try {
      setLoading(true);
      // 用户名已在API调用中通过请求头传递
      const response = await cartApi.getCart();
      
      // 检查响应数据是否存在且有效
      if (response && response.data) {
        // 后端返回的是List<CartItem>，我们需要将其转换为前端的Cart对象格式
        const items = Array.isArray(response.data) ? response.data : [];
        
        // 处理每个商品的图片URL
        const processedItems = items.map(item => ({
          ...item,
          image: processImageUrl(item.image)
        }));
        
        // 计算购物车总价
        const total = processedItems.reduce((sum, item) => {
          const itemPrice = typeof item.price === 'number' ? item.price : 0;
          const quantity = typeof item.quantity === 'number' ? item.quantity : 0;
          return sum + (itemPrice * quantity);
        }, 0);
        
        // 设置购物车数据
        setCart({
          userId: user.username || '',
          items: processedItems,
          total: total
        });
        
        console.log('购物车数据加载成功:', { items: processedItems, total });
      } else {
        console.error('购物车数据格式异常:', response);
        // 设置空购物车
        setCart({
          userId: user.username || '',
          items: [],
          total: 0
        });
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      message.error('加载购物车失败');
      // 设置空购物车
      setCart({
        userId: user.username || '',
        items: [],
        total: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (item: Omit<CartItem, 'quantity'>) => {
    if (!user) {
      message.error('请先登录！');
      return;
    }

    // 检查必要的参数
    if (!item.itemId) {
      console.error('添加到购物车失败: 缺少itemId', item);
      message.error('添加到购物车失败: 商品ID无效');
      return;
    }

    // 处理图片URL
    const processedItem = {
      ...item,
      image: processImageUrl(item.image)
    };

    try {
      setLoading(true);
      console.log('正在添加商品到购物车:', processedItem);
      
      // 重试机制
      let retryCount = 0;
      const maxRetries = 2;
      let success = false;
      
      while (retryCount <= maxRetries && !success) {
        try {
          // 用户名在API调用中通过请求头传递
          await cartApi.addItem(processedItem.itemId);
          success = true;
        } catch (error) {
          console.error(`添加商品到购物车失败 (尝试 ${retryCount + 1}/${maxRetries + 1}):`, error);
          retryCount++;
          if (retryCount > maxRetries) throw error;
          // 短暂延迟后重试
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      await loadCart();
      message.success('已添加到购物车！');
      
      // 添加成功后导航到购物车页面
      navigate('/cart');
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      
      // 尝试添加更多诊断信息
      if (error.response) {
        console.error('错误状态码:', error.response.status);
        console.error('错误响应数据:', error.response.data);
      }
      
      message.error('添加到购物车失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!cart || !user) {
      message.error('请先登录！');
      return;
    }

    try {
      setLoading(true);
      // 用户名在API调用中通过请求头传递
      await cartApi.removeItem(itemId);
      await loadCart();
      message.success('商品已从购物车移除！');
    } catch (error) {
      console.error('Failed to remove item from cart:', error);
      message.error('移除商品失败');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!cart || !user) {
      message.error('请先登录！');
      return;
    }

    if (quantity < 1) {
      removeFromCart(itemId);
      return;
    }

    try {
      // 不设置全局loading状态，避免触发整个页面刷新
      // setLoading(true);
      
      // 先本地更新购物车数据，提供即时反馈
      if (cart && cart.items) {
        const updatedItems = cart.items.map(item => {
          if (item.itemId === itemId) {
            // 创建新对象以避免直接修改状态
            return { ...item, quantity: quantity };
          }
          return item;
        });
        
        // 更新总价格
        const newTotal = updatedItems.reduce((sum, item) => {
          const itemPrice = typeof item.price === 'number' ? item.price : 0;
          const itemQuantity = typeof item.quantity === 'number' ? item.quantity : 0;
          return sum + (itemPrice * itemQuantity);
        }, 0);
        
        // 更新本地状态
        setCart({
          ...cart,
          items: updatedItems,
          total: newTotal
        });
      }
      
      // 然后发送API请求但不等待完成
      cartApi.updateItemQuantity(itemId, quantity)
        .then(() => {
          console.log(`商品 ${itemId} 数量已更新为 ${quantity}`);
        })
        .catch(error => {
          console.error('更新购物车数量失败:', error);
          message.error('更新数量失败，请重试');
          // 发生错误时重新加载购物车，但不设置loading状态
          loadCart();
        });
    } catch (error) {
      console.error('Failed to update item quantity:', error);
      message.error('更新数量失败');
      // 移除这里的setLoading
    }
  };

  const clearCart = async () => {
    if (!user) {
      message.error('请先登录！');
      return;
    }
    
    try {
      setLoading(true);
      // 用户名在API调用中通过请求头传递
      await cartApi.deleteCart();
      setCart({
        userId: user.username,
        items: [],
        total: 0,
      });
      message.success('购物车已清空！');
    } catch (error) {
      console.error('Failed to clear cart:', error);
      message.error('清空购物车失败');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = (items: CartItem[]): number => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const checkout = async (): Promise<boolean> => {
    if (!cart || !user) return false;

    try {
      setLoading(true);
      // 这里应该调用创建订单的 API
      // const response = await orderApi.createOrder({ ...cart });
      // if (response.data) {
      //   clearCart();
      //   return true;
      // }
      return false;
    } catch (error) {
      console.error('Checkout failed:', error);
      message.error('结算失败，请重试！');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    cart,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    checkout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}; 