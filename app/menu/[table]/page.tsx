"use client"

export const dynamic = 'force-dynamic'

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { 
  ShoppingCart, Search, Plus, Minus, Zap, Gamepad2, Trophy, 
  Flame, Sparkles, Check, Target, Radio, Users
} from "lucide-react"
import { menuService, orderService } from "@/lib/storage"
import { MenuItem, OrderItem, MenuVariant } from "@/lib/types"

export default function MenuPage() {
  const params = useParams()
  const tableNumber = (params.table as string).replace("table-", "")
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [cart, setCart] = useState<OrderItem[]>([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<string>("semua")
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<MenuVariant | null>(null)
  const [isVariantDialogOpen, setIsVariantDialogOpen] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    setMenuItems(menuService.getAll())
  }, [])

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === "semua" || item.category === category
    return matchesSearch && matchesCategory && item.available
  })

  const handleAddToCart = (item: MenuItem) => {
    if (item.variants && item.variants.length > 0) {
      setSelectedItem(item)
      setSelectedVariant(item.variants[0])
      setIsVariantDialogOpen(true)
    } else {
      addToCart(item)
    }
  }

  const addToCart = (item: MenuItem, variant?: MenuVariant) => {
    const price = variant ? item.price + variant.priceModifier : item.price
    
    const existingItem = cart.find(
      (i) => i.menuItemId === item.id && i.variantId === variant?.id
    )

    if (existingItem) {
      setCart(
        cart.map((i) =>
          i.menuItemId === item.id && i.variantId === variant?.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      )
    } else {
      const newItem: OrderItem = {
        menuItemId: item.id,
        name: item.name,
        price,
        quantity: 1,
        variantId: variant?.id,
        variantName: variant?.name,
      }
      setCart([...cart, newItem])
    }

    if (isVariantDialogOpen) {
      setIsVariantDialogOpen(false)
    }
  }

  const removeFromCart = (menuItemId: string, variantId?: string) => {
    const existingItem = cart.find(
      (i) => i.menuItemId === menuItemId && i.variantId === variantId
    )
    
    if (existingItem && existingItem.quantity > 1) {
      setCart(
        cart.map((i) =>
          i.menuItemId === menuItemId && i.variantId === variantId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
      )
    } else {
      setCart(cart.filter((i) => !(i.menuItemId === menuItemId && i.variantId === variantId)))
    }
  }

  const getCartItemQuantity = (menuItemId: string, variantId?: string) => {
    return cart.find((i) => i.menuItemId === menuItemId && i.variantId === variantId)?.quantity || 0
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const placeOrder = () => {
    if (cart.length === 0) return

    const order = {
      id: crypto.randomUUID(),
      tableNumber: `Meja ${tableNumber}`,
      items: cart,
      total: cartTotal,
      status: "menunggu" as const,
      createdAt: new Date().toISOString(),
    }

    orderService.add(order)
    setCart([])
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 3000)
  }

  const categories = [
    { id: "semua", label: "All", icon: Target },
    { id: "makanan", label: "Food", icon: Flame },
    { id: "minuman", label: "Drinks", icon: Zap },
    { id: "snack", label: "Snacks", icon: Trophy },
  ]

  return (
    <div className="min-h-screen bg-black text-white pb-24 relative overflow-hidden">
      {/* Animated Robot Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.05),transparent_50%)]" />
        <div className="absolute top-1/4 right-0 w-96 h-96 opacity-10">
          <svg viewBox="0 0 200 200" className="w-full h-full animate-pulse">
            <circle cx="100" cy="60" r="40" fill="white" opacity="0.1" />
            <rect x="70" y="100" width="60" height="80" rx="10" fill="white" opacity="0.1" />
            <circle cx="85" cy="50" r="8" fill="white" opacity="0.2" />
            <circle cx="115" cy="50" r="8" fill="white" opacity="0.2" />
          </svg>
        </div>
        <div className="absolute bottom-0 left-0 w-96 h-96 opacity-5 rotate-180">
          <Gamepad2 className="w-full h-full" />
        </div>
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-white/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Success Animation */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="glass-strong p-8 rounded-2xl border-2 border-green-500/50 animate-bounce">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <Check className="w-12 h-12 text-green-400" />
            </div>
            <p className="text-2xl font-bold text-center text-white">Order Success!</p>
            <p className="text-white/60 text-center mt-2">Pesanan kamu lagi diproses</p>
          </div>
        </div>
      )}

      {/* Header - Gaming Style */}
      <div className="sticky top-0 z-40 glass-strong border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border border-white/20">
                  <Gamepad2 className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white flex items-center gap-2">
                  ALFA GAMING CAFE
                  <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
                </h1>
                <p className="text-xs text-white/60 flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  Table {tableNumber}
                </p>
              </div>
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button size="lg" className="relative bg-white text-black hover:bg-white/90 shadow-lg shadow-white/20">
                  <ShoppingCart className="w-5 h-5" />
                  {cart.length > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-green-500 text-white px-2 py-1 text-xs animate-bounce">
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="bg-black border-white/10 w-full sm:max-w-lg">
                <SheetHeader>
                  <SheetTitle className="text-2xl text-white flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                    Your Order
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col h-[calc(100vh-8rem)]">
                  {/* Cart Items - Scrollable */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                    {cart.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 text-white/40">
                        <ShoppingCart className="w-16 h-16 mb-4 opacity-30" />
                        <p className="text-center">Cart is empty</p>
                        <p className="text-sm text-center mt-2">Add some items!</p>
                      </div>
                    ) : (
                      cart.map((item, idx) => (
                        <div
                          key={`${item.menuItemId}-${item.variantId}-${idx}`}
                          className="glass-strong p-4 rounded-xl border border-white/10 hover:border-green-500/30 transition-all"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex-1">
                              <p className="font-semibold text-white">{item.name}</p>
                              {item.variantName && (
                                <Badge variant="secondary" className="mt-1 text-xs">
                                  {item.variantName}
                                </Badge>
                              )}
                              <p className="text-sm text-green-400 mt-1 font-mono">
                                Rp {item.price.toLocaleString("id-ID")}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 glass rounded-lg p-1">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => removeFromCart(item.menuItemId, item.variantId)}
                                className="h-8 w-8 hover:bg-red-500/20 hover:text-red-400 text-white"
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              <span className="w-8 text-center font-bold text-white">{item.quantity}</span>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  const menuItem = menuItems.find((m) => m.id === item.menuItemId)
                                  if (menuItem) {
                                    const variant = menuItem.variants?.find((v) => v.id === item.variantId)
                                    addToCart(menuItem, variant)
                                  }
                                }}
                                className="h-8 w-8 hover:bg-green-500/20 hover:text-green-400 text-white"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {cart.length > 0 && (
                    <div className="border-t border-white/10 pt-4 mt-4 space-y-4">
                      <div className="glass p-4 rounded-xl">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-white/60">Subtotal</span>
                          <span className="font-mono text-white">Rp {cartTotal.toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between items-center text-2xl font-bold">
                          <span className="text-white">Total</span>
                          <span className="text-green-400 font-mono">Rp {cartTotal.toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                      <Button
                        onClick={placeOrder}
                        className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-lg py-6 shadow-lg shadow-green-500/30"
                      >
                        <Zap className="w-5 h-5 mr-2" />
                        Order Now ({cartItemCount} items)
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6 relative z-10">
        {/* Search Bar - Gaming Style */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <Input
            placeholder="Search your fav..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 text-lg glass-strong border-white/20 focus:border-white/40 rounded-xl text-white placeholder:text-white/40"
          />
          <Radio className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 animate-pulse" />
        </div>

        {/* Categories - Gaming Pills */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <Button
                key={cat.id}
                variant={category === cat.id ? "default" : "outline"}
                onClick={() => setCategory(cat.id)}
                className={`flex-shrink-0 h-12 px-6 rounded-full transition-all ${
                  category === cat.id
                    ? "bg-white text-black shadow-lg shadow-white/30"
                    : "border-white/20 glass hover:border-white/40 text-white"
                }`}
              >
                <Icon className="w-5 h-5 mr-2" />
                {cat.label}
              </Button>
            )
          })}
        </div>

        {/* Menu Grid - Gaming Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const totalQuantity = item.variants
              ? item.variants.reduce(
                  (sum, v) => sum + getCartItemQuantity(item.id, v.id),
                  0
                )
              : getCartItemQuantity(item.id)

            return (
              <Card
                key={item.id}
                className="group overflow-hidden hover:border-white/40 hover:shadow-xl hover:shadow-white/10 transition-all glass-strong border-white/10 cursor-pointer"
                onClick={() => handleAddToCart(item)}
              >
                <div className="aspect-[4/3] relative overflow-hidden bg-white/5">
                  <img
                    src={item.image || `https://placehold.co/400x300/000000/FFFFFF?text=${encodeURIComponent(item.name)}`}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {totalQuantity > 0 && (
                    <Badge className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 text-sm font-bold animate-pulse">
                      {totalQuantity} in cart
                    </Badge>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <Badge className="glass border-white/20 text-white text-xs">
                      {item.category}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold text-lg text-white line-clamp-1 mb-2">{item.name}</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xl font-bold text-white font-mono">
                        Rp {item.price.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAddToCart(item)
                      }}
                      size="sm"
                      className="bg-white text-black hover:bg-white/90 shadow-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16 text-white/40">
            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No items found</p>
          </div>
        )}
      </div>

      {/* Variant Dialog */}
      <Dialog open={isVariantDialogOpen} onOpenChange={setIsVariantDialogOpen}>
        <DialogContent className="glass-strong border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl text-white">{selectedItem?.name}</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <RadioGroup
              value={selectedVariant?.id}
              onValueChange={(value) => {
                const variant = selectedItem?.variants?.find((v) => v.id === value)
                if (variant) setSelectedVariant(variant)
              }}
              className="space-y-3"
            >
              {selectedItem?.variants?.map((variant) => (
                <div
                  key={variant.id}
                  className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    selectedVariant?.id === variant.id
                      ? "border-white bg-white/10"
                      : "border-white/10 hover:border-white/30"
                  }`}
                  onClick={() => setSelectedVariant(variant)}
                >
                  <RadioGroupItem value={variant.id} id={variant.id} className="text-white" />
                  <Label htmlFor={variant.id} className="flex-1 cursor-pointer text-white">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{variant.name}</span>
                      <span className="text-green-400 font-bold font-mono">
                        Rp {((selectedItem?.price || 0) + variant.priceModifier).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          <Button
            onClick={() => {
              if (selectedItem && selectedVariant) {
                addToCart(selectedItem, selectedVariant)
              }
            }}
            className="w-full bg-white text-black hover:bg-white/90 text-lg py-6"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add to Cart
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
