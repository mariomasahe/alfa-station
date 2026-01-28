"use client"

import { useEffect, useState } from "react"

export function useStorage() {
  const [isClient, setIsClient] = useState(false)
  const [services, setServices] = useState<any>(null)

  useEffect(() => {
    setIsClient(true)
    // Dynamically import services only on client side
    import("@/lib/storage").then(({ orderService, dailyRevenueService, menuService }) => {
      setServices({ orderService, dailyRevenueService, menuService })
    })
    import("@/lib/dailyRevenueService").then(({ initializeMidnightCheck }) => {
      initializeMidnightCheck()
    })
  }, [])

  // Return mock services until client-side services are loaded
  if (!isClient || !services) {
    return {
      orderService: {
        getAll: () => [],
        save: () => {},
        add: () => {},
        create: () => {},
        update: () => {},
        clearHistory: () => {},
        getTodayOrders: () => [],
      },
      dailyRevenueService: {
        getTodayRevenue: () => 0,
        addToToday: () => {},
        getMonthlyRevenue: () => [],
        addRevenue: () => {},
        clearAll: () => {},
      },
      menuService: {
        getAll: () => [],
        save: () => {},
        add: () => {},
        create: () => {},
        update: () => {},
        delete: () => {},
      },
    }
  }

  return services
}
