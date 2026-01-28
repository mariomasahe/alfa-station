import type { MenuItem, Order, PSUnit, PSPackage, Revenue, ESP32Config } from "./types"

// Daily Revenue Service - MUST BE EXPORTED
export const dailyRevenueService = {
  getTodayRevenue: (): number => {
    if (typeof window === "undefined") return 0
    const today = new Date().toDateString()
    const key = `daily_revenue_${today}`
    const stored = localStorage.getItem(key)
    return stored ? parseFloat(stored) : 0
  },
  addToToday: (amount: number, source: "food" | "ps-rental") => {
    if (typeof window === "undefined") return
    const today = new Date().toDateString()
    const key = `daily_revenue_${today}`
    const current = dailyRevenueService.getTodayRevenue()
    localStorage.setItem(key, (current + amount).toString())
  },
  getMonthlyRevenue: () => {
    if (typeof window === "undefined") return []
    const result = []
    const now = new Date()
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateStr = date.toDateString()
      const key = `daily_revenue_${dateStr}`
      const amount = localStorage.getItem(key)
      result.push({
        date: dateStr,
        amount: amount ? parseFloat(amount) : 0,
      })
    }
    return result
  },
  addRevenue: (data: { amount: number; source: "food" | "ps-rental"; paymentMethod?: string }) => {
    dailyRevenueService.addToToday(data.amount, data.source)
  },
  clearAll: () => {
    if (typeof window === "undefined") return
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith("daily_revenue_")) {
        localStorage.removeItem(key)
      }
    }
  },
}

const showOrderNotification = (order: Order) => {
  if (typeof window === "undefined") return
  if (!("Notification" in window)) return
  if (Notification.permission === "granted") {
    new Notification("Pesanan Baru!", {
      body: `Meja ${order.tableNumber} - ${order.items.length} item(s)`,
    })
  }
}

function getDefaultESP32Configs(): ESP32Config[] {
  return Array.from({ length: 13 }, (_, i) => ({
    id: `esp32-${i + 1}`,
    unitNumber: i + 1,
    ipAddress: `http://192.168.1.${100 + i}`,
    name: `PS Unit ${i + 1}`,
    irCodes: {
      powerOn: "0x20DF10EF",
      powerOff: "0x20DF10EF",
    },
  }))
}

// Menu Items
export const menuService = {
  getAll: (): MenuItem[] => {
    if (typeof window === "undefined") return []
    try {
      const items = localStorage.getItem("menu_items")
      return items ? JSON.parse(items) : getDefaultMenuItems()
    } catch {
      return getDefaultMenuItems()
    }
  },
  save: (items: MenuItem[]) => {
    localStorage.setItem("menu_items", JSON.stringify(items))
  },
  add: (item: MenuItem) => {
    const items = menuService.getAll()
    items.push(item)
    menuService.save(items)
  },
  create: (item: MenuItem) => {
    const items = menuService.getAll()
    items.push(item)
    menuService.save(items)
    return item
  },
  update: (id: string, updates: Partial<MenuItem>) => {
    const items = menuService.getAll()
    const index = items.findIndex((item) => item.id === id)
    if (index !== -1) {
      items[index] = { ...items[index], ...updates }
      menuService.save(items)
    }
  },
  delete: (id: string) => {
    const items = menuService.getAll().filter((item) => item.id !== id)
    menuService.save(items)
  },
}

// Orders
export const orderService = {
  getAll: (): Order[] => {
    if (typeof window === "undefined") return []
    try {
      const orders = localStorage.getItem("orders")
      return orders ? JSON.parse(orders) : []
    } catch {
      return []
    }
  },
  save: (orders: Order[]) => {
    localStorage.setItem("orders", JSON.stringify(orders))
  },
  add: (order: Order) => {
    const orders = orderService.getAll()
    orders.push(order)
    orderService.save(orders)
    
    // Add to today's revenue only
    dailyRevenueService.addToToday(order.total, "food")
    
    // Play notification sound and show notification
    playNotificationSound()
    showOrderNotification(order)
  },
  create: (order: Order) => {
    const orders = orderService.getAll()
    orders.push(order)
    orderService.save(orders)
    return order
  },
  update: (id: string, updates: Partial<Order>) => {
    const orders = orderService.getAll()
    const index = orders.findIndex((order) => order.id === id)
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updates }
      orderService.save(orders)
    }
  },
  clearHistory: () => {
    // Keep today's revenue but clear order history
    localStorage.setItem("orders", JSON.stringify([]))
  },
  getTodayOrders: (): Order[] => {
    const orders = orderService.getAll()
    const today = new Date().toDateString()
    return orders.filter((o) => new Date(o.createdAt).toDateString() === today)
  },
}

// PS Units
export const psService = {
  getAll: (): PSUnit[] => {
    if (typeof window === "undefined") return []
    try {
      const units = localStorage.getItem("ps_units")
      return units ? JSON.parse(units) : getDefaultPSUnits()
    } catch {
      return getDefaultPSUnits()
    }
  },
  save: (units: PSUnit[]) => {
    localStorage.setItem("ps_units", JSON.stringify(units))
  },
  update: (id: string, updates: Partial<PSUnit>) => {
    const units = psService.getAll()
    const index = units.findIndex((unit) => unit.id === id)
    if (index !== -1) {
      units[index] = { ...units[index], ...updates }
      psService.save(units)
    }
  },
}

