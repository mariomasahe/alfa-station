"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, ImageIcon, X } from "lucide-react"
import { menuService } from "@/lib/storage"
import { MenuItem, MenuVariant } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Switch } from "@/components/ui/switch"

export default function MenuManagement() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [variants, setVariants] = useState<MenuVariant[]>([])
  const { toast } = useToast()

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

  useEffect(() => {
    loadMenu()
  }, [])

  const loadMenu = () => {
    setMenuItems(menuService.getAll())
  }

  const openDialog = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        name: item.name,
        category: item.category,
        price: item.price.toString(),
        description: item.description,
        image: item.image,
        imageWidth: item.imageWidth?.toString() || "400",
        imageHeight: item.imageHeight?.toString() || "300",
        available: item.available,
      })
      setVariants(item.variants || [])
    } else {
      setEditingItem(null)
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
    }
    setIsDialogOpen(true)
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

  const saveItem = () => {
    if (!formData.name || !formData.price) {
      toast({
        title: "Error",
        description: "Nama dan harga harus diisi.",
        variant: "destructive",
      })
      return
    }

    const itemData: MenuItem = {
      id: editingItem?.id || crypto.randomUUID(),
      name: formData.name,
      category: formData.category,
      price: parseInt(formData.price),
      description: formData.description,
      image: formData.image || `https://placehold.co/${formData.imageWidth}x${formData.imageHeight}?text=Food+menu+item+placeholder+image`,
      imageWidth: parseInt(formData.imageWidth),
      imageHeight: parseInt(formData.imageHeight),
      available: formData.available,
      variants: variants.filter((v) => v.name.trim() !== ""),
    }

    if (editingItem) {
      menuService.update(editingItem.id, itemData)
      toast({ title: "Berhasil", description: "Menu telah diperbarui." })
    } else {
      menuService.add(itemData)
      toast({ title: "Berhasil", description: "Menu baru telah ditambahkan." })
    }

    setIsDialogOpen(false)
    loadMenu()
  }

  const deleteItem = (id: string) => {
    menuService.delete(id)
    toast({ title: "Berhasil", description: "Menu telah dihapus." })
    loadMenu()
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Create preview URL
      const url = URL.createObjectURL(file)
      setFormData({ ...formData, image: url })
      
      toast({
        title: "Info",
        description: "Untuk production, upload ke Google Drive dan paste link-nya di field URL Gambar.",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Daftar Menu</CardTitle>
              <CardDescription>Kelola menu makanan dan minuman dengan varian</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openDialog()} className="bg-green-500 hover:bg-green-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Menu
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-950 border-white/10 max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingItem ? "Edit Menu" : "Tambah Menu Baru"}</DialogTitle>
                  <DialogDescription>Isi detail menu dengan varian rasa atau ukuran</DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nama Menu</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Nasi Goreng"
                        className="bg-gray-900 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Kategori</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value: MenuItem["category"]) =>
                          setFormData({ ...formData, category: value })
                        }
                      >
                        <SelectTrigger id="category" className="bg-gray-900 border-white/10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-950 border-white/10">
                          <SelectItem value="makanan">Makanan</SelectItem>
                          <SelectItem value="minuman">Minuman</SelectItem>
                          <SelectItem value="snack">Snack</SelectItem>
                          <SelectItem value="dessert">Dessert</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Harga Dasar (Rp)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="15000"
                      className="bg-gray-900 border-white/10"
                    />
                    <p className="text-xs text-gray-500">Harga dasar (varian akan menambah/mengurangi dari harga ini)</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Deskripsi</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Deskripsi menu..."
                      className="bg-gray-900 border-white/10"
                      rows={3}
                    />
                  </div>

                  {/* Image Section */}
                  <div className="space-y-4 p-4 bg-gray-900/50 rounded-lg border border-white/10">
                    <Label className="text-base">Gambar Menu</Label>
                    
                    <div className="space-y-2">
                      <Label htmlFor="image-file" className="cursor-pointer">
                        <div className="flex items-center gap-2 p-3 bg-gray-800 hover:bg-gray-700 rounded-lg border border-white/10 transition-colors">
                          <ImageIcon className="w-5 h-5" />
                          <span>Upload dari Galeri</span>
                        </div>
                      </Label>
                      <Input
                        id="image-file"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <p className="text-xs text-gray-500">Atau paste link Google Drive / URL gambar di bawah</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image">URL Gambar</Label>
                      <Input
                        id="image"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        placeholder="https://drive.google.com/... atau https://example.com/image.jpg"
                        className="bg-gray-800 border-white/10"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="imageWidth">Lebar Gambar (px)</Label>
                        <Input
                          id="imageWidth"
                          type="number"
                          value={formData.imageWidth}
                          onChange={(e) => setFormData({ ...formData, imageWidth: e.target.value })}
                          placeholder="400"
                          className="bg-gray-800 border-white/10"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="imageHeight">Tinggi Gambar (px)</Label>
                        <Input
                          id="imageHeight"
                          type="number"
                          value={formData.imageHeight}
                          onChange={(e) => setFormData({ ...formData, imageHeight: e.target.value })}
                          placeholder="300"
                          className="bg-gray-800 border-white/10"
                        />
                      </div>
                    </div>

                    {formData.image && (
                      <div className="aspect-video rounded-lg overflow-hidden bg-gray-800">
                        <img
                          src={formData.image || "/placeholder.svg"}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          style={{
                            maxWidth: `${formData.imageWidth}px`,
                            maxHeight: `${formData.imageHeight}px`,
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Variants Section */}
                  <div className="space-y-4 p-4 bg-gray-900/50 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base">Varian / Rasa / Ukuran</Label>
                        <p className="text-xs text-gray-500 mt-1">
                          Tambahkan pilihan varian untuk menu ini (opsional)
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={addVariant}
                        className="border-white/20 bg-transparent"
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
                            className="flex items-center gap-3 p-3 bg-gray-800 rounded-lg"
                          >
                            <div className="flex-1 grid grid-cols-2 gap-3">
                              <Input
                                placeholder="Nama (misal: Pedas, Besar, Dingin)"
                                value={variant.name}
                                onChange={(e) =>
                                  updateVariant(variant.id, { name: e.target.value })
                                }
                                className="bg-gray-900 border-white/10"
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
                                  className="bg-gray-900 border-white/10"
                                />
                                <span className="text-sm text-gray-400 whitespace-nowrap">Rp</span>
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

                  <div className="flex items-center justify-between p-3 bg-gray-900 rounded-lg">
                    <Label htmlFor="available" className="cursor-pointer">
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
                  <Button onClick={saveItem} className="bg-green-500 hover:bg-green-600">
                    {editingItem ? "Simpan Perubahan" : "Tambah Menu"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <Card key={item.id} className="bg-gray-800/50 border-white/10 overflow-hidden hover:border-green-500/30 transition-all">
                <div className="aspect-video relative bg-gray-700">
                  <img src={item.image || "/placeholder.svg"} alt={item.name} className="w-full h-full object-cover" />
                  {!item.available && (
                    <Badge className="absolute top-2 right-2 bg-red-500">Tidak Tersedia</Badge>
                  )}
                </div>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <Badge variant="outline" className="w-fit capitalize mt-1">
                        {item.category}
                      </Badge>
                    </div>
                  </div>
                  {item.description && (
                    <p className="text-sm text-gray-400 mt-2">{item.description}</p>
                  )}
                  {item.variants && item.variants.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.variants.map((v) => (
                        <Badge key={v.id} variant="secondary" className="text-xs">
                          {v.name}
                          {v.priceModifier !== 0 && (
                            <span className="ml-1">
                              {v.priceModifier > 0 ? "+" : ""}
                              {v.priceModifier.toLocaleString()}
                            </span>
                          )}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <span className="text-xl font-bold">Rp {item.price.toLocaleString("id-ID")}</span>
                    {item.variants && item.variants.length > 0 && (
                      <p className="text-xs text-gray-500">Harga dasar</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="outline" onClick={() => openDialog(item)} className="border-white/20">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => deleteItem(item.id)}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
