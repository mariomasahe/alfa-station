"use client"

import { Order, Payment } from "@/lib/types"

interface ReceiptData {
  orders: Order[]
  tableNumber: string
  payment: Payment
}

export function printReceipt(data: ReceiptData) {
  const { orders, tableNumber, payment } = data
  const totalAmount = orders.reduce((sum, order) => sum + order.total, 0)

  const receiptHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Nota Pembayaran - ${tableNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Courier New', monospace;
          padding: 20px;
          max-width: 300px;
          margin: 0 auto;
        }
        .header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 2px dashed #000;
          padding-bottom: 15px;
        }
        .header h1 {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .header p {
          font-size: 12px;
        }
        .info {
          margin-bottom: 15px;
          padding-bottom: 15px;
          border-bottom: 1px dashed #000;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          margin-bottom: 5px;
        }
        .items {
          margin-bottom: 15px;
        }
        .item {
          margin-bottom: 10px;
          font-size: 13px;
        }
        .item-name {
          font-weight: bold;
        }
        .item-details {
          display: flex;
          justify-content: space-between;
          margin-top: 3px;
        }
        .separator {
          border-top: 1px dashed #000;
          margin: 15px 0;
        }
        .total {
          font-size: 16px;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 2px solid #000;
        }
        .payment-method {
          text-align: center;
          margin: 15px 0;
          padding: 10px;
          background: #f0f0f0;
          border-radius: 5px;
          font-weight: bold;
        }
        .footer {
          text-align: center;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 2px dashed #000;
          font-size: 12px;
        }
        @media print {
          body {
            padding: 0;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>ALFA STATION</h1>
        <p>Warnet & Cafe</p>
        <p>Jl. Example No. 123, Indonesia</p>
        <p>Telp: 0812-3456-7890</p>
      </div>

      <div class="info">
        <div class="info-row">
          <span>Meja:</span>
          <span><strong>${tableNumber}</strong></span>
        </div>
        <div class="info-row">
          <span>Tanggal:</span>
          <span>${new Date(payment.paidAt).toLocaleDateString("id-ID")}</span>
        </div>
        <div class="info-row">
          <span>Waktu:</span>
          <span>${new Date(payment.paidAt).toLocaleTimeString("id-ID")}</span>
        </div>
        <div class="info-row">
          <span>No. Transaksi:</span>
          <span>${payment.id.substring(0, 8).toUpperCase()}</span>
        </div>
      </div>

      <div class="items">
        ${orders
          .map(
            (order) => `
          ${order.items
            .map(
              (item) => `
            <div class="item">
              <div class="item-name">${item.name}${item.variantName ? ` (${item.variantName})` : ""}</div>
              <div class="item-details">
                <span>${item.quantity} x Rp ${item.price.toLocaleString("id-ID")}</span>
                <span>Rp ${(item.quantity * item.price).toLocaleString("id-ID")}</span>
              </div>
            </div>
          `
            )
            .join("")}
        `
          )
          .join("")}
      </div>

      <div class="separator"></div>

      <div class="total">
        <span>TOTAL:</span>
        <span>Rp ${totalAmount.toLocaleString("id-ID")}</span>
      </div>

      <div class="payment-method">
        Metode Pembayaran: ${getPaymentMethodName(payment.method)}
      </div>

      <div class="footer">
        <p>Terima kasih atas kunjungan Anda!</p>
        <p>Selamat menikmati!</p>
        <p style="margin-top: 10px; font-size: 10px;">
          Nota ini dicetak pada ${new Date().toLocaleString("id-ID")}
        </p>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 100);
          }, 500);
        }
      </script>
    </body>
    </html>
  `

  const printWindow = window.open("", "_blank", "width=400,height=600")
  if (printWindow) {
    printWindow.document.write(receiptHTML)
    printWindow.document.close()
  }
}

function getPaymentMethodName(method: string): string {
  switch (method) {
    case "cash":
      return "TUNAI"
    case "qris":
      return "QRIS"
    case "transfer":
      return "TRANSFER BANK"
    default:
      return method.toUpperCase()
  }
}
