export enum AnalysisVerdict {
  REAL = 'Real',
  FAKE = 'Fake',
  SUSPICIOUS = 'Suspicious',
  UNCERTAIN = 'Uncertain'
}

export interface AnalysisResult {
  verdict: AnalysisVerdict;
  confidenceScore: number; // 0-100
  detectedCurrency: string;
  securityFeaturesPresent: string[];
  securityFeaturesMissing: string[];
  explanation: string;
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export interface ExchangeRate {
  code: string;
  name: string;
  rate: number;
  lastUpdated?: string;
}