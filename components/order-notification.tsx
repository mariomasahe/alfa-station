"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, X } from "lucide-react"
import { Order } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"

export function OrderNotificationPopup() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const handleNewOrder = (event: any) => {
      const order = event.detail as Order
      setOrders((prev) => [...prev, order])

      // Auto-remove after 10 seconds
      setTimeout(() => {
        setOrders((prev) => prev.filter((o) => o.id !== order.id))
      }, 10000)
    }

    window.addEventListener("newOrder", handleNewOrder)
    return () => window.removeEventListener("newOrder", handleNewOrder)
  }, [])

  const removeOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId))
  }

  return (
    <div className="fixed top-4 right-4 z-[100] space-y-2 max-w-md">
      <AnimatePresence>
        {orders.map((order) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <Card className="bg-gradient-to-br from-green-900 to-green-800 border-green-500/50 shadow-2xl">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-500/20 rounded-full">
                      <Bell className="w-5 h-5 text-green-300 animate-pulse" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-lg">Pesanan Baru!</CardTitle>
                      <p className="text-green-200 text-sm">{order.tableNumber}</p>
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeOrder(order.id)}
                    className="text-white hover:bg-green-700/50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-green-100">
                      <span>
                        {item.quantity}x {item.name}
                        {item.variantName && (
                          <Badge variant="outline" className="ml-2 text-xs border-green-400 text-green-300">
                            {item.variantName}
                          </Badge>
                        )}
                      </span>
                      <span className="font-semibold">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <p className="text-xs text-green-300">+{order.items.length - 3} item lainnya</p>
                  )}
                </div>
                <div className="border-t border-green-500/30 pt-2 flex justify-between">
                  <span className="text-white font-bold">Total</span>
                  <span className="text-white font-bold text-lg">Rp {order.total.toLocaleString("id-ID")}</span>
                </div>
                <p className="text-xs text-green-300">{new Date(order.createdAt).toLocaleTimeString("id-ID")}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