// PS Packages
export const packageService = {
  getAll: (): PSPackage[] => {
    if (typeof window === "undefined") return []
    try {
      const packages = localStorage.getItem("ps_packages")
      return packages ? JSON.parse(packages) : getDefaultPackages()
    } catch {
      return getDefaultPackages()
    }
  },
  save: (packages: PSPackage[]) => {
    localStorage.setItem("ps_packages", JSON.stringify(packages))
  },
  add: (pkg: PSPackage) => {
    const packages = packageService.getAll()
    packages.push(pkg)
    packageService.save(packages)
  },
  delete: (id: string) => {
    const packages = packageService.getAll().filter((pkg) => pkg.id !== id)
    packageService.save(packages)
  },
}

// Revenue (Historical - for financial reports)
export const revenueService = {
  getAll: (): Revenue[] => {
    if (typeof window === "undefined") return []
    try {
      const revenue = localStorage.getItem("revenue_history")
      return revenue ? JSON.parse(revenue) : []
    } catch {
      return []
    }
  },
  save: (revenue: Revenue[]) => {
    localStorage.setItem("revenue_history", JSON.stringify(revenue))
  },
  add: (rev: Revenue) => {
    const revenue = revenueService.getAll()
    revenue.push(rev)
    revenueService.save(revenue)
  },
  deleteAll: () => {
    localStorage.setItem("revenue_history", JSON.stringify([]))
  },
}

// ESP32 Configuration
export const esp32Service = {
  getAll: () => {
    if (typeof window === "undefined") return []
    try {
      const configs = localStorage.getItem("esp32_configs")
      return configs ? JSON.parse(configs) : getDefaultESP32Configs()
    } catch {
      return getDefaultESP32Configs()
    }
  },
  save: (configs: any[]) => {
    localStorage.setItem("esp32_configs", JSON.stringify(configs))
  },
  update: (unitNumber: number, updates: any) => {
    const configs = esp32Service.getAll()
    const index = configs.findIndex((c: any) => c.unitNumber === unitNumber)
    if (index !== -1) {
      configs[index] = { ...configs[index], ...updates }
      esp32Service.save(configs)
    }
  },
  sendCommand: async (unitNumber: number, command: "powerOn" | "powerOff") => {
    const configs = esp32Service.getAll()
    const config = configs.find((c: any) => c.unitNumber === unitNumber)
    
    if (!config) {
      console.error(`[v0] ESP32 config not found for unit ${unitNumber}`)
      return false
    }
    
    try {
      const irCode = command === "powerOn" ? config.irCodes.powerOn : config.irCodes.powerOff
      console.log(`[v0] Sending ${command} (${irCode}) to ${config.ipAddress}`)
      
      const response = await fetch(`${config.ipAddress}/ir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: irCode }),
      })
      
      return response.ok
    } catch (error) {
      console.error(`[v0] Failed to send ${command} to unit ${unitNumber}:`, error)
      return false
    }
  },
}

// Settings
export const settingsService = {
  getNotificationSound: (): string => {
    if (typeof window === "undefined") return ""
    return localStorage.getItem("notification_sound") || ""
  },
  setNotificationSound: (url: string) => {
    localStorage.setItem("notification_sound", url)
  },
}

// Default Data
function getDefaultMenuItems(): MenuItem[] {
  return [
    {
      id: "1",
      name: "Indomie Rebus",
      category: "makanan",
      price: 7000,
      description: "Rasa Soto",
      image: "https://placehold.co/400x300?text=Indomie+Rebus+noodle+soup+with+garnish",
      available: true,
    },
    {
      id: "2",
      name: "Indomie Goreng",
      category: "makanan",
      price: 7000,
      description: "Indomie goreng",
      image: "https://placehold.co/400x300?text=Indomie+Goreng+fried+noodles+with+egg",
      available: true,
    },
    {
      id: "3",
      name: "French Fries",
      category: "snack",
      price: 18000,
      description: "Kentang goreng crispy dengan saus",
      image: "https://placehold.co/400x300?text=Crispy+golden+french+fries+with+sauce",
      available: true,
    },
    {
      id: "4",
      name: "Chicken Nugget",
      category: "snack",
      price: 18000,
      description: "6 pcs nugget ayam dengan saus",
      image: "https://placehold.co/400x300?text=Chicken+nuggets+with+lettuce+and+sauce",
      available: true,
    },
  ]
}

function getDefaultPSUnits(): PSUnit[] {
  return Array.from({ length: 13 }, (_, i) => ({
    id: `ps-${i + 1}`,
    unitNumber: i + 1,
    name: `Paket ${i + 1}`,
    status: "available",
    esp32Id: `esp32-unit-${i + 1}`,
  }))
}

function getDefaultPackages(): PSPackage[] {
  return [
    { id: "pkg-1", name: "Paket 1", duration: 1, price: 10000 },
    { id: "pkg-2", name: "Paket 2", duration: 2, price: 18000 },
    { id: "pkg-3", name: "Paket 3", duration: 3, price: 25000 },
  ]
}

function playNotificationSound() {
  if (typeof window === "undefined") return
  
  const soundUrl = settingsService.getNotificationSound()
  if (soundUrl) {
    const audio = new Audio(soundUrl)
    audio.play().catch(() => {
      console.log("[v0] Autoplay blocked - user interaction required")
    })
  }
}
