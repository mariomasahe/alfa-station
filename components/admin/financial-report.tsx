"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, TrendingUp, TrendingDown, DollarSign, Trash2 } from "lucide-react"
import { revenueService } from "@/lib/storage"
import { Revenue } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"

export default function FinancialReport() {
  const [revenues, setRevenues] = useState<Revenue[]>([])
  const { toast } = useToast()

  useEffect(() => {
    loadRevenues()
  }, [])

  const loadRevenues = () => {
    setRevenues(revenueService.getAll())
  }

  const deleteAllRevenue = () => {
    revenueService.deleteAll()
    loadRevenues()
    toast({
      title: "Riwayat Dihapus",
      description: "Semua riwayat pendapatan telah dihapus.",
    })
  }

  // Calculate daily revenue
  const today = new Date()
  const dailyRevenue = revenues
    .filter((r) => new Date(r.date).toDateString() === today.toDateString())
    .reduce((sum, r) => sum + r.amount, 0)

  // Calculate monthly revenue
  const monthlyRevenue = revenues
    .filter((r) => {
      const date = new Date(r.date)
      return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()
    })
    .reduce((sum, r) => sum + r.amount, 0)

  // Calculate yearly revenue
  const yearlyRevenue = revenues
    .filter((r) => new Date(r.date).getFullYear() === today.getFullYear())
    .reduce((sum, r) => sum + r.amount, 0)

  // Revenue by source
  const foodRevenue = revenues.filter((r) => r.source === "food").reduce((sum, r) => sum + r.amount, 0)
  const psRevenue = revenues.filter((r) => r.source === "ps-rental").reduce((sum, r) => sum + r.amount, 0)

  const sourceData = [
    { name: "Pesanan Makanan", value: foodRevenue, color: "#10b981" },
    { name: "Rental PS", value: psRevenue, color: "#a855f7" },
  ]

  // Monthly chart data
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(today.getFullYear(), i, 1)
    const total = revenues
      .filter((r) => {
        const date = new Date(r.date)
        return date.getMonth() === i && date.getFullYear() === today.getFullYear()
      })
      .reduce((sum, r) => sum + r.amount, 0)
    return {
      name: month.toLocaleDateString("id-ID", { month: "short" }),
      total: total / 1000000, // Convert to millions
    }
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-900/20 to-green-800/10 border-green-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-green-400" />
                Hari Ini
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">Rp {dailyRevenue.toLocaleString("id-ID")}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 border-blue-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                Bulan Ini
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">Rp {monthlyRevenue.toLocaleString("id-ID")}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 border-purple-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-400" />
                Tahun Ini
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">Rp {yearlyRevenue.toLocaleString("id-ID")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-900/50 border-white/10">
          <CardHeader>
            <CardTitle>Pendapatan Bulanan {today.getFullYear()}</CardTitle>
            <CardDescription>Grafik pendapatan per bulan (dalam juta)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "0.5rem",
                  }}
                  formatter={(value: number | undefined) => [`Rp ${(value || 0).toFixed(2)}jt`, "Total"]}
                />
                <Bar dataKey="total" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-white/10">
          <CardHeader>
            <CardTitle>Sumber Pendapatan</CardTitle>
            <CardDescription>Persentase pendapatan berdasarkan sumber</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={(entry) => {
                    const total = sourceData.reduce((sum, item) => sum + item.value, 0)
                    const percent = total > 0 ? ((entry.value / total) * 100).toFixed(0) : 0
                    return `${entry.name} ${percent}%`
                  }}
                >
                  {sourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "0.5rem",
                  }}
                  formatter={(value: number | undefined) => [`Rp ${(value || 0).toLocaleString("id-ID")}`, "Total"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Delete History */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Kelola Riwayat</CardTitle>
          <CardDescription>Hapus semua riwayat pendapatan</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Hapus Semua Riwayat
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-gray-950 border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus Semua Riwayat?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini tidak dapat dibatalkan. Semua data pendapatan akan dihapus permanen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-gray-900 border-white/10">Batal</AlertDialogCancel>
                <AlertDialogAction onClick={deleteAllRevenue} className="bg-red-500 hover:bg-red-600">
                  Hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  )
}
