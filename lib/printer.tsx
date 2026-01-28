// Auto Print Service untuk thermal printer
import type { Order, Payment } from './types'

export interface PrintConfig {
  printerName: string
  paperWidth: number // mm
  autoPrint: boolean
  copies: number
}

class PrinterService {
  private config: PrintConfig = {
    printerName: 'Thermal Printer',
    paperWidth: 80,
    autoPrint: true,
    copies: 1,
  }
  
  // Load config
  constructor() {
    const stored = localStorage.getItem('printer_config')
    if (stored) {
      this.config = JSON.parse(stored)
    }
  }
  
  // Save config
  saveConfig(config: PrintConfig) {
    this.config = config
    localStorage.setItem('printer_config', JSON.stringify(config))
  }
  
  getConfig(): PrintConfig {
    return this.config
  }
  
  // Generate receipt HTML
  generateReceiptHTML(data: {
    orders: Order[]
    tableNumber: string
    payment: Payment
  }): string {
    const { orders, tableNumber, payment } = data
    const total = orders.reduce((sum, o) => sum + o.total, 0)
    const now = new Date().toLocaleString('id-ID')
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          @media print {
            body { 
              width: ${this.config.paperWidth}mm;
              margin: 0;
              padding: 5mm;
              font-family: monospace;
              font-size: 10pt;
            }
            .header {
              text-align: center;
              border-bottom: 2px dashed #000;
              padding-bottom: 5mm;
              margin-bottom: 5mm;
            }
            .title {
              font-size: 14pt;
              font-weight: bold;
              margin-bottom: 2mm;
            }
            .info {
              margin-bottom: 3mm;
            }
            .items {
              border-top: 1px dashed #000;
              border-bottom: 1px dashed #000;
              padding: 3mm 0;
              margin: 3mm 0;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 2mm;
            }
            .item-name {
              flex: 1;
            }
            .item-price {
              text-align: right;
              margin-left: 5mm;
            }
            .total {
              font-size: 12pt;
              font-weight: bold;
              padding-top: 3mm;
              border-top: 2px solid #000;
            }
            .payment {
              margin-top: 3mm;
              padding-top: 3mm;
              border-top: 1px dashed #000;
            }
            .footer {
              text-align: center;
              margin-top: 5mm;
              padding-top: 3mm;
              border-top: 2px dashed #000;
              font-size: 9pt;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">ALFA STATION</div>
          <div>PS Rental & Cafe</div>
          <div>Jl. Gaming No. 88</div>
          <div>Telp: 0812-3456-7890</div>
        </div>
        
        <div class="info">
          <div>Meja: ${tableNumber}</div>
          <div>Tanggal: ${now}</div>
          <div>Kasir: Admin</div>
        </div>
        
        <div class="items">
          ${orders
            .flatMap((order) => order.items)
            .map(
              (item) => `
            <div class="item">
              <span class="item-name">
                ${item.quantity}x ${item.name}
                ${item.variantName ? `(${item.variantName})` : ''}
              </span>
              <span class="item-price">
                Rp ${(item.price * item.quantity).toLocaleString('id-ID')}
              </span>
            </div>
          `,
            )
            .join('')}
        </div>
        
        <div class="total">
          <div class="item">
            <span>TOTAL:</span>
            <span>Rp ${total.toLocaleString('id-ID')}</span>
          </div>
        </div>
        
        <div class="payment">
          <div>Metode: ${payment.method.toUpperCase()}</div>
          <div>Dibayar: Rp ${payment.amount.toLocaleString('id-ID')}</div>
        </div>
        
        <div class="footer">
          <div>Terima Kasih</div>
          <div>Selamat Bermain!</div>
          <div>===========================</div>
          <div>Powered by Alfa Station</div>
        </div>
      </body>
      </html>
    `
  }
  
  // Print receipt
  async printReceipt(data: {
    orders: Order[]
    tableNumber: string
    payment: Payment
  }): Promise<boolean> {
    try {
      const html = this.generateReceiptHTML(data)
      
      // Create hidden iframe for printing
      const iframe = document.createElement('iframe')
      iframe.style.position = 'fixed'
      iframe.style.right = '0'
      iframe.style.bottom = '0'
      iframe.style.width = '0'
      iframe.style.height = '0'
      iframe.style.border = '0'
      
      document.body.appendChild(iframe)
      
      const iframeDoc = iframe.contentWindow?.document
      if (!iframeDoc) return false
      
      iframeDoc.open()
      iframeDoc.write(html)
      iframeDoc.close()
      
      // Wait for content to load
      await new Promise((resolve) => setTimeout(resolve, 500))
      
      // Print
      for (let i = 0; i < this.config.copies; i++) {
        iframe.contentWindow?.print()
        if (i < this.config.copies - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000))
        }
      }
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(iframe)
      }, 1000)
      
      console.log('[v0] Receipt printed successfully')
      return true
    } catch (error) {
      console.log('[v0] Print error:', error)
      return false
    }
  }
  
  // Auto print based on config
  async autoPrint(data: {
    orders: Order[]
    tableNumber: string
    payment: Payment
  }): Promise<boolean> {
    if (this.config.autoPrint) {
      return this.printReceipt(data)
    }
    return false
  }
}

export const printerService = new PrinterService()
