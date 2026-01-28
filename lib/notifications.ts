import type { Order } from "./types"

export function showOrderNotification(order: Order) {
  if (typeof window === "undefined") return
  
  // Trigger custom event for notification popup
  const event = new CustomEvent("newOrder", { detail: order })
  window.dispatchEvent(event)
  
  // Browser notification if permitted
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Pesanan Baru!", {
      body: `${order.tableNumber} - Rp ${order.total.toLocaleString("id-ID")}`,
      icon: "/icon.png",
    })
  }
}
