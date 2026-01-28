"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { QrCode, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function QRGenerator() {
  const [tableCount, setTableCount] = useState("13")
  const [generatedQRs, setGeneratedQRs] = useState<{ tableNumber: number; url: string; qrUrl: string }[]>([])
  const { toast } = useToast()

  const generateQRCodes = () => {
    const count = parseInt(tableCount) || 1
    const baseUrl = window.location.origin

    const qrs = Array.from({ length: count }, (_, i) => {
      const tableNumber = i + 1
      const url = `${baseUrl}/menu/table-${tableNumber}`
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(url)}`

      return { tableNumber, url, qrUrl }
    })

    setGeneratedQRs(qrs)
    toast({
      title: "QR Code Berhasil Dibuat",
      description: `${count} QR code telah dibuat untuk meja 1-${count}.`,
    })
  }

  const downloadQR = (qrUrl: string, tableNumber: number) => {
    const link = document.createElement("a")
    link.href = qrUrl
    link.download = `qr-meja-${tableNumber}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadAll = () => {
    generatedQRs.forEach((qr, index) => {
      setTimeout(() => {
        downloadQR(qr.qrUrl, qr.tableNumber)
      }, index * 300)
    })
    toast({
      title: "Download Dimulai",
      description: "Semua QR code sedang diunduh...",
    })
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle>Generator QR Code Meja</CardTitle>
          <CardDescription>Buat QR code untuk setiap meja secara otomatis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="table-count">Jumlah Meja</Label>
            <Input
              id="table-count"
              type="number"
              value={tableCount}
              onChange={(e) => setTableCount(e.target.value)}
              placeholder="13"
              className="bg-gray-800 border-white/10"
            />
          </div>
          <Button onClick={generateQRCodes} className="bg-green-500 hover:bg-green-600">
            <QrCode className="w-4 h-4 mr-2" />
            Generate QR Codes
          </Button>
        </CardContent>
      </Card>

      {generatedQRs.length > 0 && (
        <Card className="bg-gray-900/50 border-white/10">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>QR Codes Yang Dibuat</CardTitle>
                <CardDescription>{generatedQRs.length} QR codes siap diunduh</CardDescription>
              </div>
              <Button onClick={downloadAll} variant="outline" className="border-white/20 bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                Download Semua
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {generatedQRs.map((qr) => (
                <Card key={qr.tableNumber} className="bg-gray-800/50 border-white/10">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-center">Meja {qr.tableNumber}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-square bg-white rounded-lg p-2 flex items-center justify-center">
                      <img src={qr.qrUrl || "/placeholder.svg"} alt={`QR Meja ${qr.tableNumber}`} className="w-full h-full" />
                    </div>
                    <Button
                      onClick={() => downloadQR(qr.qrUrl, qr.tableNumber)}
                      variant="outline"
                      className="w-full border-white/20"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
