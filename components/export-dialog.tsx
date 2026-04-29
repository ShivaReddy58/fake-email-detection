"use client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileJson, FileText, File } from "lucide-react"
import { exportAsJSON, exportAsCSV, exportAsPDF } from "@/lib/export-utils"

interface ExportDialogProps {
  data: any[]
  isOpen: boolean
  onClose: () => void
}

export function ExportDialog({ data, isOpen, onClose }: ExportDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md border border-border">
        <div className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">Export Analysis Results</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Choose a format to export {data.length} analysis result{data.length !== 1 ? "s" : ""}
          </p>

          <div className="space-y-3 mb-6">
            <Button
              onClick={() => {
                exportAsJSON(data)
                onClose()
              }}
              variant="outline"
              className="w-full justify-start bg-transparent"
            >
              <FileJson className="w-4 h-4 mr-2" />
              Export as JSON
            </Button>
            <Button
              onClick={() => {
                exportAsCSV(data)
                onClose()
              }}
              variant="outline"
              className="w-full justify-start bg-transparent"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export as CSV
            </Button>
            <Button
              onClick={() => {
                exportAsPDF(data)
                onClose()
              }}
              variant="outline"
              className="w-full justify-start bg-transparent"
            >
              <File className="w-4 h-4 mr-2" />
              Export as HTML
            </Button>
          </div>

          <Button onClick={onClose} variant="outline" className="w-full bg-transparent">
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  )
}
