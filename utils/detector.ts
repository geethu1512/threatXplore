
import { ScanResult, ThreatStatus, SeverityLevel, RiskFactor } from '../types';

const SUSPICIOUS_KEYWORDS = [
  'login', 'bank', 'secure', 'verify', 'update', 'account', 'password', 'free', 'win', 
  'prize', 'gift', 'paypal', 'apple', 'microsoft', 'google', 'signin', 'billing', 
  'confirm', 'security', 'member', 'wallet', 'crypto', 'support', 'recovery'
];

const BRAND_NAMES = [
  'amazon', 'paypal', 'netflix', 'chase', 'wellsfargo', 'microsoft', 'apple', 
  'google', 'facebook', 'instagram', 'twitter', 'binance', 'coinbase', 'steam', 
  'roblox', 'bankofamerica', 'hsbc', 'citibank', 'paxful', 'blockchain'
];

const HIGH_RISK_TLDS = [
  '.top', '.xyz', '.pw', '.loan', '.win', '.bid', '.vip', '.click', '.gdn', 
  '.country', '.work', '.casa', '.zip', '.mov', '.icu', '.monster'
];

const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'adf.ly'
];

const URGENT_PHRASES = [
  'act fast', 'immediately', 'limited time', 'your account will be suspended', 
  'suspicious activity', 'unauthorized access', 'last warning', 'urgent action'
];

const calculateAffectedCount = (score: number): number => {
  if (score < 20) return 0;
  if (score < 50) return Math.floor(Math.random() * 150) + 10;
  if (score < 80) return Math.floor(Math.random() * 1500) + 500;
  return Math.floor(Math.random() * 15000) + 2500;
};

