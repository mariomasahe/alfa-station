"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Clock, DollarSign, Power, PowerOff, Settings } from "lucide-react"
import { packageService, esp32Service } from "@/lib/storage"
import { PSPackage, ESP32Config } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

export default function PSRentalSettings() {
  const [packages, setPackages] = useState<PSPackage[]>([])
  const [esp32Configs, setEsp32Configs] = useState<ESP32Config[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingConfig, setEditingConfig] = useState<ESP32Config | null>(null)
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    duration: "",
    price: "",
  })

  const [configFormData, setConfigFormData] = useState({
    ipAddress: "",
    name: "",
    powerOnCode: "",
    powerOffCode: "",
  })

  useEffect(() => {
    loadPackages()
    loadESP32Configs()
  }, [])

  const loadPackages = () => {
    setPackages(packageService.getAll())
  }

  const loadESP32Configs = () => {
    setEsp32Configs(esp32Service.getAll())
  }

  const addPackage = () => {
    if (!formData.name || !formData.duration || !formData.price) {
      toast({
        title: "Error",
        description: "Semua field harus diisi.",
        variant: "destructive",
      })
      return
    }

    const newPackage: PSPackage = {
      id: crypto.randomUUID(),
      name: formData.name,
      duration: parseInt(formData.duration),
      price: parseInt(formData.price),
    }

    packageService.add(newPackage)
    toast({ title: "Berhasil", description: "Paket rental telah ditambahkan." })

    setFormData({ name: "", duration: "", price: "" })
    setIsDialogOpen(false)
    loadPackages()
  }

  const deletePackage = (id: string) => {
    packageService.delete(id)
    toast({ title: "Berhasil", description: "Paket rental telah dihapus." })
    loadPackages()
  }

  const openConfigDialog = (config: ESP32Config) => {
    setEditingConfig(config)
    setConfigFormData({
      ipAddress: config.ipAddress,
      name: config.name,
      powerOnCode: config.irCodes.powerOn,
      powerOffCode: config.irCodes.powerOff,
    })
    setIsConfigDialogOpen(true)
  }

  const saveConfig = () => {
    if (!editingConfig) return

    esp32Service.update(editingConfig.unitNumber, {
      ipAddress: configFormData.ipAddress,
      name: configFormData.name,
      irCodes: {
        powerOn: configFormData.powerOnCode,
        powerOff: configFormData.powerOffCode,
      },
    })

    toast({ title: "Berhasil", description: `Konfigurasi Unit ${editingConfig.unitNumber} telah disimpan.` })
    setIsConfigDialogOpen(false)
    loadESP32Configs()
  }

  const testPower = async (unitNumber: number, command: "powerOn" | "powerOff") => {
    toast({
      title: "Mengirim Perintah...",
      description: `Mengirim perintah ${command === "powerOn" ? "Power ON" : "Power OFF"} ke Unit ${unitNumber}`,
    })

    const success = await esp32Service.sendCommand(unitNumber, command)

    if (success) {
      toast({
        title: "Berhasil",
        description: `Perintah berhasil dikirim ke Unit ${unitNumber}`,
      })
    } else {
      toast({
        title: "Gagal",
        description: "Tidak dapat terhubung ke ESP32. Periksa konfigurasi IP address.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* ESP32 IR Blaster Control per Unit */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Kontrol ESP32 IR Blaster (13 Unit)</CardTitle>
          <CardDescription>Konfigurasi dan kontrol TV via IR untuk setiap unit PlayStation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {esp32Configs.map((config) => (
              <Card key={config.id} className="bg-gray-800/50 border-white/10">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Unit {config.unitNumber}</CardTitle>
                      <p className="text-sm text-gray-400 mt-1">{config.name}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => openConfigDialog(config)}
                      className="text-gray-400 hover:text-white"
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-xs space-y-1">
                    <p className="text-gray-500">IP Address:</p>
                    <p className="font-mono text-green-400">{config.ipAddress}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => testPower(config.unitNumber, "powerOn")}
                      className="flex-1 bg-green-500 hover:bg-green-600"
                    >
                      <Power className="w-4 h-4 mr-1" />
                      ON
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => testPower(config.unitNumber, "powerOff")}
                      variant="outline"
                      className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      <PowerOff className="w-4 h-4 mr-1" />
                      OFF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ESP32 Config Dialog */}
      <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
        <DialogContent className="bg-gray-950 border-white/10">
          <DialogHeader>
            <DialogTitle>Konfigurasi Unit {editingConfig?.unitNumber}</DialogTitle>
            <DialogDescription>Atur IP address ESP32 dan kode IR untuk kontrol TV</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="config-name">Nama Unit</Label>
              <Input
                id="config-name"
                value={configFormData.name}
                onChange={(e) => setConfigFormData({ ...configFormData, name: e.target.value })}
                placeholder="TV Unit 1"
                className="bg-gray-900 border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="config-ip">IP Address ESP32</Label>
              <Input
                id="config-ip"
                value={configFormData.ipAddress}
                onChange={(e) => setConfigFormData({ ...configFormData, ipAddress: e.target.value })}
                placeholder="http://192.168.1.100"
                className="bg-gray-900 border-white/10"
              />
              <p className="text-xs text-gray-500">Format: http://192.168.1.xxx</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="config-on">Kode IR Power ON</Label>
              <Input
                id="config-on"
                value={configFormData.powerOnCode}
                onChange={(e) => setConfigFormData({ ...configFormData, powerOnCode: e.target.value })}
                placeholder="POWER_ON_CODE"
                className="bg-gray-900 border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="config-off">Kode IR Power OFF</Label>
              <Input
                id="config-off"
                value={configFormData.powerOffCode}
                onChange={(e) => setConfigFormData({ ...configFormData, powerOffCode: e.target.value })}
                placeholder="POWER_OFF_CODE"
                className="bg-gray-900 border-white/10"
              />
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-xs text-blue-400">
                <strong>Catatan:</strong> Kode IR dapat diperoleh dari library IRremote ESP32. 
                Gunakan program IR receiver untuk mendapatkan kode dari remote TV.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={saveConfig} className="bg-blue-500 hover:bg-blue-600">
              Simpan Konfigurasi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Package Management */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Paket Durasi & Harga PS Rental</CardTitle>
              <CardDescription>Kelola paket rental PlayStation</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-purple-500 hover:bg-purple-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Paket
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-950 border-white/10">
                <DialogHeader>
                  <DialogTitle>Tambah Paket Rental</DialogTitle>
                  <DialogDescription>Buat paket rental baru dengan durasi dan harga</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="pkg-name">Nama Paket</Label>
                    <Input
                      id="pkg-name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Paket 4"
                      className="bg-gray-900 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Durasi (Jam)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="4"
                      className="bg-gray-900 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pkg-price">Harga (Rp)</Label>
                    <Input
                      id="pkg-price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="30000"
                      className="bg-gray-900 border-white/10"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={addPackage} className="bg-purple-500 hover:bg-purple-600">
                    Tambah Paket
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <Card key={pkg.id} className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 border-purple-500/20">
                <CardHeader className="pb-3">
                  <CardTitle>{pkg.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <span>{pkg.duration} Jam</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-purple-400" />
                      <span>Rp {pkg.price.toLocaleString("id-ID")}</span>
                    </div>
                    <Badge variant="outline" className="text-xs border-purple-500/30 text-purple-400">
                      Rp {(pkg.price / pkg.duration).toLocaleString("id-ID")} per jam
                    </Badge>
                  </div>
                  <Button
                    onClick={() => deletePackage(pkg.id)}
                    variant="outline"
                    className="w-full border-red-500/30 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Hapus
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
