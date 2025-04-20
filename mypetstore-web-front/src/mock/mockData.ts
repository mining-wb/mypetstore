export const mockProducts = [
  {
    id: 'FI-SW-01',
    name: 'Angelfish',
    description: 'Salt Water fish from Australia',
    categoryId: 'FISH',
    price: 16.50,
    image: '/images/fish1.gif'
  },
  {
    id: 'K9-BD-01',
    name: 'Bulldog',
    description: 'Friendly dog from England',
    categoryId: 'DOGS',
    price: 78.50,
    image: '/images/dog1.gif'
  },
  {
    id: 'RP-SN-01',
    name: 'Rattlesnake',
    description: 'Doubles as a watch dog',
    categoryId: 'REPTILES',
    price: 18.50,
    image: '/images/snake1.gif'
  },
  {
    id: 'AV-CB-01',
    name: 'Amazon Parrot',
    description: 'Great companion for up to 75 years',
    categoryId: 'BIRDS',
    price: 193.50,
    image: '/images/bird1.gif'
  }
];

export const mockItems = [
  {
    id: 'EST-1',
    productId: 'FI-SW-01',
    name: 'Large Angelfish',
    description: 'Large saltwater Angelfish',
    categoryId: 'FISH',
    price: 16.50,
    image: '/images/fish1.gif'
  },
  {
    id: 'EST-2',
    productId: 'FI-SW-01',
    name: 'Small Angelfish',
    description: 'Small saltwater Angelfish',
    categoryId: 'FISH',
    price: 16.50,
    image: '/images/fish1.gif'
  },
  {
    id: 'EST-3',
    productId: 'K9-BD-01',
    name: 'Male Adult Bulldog',
    description: 'Male adult Bulldog',
    categoryId: 'DOGS',
    price: 78.50,
    image: '/images/dog1.gif'
  },
  {
    id: 'EST-4',
    productId: 'K9-BD-01',
    name: 'Female Adult Bulldog',
    description: 'Female adult Bulldog',
    categoryId: 'DOGS',
    price: 78.50,
    image: '/images/dog1.gif'
  },
  {
    id: 'EST-5',
    productId: 'RP-SN-01',
    name: 'Adult Male Rattlesnake',
    description: 'Venomous Rattlesnake',
    categoryId: 'REPTILES',
    price: 18.50,
    image: '/images/snake1.gif'
  },
  {
    id: 'EST-6',
    productId: 'AV-CB-01',
    name: 'Adult Male Amazon Parrot',
    description: 'Adult Male Amazon Parrot',
    categoryId: 'BIRDS',
    price: 193.50,
    image: '/images/bird1.gif'
  },
  {
    id: 'AV-SB-02',
    productId: 'AV-SB-02',
    name: 'Adult Female Finch',
    description: 'Adult Female Finch',
    categoryId: 'BIRDS',
    price: 193.50,
    image: '/images/bird2.gif'
  }
];

export interface User {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
}

export const mockUsers: User[] = [
  {
    username: 'admin',
    password: 'admin',
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    status: 'OK',
    address1: '901 San Antonio Road',
    address2: 'MS UCUP02-206',
    city: 'Palo Alto',
    state: 'CA',
    zip: '94303',
    country: 'USA',
    phone: '555-555-5555'
  },
  {
    username: 'test',
    password: 'test',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    status: 'OK'
  }
];

export interface CartItem {
  itemId: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  inStock: boolean;
  image?: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  total: number;
}

// 购物车数据存储在 localStorage 中
export const getCart = (userId: string): Cart => {
  const cartData = localStorage.getItem(`cart_${userId}`);
  if (cartData) {
    return JSON.parse(cartData);
  }
  return {
    userId,
    items: [],
    total: 0
  };
};

export const saveCart = (cart: Cart) => {
  localStorage.setItem(`cart_${cart.userId}`, JSON.stringify(cart));
};

// 模拟登录函数
export const mockLogin = (username: string, password: string): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = mockUsers.find(u => u.username === username && u.password === password);
      if (user) {
        // 不返回密码
        const { password: _, ...userWithoutPassword } = user;
        resolve(userWithoutPassword as User);
      } else {
        resolve(null);
      }
    }, 500); // 模拟网络延迟
  });
};

// 模拟注册函数
export const mockRegister = (userData: User): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 检查用户名是否已存在
      if (mockUsers.some(u => u.username === userData.username)) {
        resolve(null);
      } else {
        mockUsers.push(userData);
        const { password: _, ...userWithoutPassword } = userData;
        resolve(userWithoutPassword as User);
      }
    }, 500);
  });
};

// 模拟更新用户信息
export const mockUpdateUserInfo = (username: string, userData: Partial<User>): Promise<User | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const userIndex = mockUsers.findIndex(u => u.username === username);
      if (userIndex !== -1) {
        // 更新用户信息，但保持原有的用户名和密码不变
        const oldUser = mockUsers[userIndex];
        const updatedUser = {
          ...oldUser,
          ...userData,
          username: oldUser.username, // 保持原用户名
          password: oldUser.password, // 保持原密码
        };
        mockUsers[userIndex] = updatedUser;
        
        // 不返回密码
        const { password: _, ...userWithoutPassword } = updatedUser;
        resolve(userWithoutPassword as User);
      } else {
        resolve(null);
      }
    }, 500);
  });
};

export interface OrderItem {
  itemId: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Order {
  id: string;
  userId: string;
  orderDate: string;
  shipToFirstName: string;
  shipToLastName: string;
  shipAddress1: string;
  shipAddress2?: string;
  shipCity: string;
  shipState: string;
  shipZip: string;
  shipCountry: string;
  billToFirstName: string;
  billToLastName: string;
  billAddress1: string;
  billAddress2?: string;
  billCity: string;
  billState: string;
  billZip: string;
  billCountry: string;
  courier: string;
  totalPrice: number;
  creditCard: string;
  expiryDate: string;
  cardType: string;
  locale: string;
  status: string;
  items: OrderItem[];
}

export const mockOrders: Order[] = [];

// 模拟创建订单
export const mockCreateOrder = (orderData: Omit<Order, 'id' | 'orderDate' | 'status'>): Promise<Order> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newOrder: Order = {
        ...orderData,
        id: `ORDER-${Date.now()}`,
        orderDate: new Date().toISOString(),
        status: 'PENDING'
      };
      mockOrders.push(newOrder);
      resolve(newOrder);
    }, 500);
  });
};

// 模拟获取用户订单列表
export const mockGetUserOrders = (userId: string): Promise<Order[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const userOrders = mockOrders.filter(order => order.userId === userId);
      resolve(userOrders);
    }, 500);
  });
};

// 模拟获取订单详情
export const mockGetOrder = (orderId: string): Promise<Order | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const order = mockOrders.find(order => order.id === orderId);
      resolve(order || null);
    }, 500);
  });
}; 