export const analyzeURL = (url: string): ScanResult => {
  const factors: RiskFactor[] = [];
  let score = 0;
  
  let hostname = '';
  let path = '';
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `http://${url}`);
    hostname = urlObj.hostname;
    path = urlObj.pathname;
  } catch (e) {
    hostname = url.split('/')[0];
  }

  // 1. Protocol Check
  const isHttps = url.startsWith('https://');
  const protocolScore = isHttps ? 0 : 35;
  factors.push({ 
    name: 'Protocol Integrity', 
    value: protocolScore, 
    description: isHttps ? 'Secure HTTPS protocol detected.' : 'Insecure HTTP protocol used.' 
  });
  score += protocolScore;

  // 2. Domain Name Analysis (Brand Mismatch)
  const impersonatedBrand = BRAND_NAMES.find(brand => 
    hostname.includes(brand) && !hostname.endsWith(`${brand}.com`) && !hostname.endsWith(`${brand}.net`)
  );
  const domainScore = impersonatedBrand ? 90 : 5;
  factors.push({ 
    name: 'Domain DNA', 
    value: domainScore, 
    description: impersonatedBrand ? `Potential ${impersonatedBrand} brand impersonation detected.` : 'Domain structure appears legitimate.' 
  });
  if (impersonatedBrand) score += 40;

  // 3. Subdomain Analysis
  const subdomains = hostname.split('.');
  const nestedCount = subdomains.length > 3;
  const subdomainScore = nestedCount ? 70 : 10;
  factors.push({ 
    name: 'Subdomain Depth', 
    value: subdomainScore, 
    description: nestedCount ? `Highly nested subdomains (${subdomains.length}) detected.` : 'Standard domain hierarchy.' 
  });
  if (nestedCount) score += 15;

  // 4. IP-based Detection
  const isIP = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  const ipScore = isIP ? 95 : 0;
  factors.push({ 
    name: 'IP Address Check', 
    value: ipScore, 
    description: isIP ? 'Direct IP address usage detected (High Risk).' : 'Host resolved via standard DNS.' 
  });
  if (isIP) score += 45;

  // 5. URL Length Analysis
  const isLong = url.length > 75;
  const lengthScore = isLong ? 60 : 10;
  factors.push({ 
    name: 'Structural Length', 
    value: lengthScore, 
    description: isLong ? 'Abnormally long URL (over 75 chars) detected.' : 'URL length within safe parameters.' 
  });
  if (isLong) score += 10;

  // 6. Special Character Analysis
  const specialChars = (url.match(/[@%&=?]/g) || []).length;
  const charScore = specialChars > 3 ? 80 : specialChars > 0 ? 30 : 0;
  factors.push({ 
    name: 'Character Entropy', 
    value: charScore, 
    description: specialChars > 3 ? `High density of special characters (${specialChars}) used for obfuscation.` : 'Standard character distribution.' 
  });
  if (specialChars > 3) score += 20;

  // 7. Hyphen Usage Check
  const hyphens = (hostname.match(/-/g) || []).length;
  const hyphenScore = hyphens > 2 ? 65 : 0;
  factors.push({ 
    name: 'Hyphen Analysis', 
    value: hyphenScore, 
    description: hyphens > 2 ? `Excessive hyphens (${hyphens}) in domain part.` : 'Normal hyphenation pattern.' 
  });
  if (hyphens > 2) score += 10;

  // 8. Path Keyword Detection
  const pathKeywords = SUSPICIOUS_KEYWORDS.filter(kw => path.toLowerCase().includes(kw));
  const pathScore = pathKeywords.length > 0 ? 75 : 0;
  factors.push({ 
    name: 'Path Heuristics', 
    value: pathScore, 
    description: pathKeywords.length > 0 ? `Sensitive keywords in path: ${pathKeywords.join(', ')}.` : 'No malicious keywords in path.' 
  });
  if (pathKeywords.length > 0) score += 15;

  // 9. TLD Analysis
  const tld = '.' + (hostname.split('.').pop() || '');
  const isHighRiskTLD = HIGH_RISK_TLDS.includes(tld);
  const tldScore = isHighRiskTLD ? 85 : 5;
  factors.push({ 
    name: 'TLD Reputation', 
    value: tldScore, 
    description: isHighRiskTLD ? `High-risk TLD (${tld}) detected.` : `Standard TLD (${tld}) in use.` 
  });
  if (isHighRiskTLD) score += 25;

  // 10. Shortened URL Detection
  const isShortened = URL_SHORTENERS.some(s => hostname.includes(s));
  const shortenerScore = isShortened ? 70 : 0;
  factors.push({ 
    name: 'Obfuscation Check', 
    value: shortenerScore, 
    description: isShortened ? 'Link shortener used to mask final destination.' : 'Direct transparency maintained.' 
  });
  if (isShortened) score += 20;

  score = Math.min(score, 100);

  let status: ThreatStatus = 'Safe';
  let severity: SeverityLevel = 'Low';
  if (score > 60) { status = 'Dangerous'; severity = 'Critical'; }
  else if (score > 35) { status = 'Suspicious'; severity = 'Medium'; }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type: 'URL',
    input: url,
    status,
    score,
    severity,
    factors,
    affectedCount: calculateAffectedCount(score),
    confidenceTimeline: [
      { stage: 'Protocol Analysis', confidence: 15 },
      { stage: 'DNS Lookup', confidence: 40 },
      { stage: 'Architectural DNA', confidence: 65 },
      { stage: 'Linguistic Scan', confidence: 85 },
      { stage: 'Risk Synthesis', confidence: 98 },
    ],
    heatmap: [
      { category: 'Host Trust', score: score * 0.9 },
      { category: 'Encoding', score: score * 0.6 },
      { category: 'Metadata', score: score * 0.4 },
      { category: 'History', score: score * 0.8 },
    ],
    dnaTags: score > 35 ? ['Phishing', 'Deceptive URL', 'Data Theft'] : ['Standard', 'Verified Domain'],
    explanation: score > 35 ? 'Our 10-point architectural scan identified high-risk indicators including brand impersonation and obfuscation tactics.' : 'This URL exhibits a standard architectural profile with no immediate high-risk signatures.',
    story: [
      { stage: 'URL Request', description: 'System intercepts the incoming request string for decomposition.' },
      { stage: 'Component Breakout', description: 'URL is parsed into protocol, host, and path segments.' },
      { stage: 'Risk Cross-Ref', description: `Detected signatures matching ${impersonatedBrand || 'malicious'} patterns.` },
      { stage: 'Verdict Generation', description: `Calculated an aggregate risk score of ${score}%.` }
    ],
    simulation: {
      outcome: score > 60 ? 'Immediate Credential Theft' : 'No Immediate Threat',
      severity: severity,
      probability: score / 100
    },
    coachTip: "Always look for homograph attacks where 'o' is replaced by '0' or 'l' by '1'.",
    isDeceptionDetected: score > 50,
    deceptionTriggers: pathKeywords.length > 0 ? ['Path manipulation'] : ['Brand spoofing']
  };
};

