# Advanced Email Analysis System - Complete Documentation

## Overview

MailGuard now features enterprise-grade email analysis with sophisticated URL detection, phishing pattern recognition, and content analysis. The system analyzes emails across multiple dimensions to provide accurate spam/phishing classification.

## Analysis Components

### 1. URL/Link Analysis (`/lib/link-analyzer.ts`)

#### Comprehensive URL Extraction
- **Standard HTTPS/HTTP URLs**: `https://example.com`
- **www URLs**: `www.example.com` 
- **Email addresses**: `user@domain.com`
- **Deduplication**: Removes duplicate URLs automatically

#### Advanced Link Scoring (0-100)
Each URL is analyzed across 10+ security dimensions:

##### IP Address Detection (45 points)
- Direct IP addresses instead of domains (0.0.0.0 format)
- Invalid IP address ranges detected
- Example: `http://192.168.1.1` = CRITICAL RISK

##### Domain Spoofing Detection (40 points)
- Typosquatting detection (paypa1.com, amaz0n.com)
- String similarity algorithm with 75% threshold
- Targets banking, social, email, shopping, tech brands

##### Internationalization (IDN) Attacks (35 points)
- XN-- prefix detection (Unicode homograph attacks)
- Similar-looking character substitution
- Example: `https://xn--g6w.com` (looks like google.com)

##### URL Structure Analysis (15-25 points)
- Excessive path depth (>15 segments)
- Unusually long query strings (>200 chars)
- Suspicious parameter patterns
- Encoded URL segments

##### Protocol & Port Checks (15-40 points)
- Non-HTTPS protocols (FTP, FILE, etc.)
- Non-standard ports (<1024 or >65535)
- Example: `http://192.168.1.1:8080` = HIGH RISK

##### Display Text Mismatch (35 points)
- Anchor text differs from actual URL
- Classic phishing tactic
- Example: "Click here to verify account" → hidden URL to malicious site

#### Risk Levels
- **LOW**: 0-40 points
- **MEDIUM**: 40-60 points
- **HIGH**: 60-80 points
- **CRITICAL**: 80-100 points

### 2. Content Analysis (`/app/api/analyze/route.ts`)

#### Urgency Language Detection (8 points each)
Keywords triggering urgency indicators:
- `urgent`, `immediately`, `act now`, `verify now`
- `confirm identity`, `validate account`, `update required`
- `limited time`, `expires`

#### Payment Request Analysis (12 points each)
Detects financial pressure tactics:
- `payment`, `credit card`, `banking`, `account`
- `update payment`, `billing`, `refund`

#### Spoofing Indicators (10 points each)
Social engineering patterns:
- `confirm`, `verify`, `validate`, `authenticate`
- `click here`, `reset password`, `confirm password`

#### Impersonation Detection (15 points each)
False identity claims:
- `dear customer`, `dear user`, `dear member`
- `account holder`, `valued customer`

#### Suspicious Phrase Patterns (15 points each)
Regex-based detection:
- `congratulations, you've won!`
- `claim your prize/reward`
- `verify your account/identity`
- `update your payment`
- `suspicious activity detected`
- `re-activate your account`

#### Technical Indicators
- **HTML Encoding**: `&#` sequences (10 points) - obfuscation tactic
- **Base64 References**: Multiple base64 mentions (20 points) - potential malware
- **Attachments**: Combined with links increases risk (10 points)

### 3. Final Classification

#### Classification Types
1. **LEGITIMATE** (0-40 risk score)
   - Few or no phishing indicators
   - Normal sender patterns
   - Safe links or no links
   - Safe for interaction

2. **SUSPICIOUS** (40-70 risk score)
   - Multiple minor indicators
   - Unusual patterns detected
   - Some risky links
   - Caution recommended

3. **PHISHING** (70-100 risk score)
   - Strong phishing characteristics
   - Critical URL indicators
   - Multiple risk factors
   - DO NOT INTERACT

#### Confidence Scoring
- **Legitimate**: 100 - riskScore (minimum 25%)
- **Suspicious**: riskScore / 2 (40-70%)
- **Phishing**: Min(riskScore, 95%) (70-95%)

## Response Structure

```json
{
  "isSpam": true,
  "classification": "PHISHING",
  "confidence": 92,
  "riskScore": 78,
  "riskFactors": [
    "CRITICAL RISK link(s) detected",
    "Contains urgency keyword: urgent",
    "Payment-related keyword: payment"
  ],
  "links": [
    {
      "url": "http://192.168.1.1/verify",
      "domain": "192.168.1.1",
      "suspiciousScore": 85,
      "riskLevel": "CRITICAL",
      "indicators": [
        "Direct IP address used (major phishing indicator)",
        "Display text differs from actual URL"
      ],
      "isPhishing": true
    }
  ],
  "phishingRiskScore": 85,
  "suspiciousLinkCount": 1,
  "criticalLinkCount": 1,
  "contentAnalysis": {
    "urgencyIndicators": ["Contains urgency keyword: urgent"],
    "spoofingIndicators": ["Spoofing indicator: verify"],
    "paymentRequestIndicators": ["Payment-related keyword: payment"],
    "impersonationIndicators": []
  }
}
```

## Detection Accuracy

### What Gets Detected Well
- Phishing links with IP addresses
- Domain typosquatting (paypa1.com)
- IDN homograph attacks
- Obvious urgency language + links combination
- Payment request scams
- Account verification requests
- Sender spoofing attempts

### Limitations
- Advanced obfuscation techniques
- Zero-day phishing patterns
- Sophisticated legitimate marketing emails
- Context-dependent analysis (language, industry)

## Best Practices

1. **Always verify sender** - Check email header and domain carefully
2. **Hover over links** - See actual URL before clicking
3. **Be suspicious of urgency** - Legitimate companies rarely demand immediate action
4. **Check authentication** - Look for SPF/DKIM/DMARC headers
5. **Contact directly** - Call company phone number to verify requests
6. **Never click unsolicited links** - Go directly to website instead

## Technical Details

### URL Parsing
- Handles both absolute and relative URLs
- Supports special characters and encoding
- Validates hostname and port numbers
- Extracts and analyzes query parameters

### String Similarity Algorithm
- Levenshtein distance for typo detection
- Threshold: 75% similarity to flag as spoofing
- Case-insensitive comparison
- Character-level analysis

### Security Architecture
- Client-side content analysis
- Server-side URL validation
- No email storage or logging
- HTTPS only for all communications

## Future Enhancements

- Machine learning model integration
- Real-time URL reputation lookup
- Email header validation (SPF/DKIM/DMARC)
- Attachment scanning
- Neural network-based content classification
- Integration with threat intelligence feeds
