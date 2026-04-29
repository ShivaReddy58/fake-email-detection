import { Navigation } from "@/components/navigation"
import { Card } from "@/components/ui/card"

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-2">API Documentation</h1>
            <p className="text-muted-foreground">Integrate MailGuard into your application</p>
          </div>

          {/* Base URL */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-4">Base URL</h2>
            <div className="p-4 rounded-lg bg-secondary/50 font-mono text-sm text-foreground">
              http://localhost:5000/api
            </div>
          </Card>

          {/* Analyze Endpoint */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-4">Analyze Email</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Endpoint</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-sm text-foreground">POST /analyze</div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Request Body</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-sm text-foreground overflow-x-auto">
                  {`{
  "email_content": "string - Full email content including headers"
}`}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Response</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-xs text-foreground overflow-x-auto">
                  {`{
  "isSpam": boolean,
  "confidence": number (0-1),
  "riskFactors": string[],
  "analysis": "string - Detailed analysis",
  "headers": {
    "spf": "string",
    "dkim": "string",
    "dmarc": "string"
  },
  "phishingIndicators": string[],
  "confidenceBreakdown": {
    "content_analysis": number,
    "sender_reputation": number,
    "link_analysis": number
  }
}`}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Example Request</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-xs text-foreground overflow-x-auto">
                  {`curl -X POST http://localhost:5000/api/analyze \\
  -H "Content-Type: application/json" \\
  -d '{
    "email_content": "From: sender@example.com\\nSubject: Test\\n\\nThis is a test email."
  }'`}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Example Response</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-xs text-foreground overflow-x-auto">
                  {`{
  "isSpam": false,
  "confidence": 0.95,
  "riskFactors": [],
  "analysis": "Email appears to be legitimate based on content analysis.",
  "headers": {
    "spf": "pass",
    "dkim": "pass",
    "dmarc": "pass"
  },
  "phishingIndicators": [],
  "confidenceBreakdown": {
    "content_analysis": 0.92,
    "sender_reputation": 0.98,
    "link_analysis": 0.95
  }
}`}
                </div>
              </div>
            </div>
          </Card>

          {/* Integration Guide */}
          <Card className="p-6 border border-border mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-4">Integration Guide</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">JavaScript/TypeScript</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-xs text-foreground overflow-x-auto">
                  {`const response = await fetch('http://localhost:5000/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email_content: emailText })
});
const result = await response.json();
console.log(result);`}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Python</h3>
                <div className="p-4 rounded-lg bg-secondary/50 font-mono text-xs text-foreground overflow-x-auto">
                  {`import requests

response = requests.post(
  'http://localhost:5000/api/analyze',
  json={'email_content': email_text}
)
result = response.json()
print(result)`}
                </div>
              </div>
            </div>
          </Card>

          {/* Error Handling */}
          <Card className="p-6 border border-border">
            <h2 className="text-2xl font-bold text-foreground mb-4">Error Handling</h2>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/30">
                <h3 className="font-semibold text-destructive mb-2">400 Bad Request</h3>
                <p className="text-sm text-foreground">Missing or invalid email_content parameter</p>
              </div>
              <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/30">
                <h3 className="font-semibold text-destructive mb-2">500 Internal Server Error</h3>
                <p className="text-sm text-foreground">Server error during analysis. Check Flask backend logs.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  )
}