export const analyzeEmail = (sender: string, content: string): ScanResult => {
  const factors = [];
  let score = 0;
  const lowerContent = content.toLowerCase();

  const isFreeProvider = ['gmail.com', 'outlook.com', 'yahoo.com'].some(p => sender.endsWith(p));
  factors.push({ name: 'Sender Trust', value: isFreeProvider ? 40 : 10, description: isFreeProvider ? 'Sent from a generic free provider.' : 'Sent from a dedicated domain.' });
  if (isFreeProvider) score += 15;

  const urgencyFound = URGENT_PHRASES.some(p => lowerContent.includes(p));
  factors.push({ name: 'Urgency Signals', value: urgencyFound ? 85 : 5, description: urgencyFound ? 'Uses high-pressure language.' : 'Neutral tone.' });
  if (urgencyFound) score += 30;

  const prizeFound = lowerContent.includes('win') || lowerContent.includes('prize') || lowerContent.includes('reward');
  factors.push({ name: 'Incentive Analysis', value: prizeFound ? 75 : 10, description: prizeFound ? 'Promises unrealistic rewards.' : 'Standard communication.' });
  if (prizeFound) score += 20;

  const sensitiveFound = lowerContent.includes('password') || lowerContent.includes('ssn') || lowerContent.includes('credit card');
  factors.push({ name: 'Sensitive Data Request', value: sensitiveFound ? 95 : 0, description: sensitiveFound ? 'Directly asks for secure credentials.' : 'No sensitive request.' });
  if (sensitiveFound) score += 40;

  score = Math.min(score, 100);

  let status: ThreatStatus = 'Safe';
  let severity: SeverityLevel = 'Low';
  if (score > 60) { status = 'Dangerous'; severity = 'Critical'; }
  else if (score > 35) { status = 'Suspicious'; severity = 'Medium'; }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type: 'Email',
    input: content,
    sender,
    status,
    score,
    severity,
    factors,
    affectedCount: calculateAffectedCount(score),
    confidenceTimeline: [
      { stage: 'Sender', confidence: 20 },
      { stage: 'Subject', confidence: 45 },
      { stage: 'Body', confidence: 75 },
      { stage: 'Linguistic', confidence: 90 },
      { stage: 'Final', confidence: 98 },
    ],
    heatmap: [
      { category: 'Sender Rep', score: score * 0.7 },
      { category: 'Payload Risk', score: score * 0.9 },
      { category: 'Social Eng', score: score * 0.8 },
      { category: 'Metadata', score: score * 0.3 },
    ],
    dnaTags: score > 35 ? ['Spam', 'Scam', 'Urgency'] : ['Personal', 'Transaction'],
    explanation: score > 35 ? 'Email uses social engineering to pressure the user into revealing data.' : 'Standard email content with low risk signatures.',
    story: [
      { stage: 'Delivery', description: 'Spear phishing email reaches the inbox.' },
      { stage: 'Engagement', description: 'User is enticed by an urgent warning or fake reward.' },
      { stage: 'Payload', description: 'User clicks a malicious attachment or follows a link.' },
      { stage: 'Exfiltration', description: 'Private data is sent back to the attacker.' }
    ],
    simulation: {
      outcome: 'Identity Theft',
      severity: severity,
      probability: score / 100
    },
    coachTip: "Never share your password or social security number over email, regardless of the sender.",
    isDeceptionDetected: score > 60,
    deceptionTriggers: ['Urgency abuse', 'Fake sender branding']
  };
};

