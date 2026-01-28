"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { CreditCard, Wallet, QrCode, Printer, Receipt } from "lucide-react"
import { Order } from "@/lib/types"
import { Card } from "@/components/ui/card"
import type { CheckedState } from "@radix-ui/react-checkbox"

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orders: Order[]
  tableNumber: string
  onPaymentComplete: (method: "cash" | "qris" | "transfer", printReceipt: boolean) => void
}

export function PaymentDialog({ open, onOpenChange, orders, tableNumber, onPaymentComplete }: PaymentDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris" | "transfer">("cash")
  const [printReceipt, setPrintReceipt] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  const totalAmount = orders.reduce((sum, order) => sum + order.total, 0)

  const handlePayment = () => {
    setIsProcessing(true)
    setTimeout(() => {
      onPaymentComplete(paymentMethod, printReceipt)
      setIsProcessing(false)
      onOpenChange(false)
    }, 1000)
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "cash":
        return <Wallet className="w-5 h-5" />
      case "qris":
        return <QrCode className="w-5 h-5" />
      case "transfer":
        return <CreditCard className="w-5 h-5" />
    }
  }

  const getPaymentMethodName = (method: string) => {
    switch (method) {
      case "cash":
        return "Tunai (Cash)"
      case "qris":
        return "QRIS"
      case "transfer":
        return "Transfer Bank"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-950 border-white/10 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Receipt className="w-6 h-6 text-green-400" />
            Pembayaran {tableNumber}
          </DialogTitle>
          <DialogDescription>Pilih metode pembayaran dan selesaikan transaksi</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Order Summary */}
          <Card className="bg-gray-900/50 border-white/10 p-4">
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium mb-3">Ringkasan Pesanan</p>
              {orders.map((order, idx) => (
                <div key={order.id} className="space-y-1">
                  {order.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="flex justify-between text-sm">
                      <span className="text-gray-400">
                        {item.quantity}x {item.name}
                        {item.variantName && <span className="text-xs text-gray-500"> ({item.variantName})</span>}
                      </span>
                      <span>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                    </div>
                  ))}
                </div>
              ))}
              <div className="border-t border-white/10 pt-3 mt-3 flex justify-between font-bold text-lg">
                <span className="text-green-400">Total Bayar</span>
                <span className="text-green-400">Rp {totalAmount.toLocaleString("id-ID")}</span>
              </div>
            </div>
          </Card>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Metode Pembayaran</Label>
            <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as any)}>
              <div className="space-y-2">
                <label
                  htmlFor="cash"
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    paymentMethod === "cash"
                      ? "border-green-500 bg-green-500/10"
                      : "border-white/10 bg-gray-900/50 hover:border-white/20"
                  }`}
                >
                  <RadioGroupItem value="cash" id="cash" />
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-green-500/20">
                      <Wallet className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium">Tunai (Cash)</p>
                      <p className="text-xs text-gray-500">Pembayaran langsung dengan uang tunai</p>
                    </div>
                  </div>
                </label>

                <label
                  htmlFor="qris"
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    paymentMethod === "qris"
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-white/10 bg-gray-900/50 hover:border-white/20"
                  }`}
                >
                  <RadioGroupItem value="qris" id="qris" />
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-blue-500/20">
                      <QrCode className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium">QRIS</p>
                      <p className="text-xs text-gray-500">Scan QR untuk pembayaran digital</p>
                    </div>
                  </div>
                </label>

                <label
                  htmlFor="transfer"
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    paymentMethod === "transfer"
                      ? "border-purple-500 bg-purple-500/10"
                      : "border-white/10 bg-gray-900/50 hover:border-white/20"
                  }`}
                >
                  <RadioGroupItem value="transfer" id="transfer" />
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-purple-500/20">
                      <CreditCard className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="font-medium">Transfer Bank</p>
                      <p className="text-xs text-gray-500">Transfer ke rekening toko</p>
                    </div>
                  </div>
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Print Receipt Option */}
          <div className="flex items-center space-x-3 p-4 rounded-lg border border-white/10 bg-gray-900/50">
            <Checkbox id="print" checked={printReceipt} onCheckedChange={(checked: CheckedState) => setPrintReceipt(checked === true)} />
            <div className="flex items-center gap-2 flex-1">
              <Printer className="w-4 h-4 text-gray-400" />
              <label htmlFor="print" className="text-sm font-medium cursor-pointer">
                Cetak nota pembayaran
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing} className="bg-transparent border-white/20">
            Batal
          </Button>
          <Button onClick={handlePayment} disabled={isProcessing} className="bg-green-500 hover:bg-green-600 min-w-[120px]">
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Proses...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Receipt className="w-4 h-4" />
                Bayar
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
