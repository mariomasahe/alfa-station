"use client"

export const dynamic = 'force-dynamic'

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Gamepad2, Power, Plus, Trash2, 
  Clock, DollarSign, Zap, PlayCircle, StopCircle, ArrowLeft 
} from "lucide-react"
import { esp32Service } from "@/lib/esp32"
import { printerService } from "@/lib/printer"
import Link from "next/link"

interface PSPackage {
  id: string
  hours: number
  price: number
}

interface PSUnit {
  id: number
  status: "available" | "occupied"
  startTime?: number
  endTime?: number
  packageId?: string
  customerName?: string
  totalPrice?: number
}

export default function PSRentalPage() {
  const [units, setUnits] = useState<PSUnit[]>([])
  const [packages, setPackages] = useState<PSPackage[]>([])
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null)
  const [customerName, setCustomerName] = useState("")
  const [selectedPackage, setSelectedPackage] = useState<string>("")
  const [newHours, setNewHours] = useState("")
  const [newPrice, setNewPrice] = useState("")

  useEffect(() => {
    loadData()
    const interval = setInterval(updateTimers, 1000)
    return () => clearInterval(interval)
  }, [])

  const loadData = () => {
    const savedUnits = localStorage.getItem("ps-units")
    const savedPackages = localStorage.getItem("ps-packages")
    
    if (savedUnits) {
      setUnits(JSON.parse(savedUnits))
    } else {
      const initialUnits = Array.from({ length: 13 }, (_, i) => ({
        id: i + 1,
        status: "available" as const
      }))
      setUnits(initialUnits)
      localStorage.setItem("ps-units", JSON.stringify(initialUnits))
    }

    if (savedPackages) {
      setPackages(JSON.parse(savedPackages))
    } else {
      const initialPackages: PSPackage[] = [
        { id: "1h", hours: 1, price: 10000 },
        { id: "2h", hours: 2, price: 18000 },
        { id: "3h", hours: 3, price: 25000 }
      ]
      setPackages(initialPackages)
      localStorage.setItem("ps-packages", JSON.stringify(initialPackages))
    }
  }

  const updateTimers = () => {
    setUnits(prevUnits => {
      const now = Date.now()
      const updated = prevUnits.map(unit => {
        if (unit.status === "occupied" && unit.endTime && now >= unit.endTime) {
          esp32Service.powerOff(unit.id)
          return { id: unit.id, status: "available" as const }
        }
        return unit
      })
      
      if (JSON.stringify(updated) !== JSON.stringify(prevUnits)) {
        localStorage.setItem("ps-units", JSON.stringify(updated))
        return updated
      }
      return prevUnits
    })
  }

  const startSession = async (unitId: number) => {
    if (!customerName || !selectedPackage) return

    const pkg = packages.find(p => p.id === selectedPackage)
    if (!pkg) return

    const now = Date.now()
    const endTime = now + (pkg.hours * 60 * 60 * 1000)

    const updatedUnits = units.map(u => 
      u.id === unitId 
        ? { 
            ...u, 
            status: "occupied" as const, 
            startTime: now,
            endTime,
            packageId: pkg.id,
            customerName,
            totalPrice: pkg.price
          }
        : u
    )

    setUnits(updatedUnits)
    localStorage.setItem("ps-units", JSON.stringify(updatedUnits))

    await esp32Service.powerOn(unitId)
    await new Promise(resolve => setTimeout(resolve, 2000))
    await esp32Service.switchHDMI(unitId)

    // Receipt printing can be added later if needed
    // const unit = updatedUnits.find(u => u.id === unitId)

    setCustomerName("")
    setSelectedPackage("")
    setSelectedUnit(null)
  }

  const stopSession = async (unitId: number) => {
    const updatedUnits = units.map(u => 
      u.id === unitId ? { id: u.id, status: "available" as const } : u
    )

    setUnits(updatedUnits)
    localStorage.setItem("ps-units", JSON.stringify(updatedUnits))
    await esp32Service.powerOff(unitId)
  }

  const addPackage = () => {
    if (!newHours || !newPrice) return

    const newPkg: PSPackage = {
      id: `${newHours}h-${Date.now()}`,
      hours: parseFloat(newHours),
      price: parseFloat(newPrice)
    }

    const updated = [...packages, newPkg]
    setPackages(updated)
    localStorage.setItem("ps-packages", JSON.stringify(updated))
    setNewHours("")
    setNewPrice("")
  }

  const deletePackage = (id: string) => {
    const updated = packages.filter(p => p.id !== id)
    setPackages(updated)
    localStorage.setItem("ps-packages", JSON.stringify(updated))
  }

  const getTimeRemaining = (endTime: number) => {
    const remaining = endTime - Date.now()
    if (remaining <= 0) return "00:00:00"
    
    const hours = Math.floor(remaining / (1000 * 60 * 60))
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000)
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="sticky top-0 z-50 glass-strong border-b border-white/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/cashier">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-white">PS Rental Control</h1>
                <p className="text-white/60 text-sm">ESP32 IR Blaster System</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Package Management */}
        <Card className="glass-strong border-white/20 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Pricing Packages
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
            {packages.map(pkg => (
              <div key={pkg.id} className="glass p-4 rounded-lg border border-white/10 flex items-center justify-between">
                <div className="text-white">
                  <div className="font-bold">{pkg.hours} Jam</div>
                  <div className="text-white/70 text-sm">Rp {pkg.price.toLocaleString()}</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deletePackage(pkg.id)}
                  className="text-white/70 hover:text-white hover:bg-white/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <Label className="text-white">Jam</Label>
              <Input
                type="number"
                step="0.5"
                value={newHours}
                onChange={(e) => setNewHours(e.target.value)}
                placeholder="1, 1.5, 2"
                className="glass border-white/20 text-white bg-white/5 placeholder:text-white/40"
              />
            </div>
            <div className="flex-1">
              <Label className="text-white">Harga (Rp)</Label>
              <Input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="10000"
                className="glass border-white/20 text-white bg-white/5 placeholder:text-white/40"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addPackage} className="bg-white text-black hover:bg-white/90">
                <Plus className="w-4 h-4 mr-2" />
                Tambah
              </Button>
            </div>
          </div>
        </Card>

        {/* PS Units Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {units.map(unit => (
            <Card
              key={unit.id}
              className={`border-2 transition-all ${
                unit.status === "available"
                  ? "glass border-white/20 hover:border-white/40"
                  : "glass-strong border-white/30"
              }`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-5 h-5 text-white" />
                    <span className="font-bold text-white">PS {unit.id}</span>
                  </div>
                  <Badge
                    className={
                      unit.status === "available"
                        ? "bg-white/10 text-white border-white/30"
                        : "bg-white text-black"
                    }
                  >
                    {unit.status === "available" ? "Tersedia" : "Terpakai"}
                  </Badge>
                </div>

                {unit.status === "occupied" && unit.endTime && (
                  <div className="space-y-2 mb-3">
                    <div className="text-white text-sm">{unit.customerName}</div>
                    <div className="flex items-center gap-2 text-white font-mono">
                      <Clock className="w-4 h-4" />
                      {getTimeRemaining(unit.endTime)}
                    </div>
                    <div className="text-white/70 text-sm">
                      Rp {unit.totalPrice?.toLocaleString()}
                    </div>
                  </div>
                )}

                {unit.status === "available" ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => setSelectedUnit(unit.id)}
                        className="w-full bg-white text-black hover:bg-white/90"
                      >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Mulai
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-strong border-white/20">
                      <DialogHeader>
                        <DialogTitle className="text-white">Mulai PS {selectedUnit}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label className="text-white">Nama Customer</Label>
                          <Input
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Masukkan nama"
                            className="glass border-white/20 text-white bg-white/5 placeholder:text-white/40"
                          />
                        </div>
                        <div>
                          <Label className="text-white">Pilih Paket</Label>
                          <select
                            value={selectedPackage}
                            onChange={(e) => setSelectedPackage(e.target.value)}
                            className="w-full glass border border-white/20 text-white bg-white/5 rounded-lg p-2"
                          >
                            <option value="" className="bg-black">Pilih paket...</option>
                            {packages.map(pkg => (
                              <option key={pkg.id} value={pkg.id} className="bg-black">
                                {pkg.hours} Jam - Rp {pkg.price.toLocaleString()}
                              </option>
                            ))}
                          </select>
                        </div>
                        <Button
                          onClick={() => selectedUnit && startSession(selectedUnit)}
                          disabled={!customerName || !selectedPackage}
                          className="w-full bg-white text-black hover:bg-white/90"
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Mulai Sesi
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <Button
                    onClick={() => stopSession(unit.id)}
                    variant="outline"
                    className="w-full border-white/30 text-white hover:bg-white/10"
                  >
                    <StopCircle className="w-4 h-4 mr-2" />
                    Stop
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
