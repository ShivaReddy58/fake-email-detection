"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface SampleEmailsProps {
  onSelect: (content: string) => void
}

export function SampleEmails({ onSelect }: SampleEmailsProps) {
  const samples = [
    {
      title: "Phishing Email",
      preview: "Urgent: Verify your account immediately...",
      content: `From: security@paypa1.com
Subject: Urgent: Verify Your Account Immediately

Dear Customer,

We have detected suspicious activity on your account. Please click the link below to verify your identity immediately:

https://paypa1-verify.com/confirm?id=12345

If you do not verify within 24 hours, your account will be suspended.

Best regards,
PayPal Security Team`,
    },
    {
      title: "Legitimate Email",
      preview: "Your order has been shipped...",
      content: `From: orders@amazon.com
Subject: Your order has been shipped

Hello,

Your order #123-456-789 has been shipped!

Tracking Number: 1Z999AA10123456784

You can track your package at: https://www.amazon.com/gp/tracking

Thank you for your purchase!

Amazon.com`,
    },
    {
      title: "Malware Email",
      preview: "You have won a prize!...",
      content: `From: winner@lottery-prize.net
Subject: You have won a prize! Claim now!

Congratulations!

You have been selected as a winner of $1,000,000!

To claim your prize, please download and open the attached file: claim_prize.exe

Act now before this offer expires!

Lottery Commission`,
    },
  ]

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-foreground mb-4">Try Sample Emails</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {samples.map((sample, idx) => (
          <Card key={idx} className="p-4 border border-border hover:border-primary/50 transition-colors">
            <h4 className="font-semibold text-foreground mb-2">{sample.title}</h4>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{sample.preview}</p>
            <Button onClick={() => onSelect(sample.content)} variant="outline" size="sm" className="w-full">
              Use Sample
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
