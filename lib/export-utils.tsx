interface AnalysisEntry {
  id: string
  content: string
  result: any
  timestamp: Date
}

export function exportAsJSON(data: AnalysisEntry[], filename?: string) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: "application/json" })
  downloadFile(blob, filename || `analysis-${Date.now()}.json`)
}

export function exportAsCSV(data: AnalysisEntry[], filename?: string) {
  const headers = ["Date", "Type", "Confidence", "Risk Factors", "Content Preview"]
  const rows = data.map((entry) => [
    entry.timestamp.toLocaleString(),
    entry.result.isSpam ? "Spam" : "Legitimate",
    (entry.result.confidence * 100).toFixed(1) + "%",
    entry.result.riskFactors?.join("; ") || "N/A",
    entry.content.substring(0, 100).replace(/"/g, '""'),
  ])

  const csv = [headers.map((h) => `"${h}"`).join(","), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join(
    "\n",
  )

  const blob = new Blob([csv], { type: "text/csv" })
  downloadFile(blob, filename || `analysis-${Date.now()}.csv`)
}

export function exportAsPDF(data: AnalysisEntry[], filename?: string) {
  // Simple PDF generation using HTML
  let html = `
    <html>
      <head>
        <title>Email Analysis Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .spam { color: #d32f2f; }
          .legitimate { color: #388e3c; }
        </style>
      </head>
      <body>
        <h1>Email Analysis Report</h1>
        <p>Generated on ${new Date().toLocaleString()}</p>
        <table>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Confidence</th>
            <th>Content Preview</th>
          </tr>
  `

  data.forEach((entry) => {
    const type = entry.result.isSpam ? "Spam" : "Legitimate"
    const className = entry.result.isSpam ? "spam" : "legitimate"
    html += `
      <tr>
        <td>${entry.timestamp.toLocaleString()}</td>
        <td class="${className}">${type}</td>
        <td>${(entry.result.confidence * 100).toFixed(1)}%</td>
        <td>${entry.content.substring(0, 100)}</td>
      </tr>
    `
  })

  html += `
        </table>
      </body>
    </html>
  `

  const blob = new Blob([html], { type: "text/html" })
  downloadFile(blob, filename || `analysis-${Date.now()}.html`)
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
