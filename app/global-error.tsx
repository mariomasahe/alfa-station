"use client"

import { useEffect } from "react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Global error:", error)
  }, [error])

  return (
    <html lang="id">
      <body>
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "linear-gradient(to bottom right, #030712, #111827, #000000)",
          color: "white",
          padding: "20px",
          fontFamily: "system-ui, sans-serif"
        }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>Sistem Error</h1>
          <p style={{ marginBottom: "2rem", color: "#9ca3af" }}>
            Terjadi kesalahan sistem. Silakan muat ulang halaman.
          </p>
          <button
            onClick={reset}
            style={{
              padding: "12px 24px",
              background: "white",
              color: "black",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "500"
            }}
          >
            Muat Ulang
          </button>
        </div>
      </body>
    </html>
  )
}
