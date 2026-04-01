
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isActive: boolean;
  isPromo?: boolean;
  promoPrice?: number;
}

export interface Category {
  id: string;
  name: string;
  image?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface CustomerData {
  fullName: string;
  phone: string;
  email: string;
  street: string;
  number: string;
  city: string;
  zipCode: string;
  reference: string;
  birthday: string; // Dia e Mês
  instructions: string;
}

export interface AppSettings {
  zelleInfo: string;
  venmoInfo: string;
  whatsappNumber: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customer: CustomerData;
  total: number;
  timestamp: number;
}
