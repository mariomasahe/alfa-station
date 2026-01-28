import type { Revenue } from "./types"

// Daily Revenue (Auto-reset at midnight)
export const dailyRevenueService = {
  getToday: (): number => {
    if (typeof window === "undefined") return 0
    try {
      const data = localStorage.getItem("daily_revenue")
      if (!data) return 0
      
      const { date, amount } = JSON.parse(data)
      const savedDate = new Date(date).toDateString()
      const today = new Date().toDateString()
      
      // Reset if it's a new day
      if (savedDate !== today) {
        // Save to history before resetting
        if (amount > 0) {
          const revenue: Revenue = {
            id: crypto.randomUUID(),
            amount,
            source: "food",
            date,
          }
          // Save to revenue history
          const history = localStorage.getItem("revenue_history")
          const revenueHistory = history ? JSON.parse(history) : []
          revenueHistory.push(revenue)
          localStorage.setItem("revenue_history", JSON.stringify(revenueHistory))
        }
        dailyRevenueService.reset()
        return 0
      }
      
      return amount || 0
    } catch {
      return 0
    }
  },
  addToToday: (amount: number, source: "food" | "ps-rental") => {
    const current = dailyRevenueService.getToday()
    const newAmount = current + amount
    localStorage.setItem(
      "daily_revenue",
      JSON.stringify({
        date: new Date().toISOString(),
        amount: newAmount,
      })
    )
  },
  reset: () => {
    localStorage.setItem(
      "daily_revenue",
      JSON.stringify({
        date: new Date().toISOString(),
        amount: 0,
      })
    )
  },
}

// Auto-cleanup at midnight - Initialize only on client side
let midnightCheckInitialized = false

export const initializeMidnightCheck = () => {
  if (typeof window === "undefined" || midnightCheckInitialized) return
  
  midnightCheckInitialized = true
  
  const checkMidnight = () => {
    const now = new Date()
    if (now.getHours() === 0 && now.getMinutes() === 0) {
      // It's midnight, trigger daily revenue check (which auto-resets)
      dailyRevenueService.getToday()
    }
  }
  
  // Check every minute
  setInterval(checkMidnight, 60000)
}