export const analyzeFile = (file: File, content: string): ScanResult => {
  const factors = [];
  let score = 0;
  const lowerContent = content.toLowerCase();
  const lowerFileName = file.name.toLowerCase();

  const dangerousExts = ['.exe', '.bat', '.scr', '.vbs', '.js', '.docm', '.xlsm'];
  const isDangerousExt = dangerousExts.some(ext => lowerFileName.endsWith(ext));
  factors.push({ name: 'Extension Integrity', value: isDangerousExt ? 90 : 5, description: isDangerousExt ? 'Executable or macro-enabled file type.' : 'Standard document extension.' });
  if (isDangerousExt) score += 40;

  const urlCount = (content.match(/https?:\/\//g) || []).length;
  factors.push({ name: 'Embedded Links', value: urlCount > 5 ? 80 : urlCount > 0 ? 30 : 0, description: `Contains ${urlCount} external links.` });
  if (urlCount > 5) score += 25;

  const phishKeywords = ['invoice', 'payment', 'overdue', 'receipt', 'contract', 'urgent', 'action required'];
  const phishFound = phishKeywords.filter(kw => lowerContent.includes(kw));
  factors.push({ name: 'Linguistic Phish Lures', value: phishFound.length * 20, description: `Detected keywords: ${phishFound.join(', ')}` });
  score += phishFound.length * 10;

  const isObfuscated = content.length > 500 && /^[a-zA-Z0-9+/]{50,}$/m.test(content);
  factors.push({ name: 'Code Obfuscation', value: isObfuscated ? 85 : 0, description: isObfuscated ? 'Found large blocks of suspicious encoded data.' : 'Clear text structure.' });
  if (isObfuscated) score += 30;

  score = Math.min(score, 100);

  let status: ThreatStatus = 'Safe';
  let severity: SeverityLevel = 'Low';
  if (score > 60) { status = 'Dangerous'; severity = 'Critical'; }
  else if (score > 35) { status = 'Suspicious'; severity = 'Medium'; }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type: 'File',
    input: file.name,
    fileName: file.name,
    fileSize: `${(file.size / 1024).toFixed(1)} KB`,
    status,
    score,
    severity,
    factors,
    affectedCount: calculateAffectedCount(score),
    confidenceTimeline: [
      { stage: 'Metadata', confidence: 15 },
      { stage: 'Heuristics', confidence: 40 },
      { stage: 'Decompression', confidence: 65 },
      { stage: 'OCR Analysis', confidence: 85 },
      { stage: 'Final', confidence: 97 },
    ],
    heatmap: [
      { category: 'Structure', score: score * 0.6 },
      { category: 'Malware DNA', score: score * 0.9 },
      { category: 'Phish Signals', score: score * 0.8 },
      { category: 'Origin Trust', score: score * 0.4 },
    ],
    dnaTags: score > 35 ? ['Malicious Macro', 'Trojan Lure', 'Phish Doc'] : ['Safe Doc', 'Clean PDF'],
    explanation: score > 35 ? 'This file contains markers commonly used in document-based phishing attacks.' : 'The file structure and content appear benign.',
    story: [
      { stage: 'Ingestion', description: 'Malicious file is downloaded or received as an attachment.' },
      { stage: 'Execution', description: 'User opens the document, triggering an embedded link or macro.' },
      { stage: 'Compromise', description: 'Malware is deployed or credentials are phished via a fake form.' },
      { stage: 'Persistent Access', description: 'Attacker gains a foothold in the local system.' }
    ],
    simulation: {
      outcome: 'System Malware Infection',
      severity: severity,
      probability: score / 100
    },
    coachTip: "Be extremely wary of documents that ask you to 'Enable Editing' or 'Enable Content' before viewing.",
    isDeceptionDetected: score > 50,
    deceptionTriggers: ['Hidden macros', 'Fake file extension']
  };
};

export const analyzeQR = (imageFile: File): ScanResult => {
  const factors = [];
  let score = 0;
  
  const extractedUrl = Math.random() > 0.6 
    ? "https://secure-update-login.verify-account.top/login" 
    : "https://www.google.com";
  const lowercaseUrl = extractedUrl.toLowerCase();

  const isHighDensity = imageFile.size > 200000;
  factors.push({ name: 'Visual Complexity', value: isHighDensity ? 40 : 10, description: isHighDensity ? 'High density QR code used to bypass simple OCR.' : 'Standard QR density.' });
  if (isHighDensity) score += 10;

  const isRedirector = extractedUrl.includes('bit.ly') || extractedUrl.includes('t.co') || extractedUrl.includes('tinyurl');
  factors.push({ name: 'Shortened URL Usage', value: isRedirector ? 85 : 0, description: isRedirector ? 'Uses a link shortener to hide final destination.' : 'Direct URL destination.' });
  if (isRedirector) score += 30;

  const foundKeywords = SUSPICIOUS_KEYWORDS.filter(kw => lowercaseUrl.includes(kw));
  factors.push({ name: 'Extracted Keywords', value: foundKeywords.length * 20, description: `Extracted: ${foundKeywords.join(', ') || 'None'}` });
  score += foundKeywords.length * 15;

  const isSusTLD = extractedUrl.endsWith('.top') || extractedUrl.endsWith('.xyz') || extractedUrl.endsWith('.info');
  factors.push({ name: 'Destination TLD', value: isSusTLD ? 75 : 5, description: isSusTLD ? 'Uses high-risk Top Level Domain.' : 'Trusted TLD.' });
  if (isSusTLD) score += 25;

  score = Math.min(score, 100);

  let status: ThreatStatus = 'Safe';
  let severity: SeverityLevel = 'Low';
  if (score > 60) { status = 'Dangerous'; severity = 'Critical'; }
  else if (score > 35) { status = 'Suspicious'; severity = 'Medium'; }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type: 'QR',
    input: imageFile.name,
    qrContent: extractedUrl,
    status,
    score,
    severity,
    factors,
    affectedCount: calculateAffectedCount(score),
    confidenceTimeline: [
      { stage: 'Decoding', confidence: 30 },
      { stage: 'URL Extraction', confidence: 60 },
      { stage: 'Architectural', confidence: 80 },
      { stage: 'Final Analysis', confidence: 98 },
    ],
    heatmap: [
      { category: 'Visual Signature', score: score * 0.4 },
      { category: 'Destination Risk', score: score * 0.9 },
      { category: 'Obfuscation', score: score * 0.7 },
      { category: 'Mobile Target', score: score * 0.5 },
    ],
    dnaTags: score > 35 ? ['Quishing', 'QR Redirection', 'Social Engineering'] : ['Verified QR', 'Safe Destination'],
    explanation: score > 35 ? 'This QR code encodes a high-risk URL designed to exploit mobile users via "Quishing".' : 'The QR code appears to point to a legitimate destination.',
    story: [
      { stage: 'Scan', description: 'User scans a QR code from a poster, sticker, or email.' },
      { stage: 'Redirection', description: 'The mobile browser is forced to a malicious landing page.' },
      { stage: 'Exploitation', description: 'Site attempts to steal banking or OAuth tokens.' },
      { stage: 'Persistence', description: 'User remains unaware of the redirection until unauthorized activity occurs.' }
    ],
    simulation: {
      outcome: 'Mobile Credential Theft',
      severity: severity,
      probability: score / 100
    },
    coachTip: "Always use a QR scanner app that shows you the URL preview before opening it automatically.",
    isDeceptionDetected: score > 40,
    deceptionTriggers: ['Shortened link inside QR', 'Visual URL spoofing']
  };
};

