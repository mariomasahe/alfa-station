export interface MenuItem {
  id: string
  name: string
  category: "makanan" | "minuman" | "snack" | "dessert"
  price: number
  description: string
  image: string
  imageWidth?: number
  imageHeight?: number
  available: boolean
  variants?: MenuVariant[]
}

export interface MenuVariant {
  id: string
  name: string
  priceModifier: number
}

export interface Order {
  id: string
  tableNumber: string
  items: OrderItem[]
  total: number
  status: "menunggu" | "diproses" | "siap" | "selesai"
  createdAt: string
  fromPsRental?: boolean
  payment?: Payment
}

export interface Payment {
  id: string
  method: "cash" | "qris" | "transfer"
  amount: number
  paidAt: string
  printReceipt: boolean
}

export interface OrderItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  variantId?: string
  variantName?: string
}

export interface PSUnit {
  id: string
  unitNumber: number
  name: string
  status: "available" | "occupied"
  startTime?: string
  duration?: number
  customerName?: string
  price?: number
  esp32Id?: string
}

export interface PSPackage {
  id: string
  name: string
  duration: number
  price: number
}

export interface Revenue {
  id: string
  amount: number
  source: "food" | "ps-rental"
  date: string
  orderId?: string
}

export interface ESP32Config {
  id: string
  unitNumber: number
  ipAddress: string
  name: string
  irCodes: {
    powerOn: string
    powerOff: string
  }
}

export interface DailyRevenue {
  date: string
  amount: number
}
