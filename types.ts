
export type ThreatStatus = 'Safe' | 'Suspicious' | 'Dangerous';
export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface RiskFactor {
  name: string;
  value: number; // 0-100
  description: string;
}

export interface ConfidenceStep {
  stage: string;
  confidence: number;
}

export interface HeatmapItem {
  category: string;
  score: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ScanResult {
  id: string;
  timestamp: string;
  type: 'URL' | 'Email' | 'File' | 'QR' | 'Visual';
  input: string;
  sender?: string;
  fileName?: string;
  fileSize?: string;
  qrContent?: string;
  detectedBrand?: string;
  status: ThreatStatus;
  score: number;
  severity: SeverityLevel;
  factors: RiskFactor[];
  confidenceTimeline: ConfidenceStep[];
  heatmap: HeatmapItem[];
  dnaTags: string[];
  explanation: string;
  story: {
    stage: string;
    description: string;
  }[];
  simulation: {
    outcome: string;
    severity: SeverityLevel;
    probability: number;
  };
  coachTip: string;
  isDeceptionDetected: boolean;
  deceptionTriggers: string[];
  affectedCount: number;
}