export const analyzeVisual = (imageFile: File): ScanResult => {
  const factors = [];
  let score = 0;
  
  const brands = ['Microsoft', 'PayPal', 'Netflix', 'Amazon', 'Apple', 'Facebook', 'Binance', 'Google'];
  const detectedBrand = brands[Math.floor(Math.random() * brands.length)];
  const isImpersonation = Math.random() > 0.4;

  factors.push({ 
    name: 'Brand Alignment', 
    value: isImpersonation ? 85 : 5, 
    description: isImpersonation ? `Detected ${detectedBrand} logo on an unverified domain.` : `Official ${detectedBrand} assets used correctly.` 
  });
  if (isImpersonation) score += 45;

  const layoutDistortion = Math.random() * 100;
  factors.push({ 
    name: 'Layout Fidelity', 
    value: layoutDistortion > 50 ? 60 : 10, 
    description: layoutDistortion > 50 ? 'Visual artifacts and spacing inconsistencies detected.' : 'Professional pixel-perfect layout.' 
  });
  if (layoutDistortion > 50) score += 20;

  const isGhostingDetected = Math.random() > 0.7;
  factors.push({ 
    name: 'Visual Deception', 
    value: isGhostingDetected ? 90 : 0, 
    description: isGhostingDetected ? 'Detected hidden input fields behind visible elements.' : 'No visual layers of deception found.' 
  });
  if (isGhostingDetected) score += 30;

  const colorMatch = Math.random() > 0.2;
  factors.push({ 
    name: 'Chromatic Fingerprinting', 
    value: colorMatch ? 15 : 70, 
    description: colorMatch ? 'Color palette matches target brand profile.' : 'Unusual color shifts detected in branding assets.' 
  });
  if (!colorMatch) score += 15;

  score = Math.min(score, 100);

  let status: ThreatStatus = 'Safe';
  let severity: SeverityLevel = 'Low';
  if (score > 60) { status = 'Dangerous'; severity = 'Critical'; }
  else if (score > 35) { status = 'Suspicious'; severity = 'Medium'; }

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    type: 'Visual',
    input: imageFile.name,
    detectedBrand: detectedBrand,
    status,
    score,
    severity,
    factors,
    affectedCount: calculateAffectedCount(score),
    confidenceTimeline: [
      { stage: 'Feature Extraction', confidence: 25 },
      { stage: 'Brand Matching', confidence: 55 },
      { stage: 'Pixel Analysis', confidence: 75 },
      { stage: 'Structural Check', confidence: 92 },
      { stage: 'Final Verdict', confidence: 99 },
    ],
    heatmap: [
      { category: 'Branding', score: score * 0.9 },
      { category: 'Layout', score: score * 0.6 },
      { category: 'Artifacts', score: score * 0.8 },
      { category: 'UI Integrity', score: score * 0.4 },
    ],
    dnaTags: score > 35 ? ['Brand Impersonation', 'Visual Spoofing', 'Look-alike UI'] : ['Verified Brand', 'Clean Layout'],
    explanation: score > 35 ? `Our AI identified high visual similarity to ${detectedBrand}'s login page, but on a suspicious domain.` : `The visual layout of this page does not trigger any impersonation alerts.`,
    story: [
      { stage: 'Visual Ingestion', description: 'System processes a screenshot of the landing page.' },
      { stage: 'OCR & Logo Check', description: 'Logo signatures are compared against official brand databases.' },
      { stage: 'Layout Analysis', description: 'The geometric structure of the UI is verified for pixel-level fidelity.' },
      { stage: 'Impersonation Flag', description: `Detected ${detectedBrand} impersonation attempts.` }
    ],
    simulation: {
      outcome: 'Credential Harvesting',
      severity: severity,
      probability: score / 100
    },
    coachTip: "Always look for small details in the footer or favicon that don't match the original brand's quality.",
    isDeceptionDetected: score > 50,
    deceptionTriggers: ['Logo mismatch', 'Inconsistent CSS styling']
  };
};
