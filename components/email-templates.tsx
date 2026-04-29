"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, ChevronDown } from "lucide-react"
import { useState } from "react"

interface EmailTemplate {
  id: string
  name: string
  category: "phishing" | "spam" | "legitimate" | "suspicious"
  description: string
  content: string
}

const templates: EmailTemplate[] = [
  {
    id: "phishing-1",
    name: "Urgent Account Verification",
    category: "phishing",
    description: "Classic phishing attempt requesting account verification",
    content: `From: security@paypa1.com
Subject: Urgent: Verify Your Account Now

Dear Valued Customer,

We have detected unusual activity on your account. Please verify your information immediately by clicking the link below:

https://paypa1-verify.com/account/verify?user=12345

If you do not verify within 24 hours, your account will be suspended.

Best regards,
PayPal Security Team`,
  },
  {
    id: "phishing-2",
    name: "Prize Winner Notification",
    category: "phishing",
    description: "Fake prize/lottery notification",
    content: `From: lottery@winningnotice.com
Subject: Congratulations! You've Won $1,000,000!

Dear Winner,

You have been selected as a lucky winner in our international lottery draw!

To claim your prize, please provide:
- Full Name
- Date of Birth
- Bank Account Details
- Social Security Number

Click here to claim: https://winningnotice.com/claim?id=xyz123

Congratulations!`,
  },
  {
    id: "spam-1",
    name: "Generic Marketing Email",
    category: "spam",
    description: "Typical spam marketing email",
    content: `From: marketing@cheapdeals.com
Subject: AMAZING DEALS - 90% OFF TODAY ONLY!!!

BUY NOW!!! LIMITED TIME OFFER!!!

Get our products at unbelievable prices:
- Weight Loss Pills - $9.99
- Luxury Watches - $19.99
- Designer Handbags - $29.99

CLICK HERE TO SHOP NOW: https://cheapdeals.com/shop?utm_spam=true

Unsubscribe | Privacy Policy`,
  },
  {
    id: "legitimate-1",
    name: "Order Confirmation",
    category: "legitimate",
    description: "Legitimate order confirmation email",
    content: `From: orders@amazon.com
Subject: Order Confirmation - #123-456-789

Hello John,

Thank you for your order! Here are your order details:

Order Number: 123-456-789
Order Date: January 15, 2024
Total: $49.99

Items:
- Wireless Headphones (1x) - $49.99

Estimated Delivery: January 18-20, 2024

Track your order: https://amazon.com/orders/123456789

Thank you for shopping with us!`,
  },
  {
    id: "legitimate-2",
    name: "Password Reset Request",
    category: "legitimate",
    description: "Legitimate password reset email",
    content: `From: security@github.com
Subject: Password Reset Request

Hi Developer,

We received a request to reset your password. If you made this request, click the link below:

https://github.com/password-reset/abc123def456

This link expires in 24 hours.

If you didn't request this, you can ignore this email.

GitHub Security Team`,
  },
  {
    id: "suspicious-1",
    name: "Suspicious Invoice",
    category: "suspicious",
    description: "Suspicious invoice with unusual sender",
    content: `From: billing@invoices-secure.net
Subject: Invoice #INV-2024-001 - Payment Required

Dear Customer,

Please find attached your invoice for services rendered.

Invoice Number: INV-2024-001
Amount Due: $599.00
Due Date: January 20, 2024

Please remit payment to:
Bank Transfer: Account 123456789
Wire: SWIFT CODE XYZ123

Click to view invoice: https://invoices-secure.net/view?id=inv001

Thank you`,
  },
]

export function EmailTemplates() {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const categories = {
    phishing: { label: "Phishing", color: "bg-destructive/10 text-destructive" },
    spam: { label: "Spam", color: "bg-yellow-600/10 text-yellow-600" },
    legitimate: { label: "Legitimate", color: "bg-green-600/10 text-green-600" },
    suspicious: { label: "Suspicious", color: "bg-orange-600/10 text-orange-600" },
  }

  return (
    <div className="space-y-4">
      {templates.map((template) => (
        <Card
          key={template.id}
          className="border border-border overflow-hidden hover:border-primary/50 transition-colors"
        >
          <button
            onClick={() => setExpandedId(expandedId === template.id ? null : template.id)}
            className="w-full p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1 text-left">
              <div>
                <h3 className="font-semibold text-foreground">{template.name}</h3>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                  categories[template.category].color
                }`}
              >
                {categories[template.category].label}
              </span>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-muted-foreground transition-transform ${
                expandedId === template.id ? "rotate-180" : ""
              }`}
            />
          </button>

          {expandedId === template.id && (
            <div className="border-t border-border p-4 bg-secondary/30">
              <div className="mb-4 p-3 rounded-lg bg-background border border-border font-mono text-xs text-foreground max-h-48 overflow-y-auto whitespace-pre-wrap break-words">
                {template.content}
              </div>
              <Button
                onClick={() => handleCopy(template.content, template.id)}
                variant="outline"
                size="sm"
                className="bg-transparent"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copiedId === template.id ? "Copied!" : "Copy Template"}
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}
