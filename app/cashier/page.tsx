"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { 
  Search, ArrowLeft, ShoppingBag, TrendingUp, CreditCard, 
  Banknote, Plus, Utensils, Gamepad2, Settings, ImageIcon, X
} from "lucide-react"
import { orderService, dailyRevenueService, menuService } from "@/lib/storage"
import { Order, MenuItem, MenuVariant } from "@/lib/types"
import { printerService } from "@/lib/printer"
import { initializeMidnightCheck } from "@/lib/dailyRevenueService"
import Link from "next/link"

export default function CashierPage() {
  const [isMounted, setIsMounted] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState("")
  const [selectedOrders, setSelectedOrders] = useState<Order[]>([])
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  
  // Menu Management
  const [menuDialogOpen, setMenuDialogOpen] = useState(false)
  const [variants, setVariants] = useState<MenuVariant[]>([])
  const [formData, setFormData] = useState({
    name: "",
    category: "makanan" as MenuItem["category"],
    price: "",
    description: "",
    image: "",
    imageWidth: "400",
    imageHeight: "300",
    available: true,
  })

  const [newMenuName, setNewMenuName] = useState("")
  const [newMenuPrice, setNewMenuPrice] = useState("")
  const [newMenuCategory, setNewMenuCategory] = useState("makanan")
  const [newMenuDescription, setNewMenuDescription] = useState("")

  const [todayRevenue, setTodayRevenue] = useState(0)

  useEffect(() => {
    setIsMounted(true)
    initializeMidnightCheck()
    setTodayRevenue(dailyRevenueService.getTodayRevenue())
    loadOrders()
    const interval = setInterval(loadOrders, 2000)
    return () => clearInterval(interval)
  }, [])

  const loadOrders = () => {
    setOrders(orderService.getAll().filter(o => !o.payment))
  }

  const confirmOrder = async (orderId: string) => {
    orderService.update(orderId, { status: "diproses" })
    loadOrders()
  }

  if (!isMounted) {
    return null
  }

  const handlePayment = async (method: "cash" | "qris" | "transfer") => {
    if (selectedOrders.length === 0) return

    const payment = {
      id: crypto.randomUUID(),
      method,
      amount: selectedOrders.reduce((sum, o) => sum + o.total, 0),
      paidAt: new Date().toISOString(),
      printReceipt: true,
    }

    // Update all selected orders
    for (const order of selectedOrders) {
      orderService.update(order.id, { 
        payment,
        status: "selesai"
      })
      
      // Add to daily revenue
      dailyRevenueService.addRevenue({
        amount: order.total,
        source: "food",
        paymentMethod: method,
      })
    }

    // Auto print receipt
    await printerService.printReceipt({
      tableNumber: selectedOrders[0].tableNumber,
      orders: selectedOrders,
      payment,
    })

    setSelectedOrders([])
    setPaymentDialogOpen(false)
    loadOrders()
  }

  const addVariant = () => {
    const newVariant: MenuVariant = {
      id: crypto.randomUUID(),
      name: "",
      priceModifier: 0,
    }
    setVariants([...variants, newVariant])
  }

  const updateVariant = (id: string, updates: Partial<MenuVariant>) => {
    setVariants(variants.map((v) => (v.id === id ? { ...v, ...updates } : v)))
  }

  const removeVariant = (id: string) => {
    setVariants(variants.filter((v) => v.id !== id))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setFormData({ ...formData, image: url })
    }
  }

  const handleAddMenu = () => {
    if (!formData.name || !formData.price) return

    const newMenu: MenuItem = {
      id: crypto.randomUUID(),
      name: formData.name,
      category: formData.category,
      price: parseInt(formData.price),
      description: formData.description,
      image: formData.image || `https://placehold.co/${formData.imageWidth}x${formData.imageHeight}?text=${encodeURIComponent(formData.name)}`,
      imageWidth: parseInt(formData.imageWidth),
      imageHeight: parseInt(formData.imageHeight),
      available: formData.available,
      variants: variants.filter((v) => v.name.trim() !== ""),
    }

    menuService.create(newMenu)

    // Reset form
    setFormData({
      name: "",
      category: "makanan",
      price: "",
      description: "",
      image: "",
      imageWidth: "400",
      imageHeight: "300",
      available: true,
    })
    setVariants([])
    setMenuDialogOpen(false)
  }

  const todayOrders = orders.filter((o) => {
    const date = new Date(o.createdAt)
    const today = new Date()
    return date.toDateString() === today.toDateString()
  })

  const pendingOrders = todayOrders.filter(o => o.status === "menunggu")
  const confirmedOrders = todayOrders.filter(o => o.status === "diproses")

  const filteredOrders = orders.filter((order) =>
    order.tableNumber.toLowerCase().includes(search.toLowerCase())
  )

  const ordersByTable = filteredOrders.reduce((acc, order) => {
    if (!acc[order.tableNumber]) {
      acc[order.tableNumber] = []
    }
    acc[order.tableNumber].push(order)
    return acc
  }, {} as Record<string, Order[]>)

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="hover:bg-white/10 text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-8 h-8 text-white" />
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">Kasir System</h1>
                  <div className="flex items-center gap-2 text-xs text-white/60">
                    <TrendingUp className="w-3 h-3" />
                    <span>Rp {todayRevenue.toLocaleString("id-ID")} hari ini</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quick Access */}
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => setMenuDialogOpen(true)}
                variant="outline" 
                className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Menu
              </Button>
              <Link href="/ps-rental">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                  <Gamepad2 className="w-4 h-4 mr-2" />
                  PS Rental
                </Button>
              </Link>
              <Link href="/admin">
                <Button variant="ghost" size="icon" className="hover:bg-white/10 text-white">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 relative z-10">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="glass border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Utensils className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Pesanan Baru</p>
                  <p className="text-3xl font-bold text-white">{pendingOrders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Dikonfirmasi</p>
                  <p className="text-3xl font-bold text-white">{confirmedOrders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <Input
              placeholder="Cari meja..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 glass border-white/20 h-12 text-base text-white placeholder:text-white/40"
            />
          </div>
        </div>

        {/* Orders by Table */}
        <div className="space-y-4">
          {Object.entries(ordersByTable).map(([tableNumber, tableOrders]) => {
            const totalAmount = tableOrders.reduce((sum, o) => sum + o.total, 0)
            const isSelected = selectedOrders.some(o => o.tableNumber === tableNumber)

            return (
              <Card key={tableNumber} className={`glass-strong border-white/10 transition-all ${isSelected ? 'border-green-500/50 bg-green-500/5' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-xl text-white">{tableNumber}</h3>
                      <p className="text-sm text-white/60">
                        {tableOrders.length} pesanan • Rp {totalAmount.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {tableOrders.some(o => o.status === "menunggu") && (
                        <Button
                          onClick={() => {
                            tableOrders.forEach(o => {
                              if (o.status === "menunggu") confirmOrder(o.id)
                            })
                          }}
                          size="sm"
                          className="bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30"
                        >
                          Konfirmasi
                        </Button>
                      )}
                      {tableOrders.every(o => o.status === "diproses") && (
                        <Button
                          onClick={() => {
                            setSelectedOrders(tableOrders)
                            setPaymentDialogOpen(true)
                          }}
                          size="sm"
                          className="bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Bayar
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Order Items - Scrollable */}
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                    {tableOrders.map(order => (
                      <div key={order.id} className="glass p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={order.status === "menunggu" ? "bg-yellow-500/20 text-yellow-400" : "bg-blue-500/20 text-blue-400"}>
                            {order.status}
                          </Badge>
                          <span className="text-xs text-white/60">
                            {new Date(order.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm text-white/80">
                              <span>
                                {item.quantity}x {item.name}
                                {item.variantName && <span className="text-white/40"> ({item.variantName})</span>}
                              </span>
                              <span className="font-mono text-white">Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {Object.keys(ordersByTable).length === 0 && (
            <Card className="glass border-white/10">
              <CardContent className="py-16 text-center">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-white/20" />
                <p className="text-white/60">Belum ada pesanan</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Menu Dialog */}
      <Dialog open={menuDialogOpen} onOpenChange={setMenuDialogOpen}>
        <DialogContent className="glass-strong border-white/20 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl text-white">Tambah Menu Baru</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white/80">Nama Menu</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nasi Goreng Spesial"
                  className="glass border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category" className="text-white/80">Kategori</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: MenuItem["category"]) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger id="category" className="glass border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-strong border-white/20">
                    <SelectItem value="makanan">Makanan</SelectItem>
                    <SelectItem value="minuman">Minuman</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-white/80">Harga Dasar (Rp)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="15000"
                className="glass border-white/20 text-white placeholder:text-white/40"
              />
              <p className="text-xs text-white/40">Harga dasar (varian akan menambah dari harga ini)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-white/80">Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Deskripsi menu..."
                className="glass border-white/20 text-white placeholder:text-white/40"
                rows={3}
              />
            </div>

            {/* Image Section */}
            <div className="space-y-4 p-4 glass rounded-lg border border-white/10">
              <Label className="text-base text-white">Gambar Menu</Label>
              
              <div className="space-y-2">
                <Label htmlFor="image-file" className="cursor-pointer">
                  <div className="flex items-center gap-2 p-3 glass hover:bg-white/10 rounded-lg border border-white/10 transition-colors">
                    <ImageIcon className="w-5 h-5" />
                    <span className="text-white/80">Upload Gambar</span>
                  </div>
                </Label>
                <Input
                  id="image-file"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image" className="text-white/80">URL Gambar</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="glass border-white/20 text-white placeholder:text-white/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="imageWidth" className="text-white/80">Lebar (px)</Label>
                  <Input
                    id="imageWidth"
                    type="number"
                    value={formData.imageWidth}
                    onChange={(e) => setFormData({ ...formData, imageWidth: e.target.value })}
                    placeholder="400"
                    className="glass border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="imageHeight" className="text-white/80">Tinggi (px)</Label>
                  <Input
                    id="imageHeight"
                    type="number"
                    value={formData.imageHeight}
                    onChange={(e) => setFormData({ ...formData, imageHeight: e.target.value })}
                    placeholder="300"
                    className="glass border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>

              {formData.image && (
                <div className="aspect-video rounded-lg overflow-hidden glass">
                  <img
                    src={formData.image || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Variants Section */}
            <div className="space-y-4 p-4 glass rounded-lg border border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base text-white">Varian / Rasa / Ukuran</Label>
                  <p className="text-xs text-white/40 mt-1">Tambahkan pilihan varian (opsional)</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addVariant}
                  className="border-white/20 bg-transparent text-white hover:bg-white/10"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Varian
                </Button>
              </div>

              {variants.length > 0 && (
                <div className="space-y-3">
                  {variants.map((variant) => (
                    <div
                      key={variant.id}
                      className="flex items-center gap-3 p-3 glass rounded-lg"
                    >
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <Input
                          placeholder="Nama (misal: Pedas, Besar)"
                          value={variant.name}
                          onChange={(e) =>
                            updateVariant(variant.id, { name: e.target.value })
                          }
                          className="glass border-white/20 text-white placeholder:text-white/40"
                        />
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            placeholder="Tambahan harga"
                            value={variant.priceModifier}
                            onChange={(e) =>
                              updateVariant(variant.id, {
                                priceModifier: parseInt(e.target.value) || 0,
                              })
                            }
                            className="glass border-white/20 text-white placeholder:text-white/40"
                          />
                          <span className="text-sm text-white/60 whitespace-nowrap">Rp</span>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => removeVariant(variant.id)}
                        className="text-red-400 hover:bg-red-500/20"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between p-3 glass rounded-lg">
              <Label htmlFor="available" className="cursor-pointer text-white">
                Menu Tersedia
              </Label>
              <Switch
                id="available"
                checked={formData.available}
                onCheckedChange={(checked) => setFormData({ ...formData, available: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleAddMenu}
              disabled={!formData.name || !formData.price}
              className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Menu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="glass-strong border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl text-white">Pembayaran</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="glass p-4 rounded-lg">
              <p className="text-sm text-white/60 mb-1">Total Pembayaran</p>
              <p className="text-3xl font-bold text-white">
                Rp {selectedOrders.reduce((sum, o) => sum + o.total, 0).toLocaleString("id-ID")}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => handlePayment("cash")}
                className="w-full h-14 bg-white/10 hover:bg-white/20 border border-white/20 text-white justify-start"
              >
                <Banknote className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Cash</div>
                  <div className="text-xs text-white/60">Tunai</div>
                </div>
              </Button>

              <Button
                onClick={() => handlePayment("qris")}
                className="w-full h-14 bg-white/10 hover:bg-white/20 border border-white/20 text-white justify-start"
              >
                <CreditCard className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">QRIS</div>
                  <div className="text-xs text-white/60">Scan QR</div>
                </div>
              </Button>

              <Button
                onClick={() => handlePayment("transfer")}
                className="w-full h-14 bg-white/10 hover:bg-white/20 border border-white/20 text-white justify-start"
              >
                <CreditCard className="w-5 h-5 mr-3" />
                <div className="text-left">
                  <div className="font-semibold">Transfer</div>
                  <div className="text-xs text-white/60">Bank Transfer</div>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
