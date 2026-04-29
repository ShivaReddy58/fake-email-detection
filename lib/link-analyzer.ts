interface LinkAnalysis {
  url: string;
  suspiciousScore: number;
  indicators: string[];
  isPhishing: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  domain?: string;
  displayText?: string;
}

// URL extraction patterns - comprehensive regex patterns
const URL_PATTERNS = [
  // Standard URLs with protocols (http, https, ftp, ftps)
  /(?:https?|ftps?):\/\/[^\s<>"{}|\\^`\[\]]+(?:[a-zA-Z0-9/])/gi,
  // URLs starting with www (with or without protocol)
  /www\.[^\s<>"{}|\\^`\[\]]+(?:[a-zA-Z0-9/])/gi,
  // Common shortened URLs
  /(?:bit\.ly|tinyurl\.com|short\.link|ow\.ly|goo\.gl)\/[^\s<>"{}|\\^`\[\]]+/gi,
  // mailto: links
  /mailto:[^\s<>"{}|\\^`\[\]]+/gi,
];

// Legitimate domains that should have lower scores
const LEGITIMATE_DOMAINS = new Set([
  'github.com', 'github.io', 'raw.githubusercontent.com',
  'google.com', 'googleapis.com', 'googleusercontent.com', 'google.co.uk',
  'microsoft.com', 'microsoft365.com', 'office.com', 'office365.com',
  'amazon.com', 'aws.amazon.com', 'amazonaws.com',
  'apple.com', 'icloud.com', 'appleseed.apple.com',
  'stackoverflow.com', 'stackexchange.com',
  'mozilla.org', 'firefox.com',
  'linkedin.com',
  'facebook.com', 'messenger.com', 'fb.me',
  'twitter.com', 'x.com', 't.co',
  'slack.com', 'slack-edge.com',
  'discord.com', 'discordapp.com',
  'gitlab.com', 'gitlab.io',
  'bitbucket.org', 'bitbucket.io',
  'vercel.com', 'vercel.app',
  'github.com', 'githubusercontent.com',
  'googleapis.com', 'gstatic.com',
  'cloudflare.com', 'cdn.jsdelivr.net',
  'npmjs.com', 'npm.im',
]);

// Known phishing domains database (common phishing targets)
const PHISHING_KEYWORDS = {
  banking: ['paypal', 'bank', 'chase', 'wellsfargo', 'bofa', 'citibank', 'hsbc'],
  social: ['facebook', 'instagram', 'twitter', 'linkedin', 'snapchat'],
  email: ['gmail', 'outlook', 'yahoo', 'protonmail'],
  shopping: ['amazon', 'ebay', 'aliexpress', 'alibaba'],
  tech: ['apple', 'microsoft', 'google', 'adobe'],
};

export function extractLinks(emailContent: string): string[] {
  const allMatches = new Set<string>();

  // Apply all URL patterns
  URL_PATTERNS.forEach(pattern => {
    let match;
    const regex = new RegExp(pattern.source, 'gi');
    
    while ((match = regex.exec(emailContent)) !== null) {
      let url = match[0];
      
      // Clean up URL - remove trailing punctuation and special characters
      url = url
        .replace(/[,;.:!?\)]+$/, '') // Remove trailing punctuation
        .replace(/[<>"{}|\\^`\[\]]+$/, '') // Remove trailing special chars
        .replace(/\)+$/, '') // Remove trailing parentheses
        .trim();
      
      // Additional validation
      if (url.length > 5 && !url.endsWith('.') && !url.endsWith('-')) {
        // Ensure it's a valid URL format
        if (isValidUrl(url)) {
          allMatches.add(url);
        }
      }
    }
  });

  return Array.from(allMatches);
}

function isValidUrl(url: string): boolean {
  try {
    // Try to parse as URL
    if (url.startsWith('mailto:')) {
      return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url);
    }
    
    // For other URLs, check basic structure
    if (!url.includes('.')) return false;
    
    // Has at least one dot and reasonable length
    return url.length >= 5 && (url.startsWith('http') || url.startsWith('www') || url.startsWith('ftp'));
  } catch {
    return false;
  }
}

export function analyzeLink(url: string, displayText?: string): LinkAnalysis {
  let suspiciousScore = 0;
  const indicators: string[] = [];
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';

  try {
    // Normalize URL
    let urlToParse = url.trim();
    if (!urlToParse.startsWith('http') && !urlToParse.startsWith('ftp')) {
      urlToParse = 'https://' + urlToParse;
    }

    const parsedUrl = new URL(urlToParse);
    const hostname = (parsedUrl.hostname || '').toLowerCase();
    const pathname = parsedUrl.pathname || '';
    const search = parsedUrl.search || '';
    const protocol = parsedUrl.protocol || '';

    if (!hostname) {
      throw new Error('Invalid URL: no hostname');
    }

    // ============ IP ADDRESS CHECKS ============
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (ipPattern.test(hostname)) {
      suspiciousScore += 45;
      indicators.push('Direct IP address used (major phishing indicator)');
      if (!isValidIPAddress(hostname)) {
        suspiciousScore += 10;
        indicators.push('Invalid IP address format');
      }
    }

    // ============ INTERNATIONALIZATION CHECKS ============
    if (hostname.includes('xn--')) {
      suspiciousScore += 35;
      indicators.push('Internationalized domain (IDN homograph attack risk)');
    }

    // ============ DOMAIN SPOOFING CHECKS ============
    const domainParts = hostname.split('.');
    const mainDomain = domainParts[domainParts.length - 2] + '.' + domainParts[domainParts.length - 1];

    // Check against legitimate domains
    const isLegitimate = LEGITIMATE_DOMAINS.has(mainDomain) || 
                         LEGITIMATE_DOMAINS.has(hostname);

    if (!isLegitimate) {
      // Check for domain typosquatting
      for (const [category, brands] of Object.entries(PHISHING_KEYWORDS)) {
        for (const brand of brands) {
          const similarity = calculateSimilarity(mainDomain.split('.')[0], brand);
          if (similarity > 0.75 && similarity < 1.0) {
            suspiciousScore += 40;
            indicators.push(`Domain mimics "${brand}" (${Math.round(similarity * 100)}% match)`);
            break;
          }
        }
      }

      // Check for suspicious domain characteristics
      if (domainParts[0].match(/^\d+$/)) {
        suspiciousScore += 20;
        indicators.push('Subdomain is purely numeric');
      }

      if (domainParts[0].length > 30) {
        suspiciousScore += 15;
        indicators.push('Extremely long subdomain (obfuscation tactic)');
      }
    }

    // ============ URL STRUCTURE CHECKS ============
    const pathSegments = pathname.split('/').filter(p => p);

    if (pathSegments.length > 15) {
      suspiciousScore += 20;
      indicators.push('Excessive URL path depth');
    }

    if (search.length > 200) {
      suspiciousScore += 25;
      indicators.push('Unusually long query string (potential parameter injection)');
    }

    if (search.match(/=[^&]*=[^&]*/)) {
      suspiciousScore += 15;
      indicators.push('Suspicious query parameter pattern');
    }

    // ============ PORT CHECKS ============
    if (parsedUrl.port) {
      const port = parseInt(parsedUrl.port);
      if (port < 1024 && port !== 80 && port !== 443) {
        suspiciousScore += 20;
        indicators.push(`Non-standard privileged port used: ${port}`);
      } else if (port > 65535) {
        suspiciousScore += 30;
        indicators.push('Invalid port number');
      }
    }

    // ============ PROTOCOL CHECKS ============
    if (protocol === 'file:') {
      suspiciousScore += 40;
      indicators.push('Local file protocol (critical security risk)');
    }

    if (protocol !== 'https:' && protocol !== 'http:' && protocol !== 'ftp:') {
      suspiciousScore += 25;
      indicators.push(`Unusual protocol: ${protocol}`);
    }

    // ============ TEXT MISMATCH CHECKS ============
    if (displayText && displayText !== url) {
      const displayUrl = extractUrlFromText(displayText);
      if (displayUrl && displayUrl !== url) {
        suspiciousScore += 35;
        indicators.push('Display text differs from actual URL (classic phishing tactic)');
      }
    }

    // ============ ENCODING CHECKS ============
    if (url.includes('%')) {
      suspiciousScore += 15;
      indicators.push('URL contains encoded characters');
    }

    // ============ FINAL SCORING ============
    suspiciousScore = Math.min(Math.max(suspiciousScore, 0), 100);

    // Determine risk level
    if (suspiciousScore >= 80) riskLevel = 'CRITICAL';
    else if (suspiciousScore >= 60) riskLevel = 'HIGH';
    else if (suspiciousScore >= 40) riskLevel = 'MEDIUM';
    else riskLevel = 'LOW';

  } catch (error) {
    console.error('[v0] URL analysis error:', url, error);
    suspiciousScore = 25;
    indicators.push('Malformed or unparseable URL');
    riskLevel = 'MEDIUM';
  }

  return {
    url,
    domain: parseHostname(url),
    displayText,
    suspiciousScore,
    indicators,
    isPhishing: suspiciousScore > 50,
    riskLevel,
  };
}

function isValidIPAddress(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every(part => {
    const num = parseInt(part);
    return !isNaN(num) && num >= 0 && num <= 255;
  });
}

function parseHostname(url: string): string {
  try {
    let normalizedUrl = url;
    if (!url.startsWith('http') && !url.startsWith('ftp')) {
      normalizedUrl = 'https://' + url;
    }
    return new URL(normalizedUrl).hostname || url;
  } catch {
    return url;
  }
}

function extractUrlFromText(text: string): string | null {
  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/i;
  const match = text.match(urlRegex);
  return match ? match[0] : null;
}

function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  if (s1 === s2) return 1.0;
  
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const costs = [];
  
  for (let i = 0; i <= str1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= str2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (str1.charAt(i - 1) !== str2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) {
      costs[str2.length] = lastValue;
    }
  }
  
  return costs[str2.length];
}

export function analyzeEmailLinks(emailContent: string): {
  links: LinkAnalysis[];
  phishingRiskScore: number;
  suspiciousLinkCount: number;
  criticalLinkCount: number;
} {
  const links = extractLinks(emailContent);
  const analyses = links.map(link => analyzeLink(link));
  
  const phishingLinks = analyses.filter(a => a.isPhishing);
  const criticalLinks = analyses.filter(a => a.riskLevel === 'CRITICAL');
  
  const phishingRiskScore = analyses.length > 0
    ? Math.round(analyses.reduce((sum, a) => sum + a.suspiciousScore, 0) / analyses.length)
    : 0;

  return {
    links: analyses,
    phishingRiskScore,
    suspiciousLinkCount: phishingLinks.length,
    criticalLinkCount: criticalLinks.length,
  };
}
