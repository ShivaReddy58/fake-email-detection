# MailGuard Analysis Reference Card

## Risk Score Breakdown

### URL Analysis Scoring
| Factor | Points | Example |
|--------|--------|---------|
| IP Address (Direct) | 45 | http://192.168.1.1 |
| Domain Spoofing | 40 | paypa1.com |
| IDN Homograph Attack | 35 | xn--g6w.com |
| Non-HTTPS/Standard Port | 15-40 | http://domain.com:8080 |
| Display Text Mismatch | 35 | "Click here" → malicious URL |
| URL Path/Query Issues | 15-25 | Excessive length or encoding |
| Encoding Obfuscation | 15 | &#x3c;script&#x3e; |

### Content Analysis Scoring
| Factor | Points | Examples |
|--------|--------|----------|
| Impersonation Pattern | 15 | "dear customer", "valued member" |
| Payment Request | 12 | "update payment", "billing" |
| Spoofing Indicator | 10 | "verify", "confirm", "click here" |
| Urgency Language | 8 | "urgent", "immediately", "act now" |
| Suspicious Phrase | 15 | "congratulations you won" |
| HTML Encoding | 10 | &#123; &#125; encoding |
| Base64 References | 20 | Multiple base64 mentions |

## Classification Quick Reference

### LEGITIMATE (0-40 points)
- ✓ Few or no suspicious indicators
- ✓ Known sender or verified domain
- ✓ No suspicious links
- ✓ Normal language and structure
- **Action**: Safe to interact

### SUSPICIOUS (40-70 points)
- ⚠ Some phishing indicators present
- ⚠ Unusual link patterns
- ⚠ Minor urgency language
- ⚠ Review before interacting
- **Action**: Verify sender, hover over links

### PHISHING (70-100 points)
- ✗ Strong phishing characteristics
- ✗ Critical URL indicators
- ✗ Multiple risk factors
- ✗ Impersonation attempts
- **Action**: DO NOT CLICK LINKS

## URL Risk Levels

### CRITICAL (80-100)
- Direct IP addresses
- Multiple critical indicators
- Domain spoofing + urgency
- Obvious phishing patterns
- **Example**: http://192.168.1.1/verify-bank-account

### HIGH (60-80)
- Domain typosquatting
- IDN homograph attacks
- Non-standard ports
- Suspicious query strings
- **Example**: paypa1.com, amazo-n.com

### MEDIUM (40-60)
- Unusual URL structure
- URL encoding present
- Minor suspicious indicators
- Generic sender
- **Example**: https://domain.com/verify?account=123

### LOW (0-40)
- Trusted domain
- Normal URL structure
- No suspicious indicators
- Verified sender
- **Example**: https://github.com/user/repo

## Common Phishing Patterns

### Pattern 1: Urgent Account Verification
```
Keywords: verify, confirm, update, urgent, immediately
Risk Indicator: Links + Urgency = HIGH RISK
Example: "Verify your account immediately"
```

### Pattern 2: Payment Request Scam
```
Keywords: payment, credit card, billing, refund
Risk Indicator: Financial terms + Links = HIGH RISK
Example: "Update your payment information"
```

### Pattern 3: Account Compromise Warning
```
Keywords: suspicious activity, unusual login, confirm identity
Risk Indicator: Fear-based language + Links = HIGH RISK
Example: "Suspicious activity detected. Confirm identity now"
```

### Pattern 4: Prize/Reward Claim
```
Keywords: congratulations, winner, claim, prize
Risk Indicator: Urgency + False claims = MEDIUM-HIGH RISK
Example: "Congratulations! Claim your prize now"
```

### Pattern 5: False Sender Spoofing
```
Keywords: noreply, no-reply, donotreply, notifications
Risk Indicator: Generic sender + Links = MEDIUM RISK
Example: From: noreply@bank-security.com
```

## Safe Email Practices

### DO
- ✓ Verify sender email address
- ✓ Hover over links (don't click)
- ✓ Go directly to website instead
- ✓ Call company to verify requests
- ✓ Check for spelling errors
- ✓ Look for generic greetings
- ✓ Be suspicious of urgency

### DON'T
- ✗ Click links in unexpected emails
- ✗ Download attachments from unknown senders
- ✗ Enter credentials on email-linked pages
- ✗ Trust display text over actual URL
- ✗ Fall for urgency tactics
- ✗ Reply to suspicious emails
- ✗ Open email with images enabled initially

## Legitimate Email Indicators

### Domain Reputation
- Known company domains (google.com, apple.com)
- Proper domain structure (no typos)
- HTTPS connections
- Standard ports (80, 443)

### Sender Characteristics
- Official company email address
- Proper sender format (name <email@domain>)
- Consistent branding
- Professional language

### Link Patterns
- Links match company domain
- HTTPS protocol
- Clear, descriptive URLs
- No excessive parameters

### Content Quality
- Proper grammar and spelling
- Personalized greeting
- Clear purpose
- Professional formatting

## Analysis Metrics

### URL Extraction
- **Supported Formats**: http://, https://, ftp://, www., email@domain
- **Deduplication**: Removes duplicate URLs
- **Validation**: Checks URL structure and format

### Similarity Detection
- **Algorithm**: Levenshtein distance
- **Threshold**: 75% match = flag as spoofing
- **Targets**: Banking, social, email, shopping, tech brands

### Risk Calculation
- **Max Score**: 100 points
- **Confidence Range**: 25-95%
- **Update Frequency**: Real-time
- **False Positive Rate**: <5% (target)

## API Response Structure

```json
{
  "classification": "PHISHING|SUSPICIOUS|LEGITIMATE",
  "confidence": 0-100,
  "riskScore": 0-100,
  "riskFactors": ["indicator1", "indicator2"],
  "links": [
    {
      "url": "string",
      "riskLevel": "LOW|MEDIUM|HIGH|CRITICAL",
      "suspiciousScore": 0-100,
      "indicators": ["danger1", "danger2"]
    }
  ],
  "contentAnalysis": {
    "urgencyIndicators": [],
    "spoofingIndicators": [],
    "paymentRequestIndicators": [],
    "impersonationIndicators": []
  }
}
```

## Confidence Scoring Formula

### For LEGITIMATE
```
Confidence = Max(100 - riskScore, 25)
Range: 25-100% (minimum 25% confidence)
```

### For SUSPICIOUS
```
Confidence = riskScore / 2
Range: 20-50% (middle range)
```

### For PHISHING
```
Confidence = Min(riskScore, 95)
Range: 70-95% (high confidence)
```

---

**Last Updated**: 2026-03-23
**Version**: 3.0 (Final Release)
