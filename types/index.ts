export interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface Presentation {
  _id?: string;
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  versions: PresentationVersion[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PresentationVersion {
  id: string;
  name: string;
  content: string;
  htmlContent: string;
  createdAt: Date;
}

export interface TranscriptionResult {
  transcript: string;
  confidence: number;
}

export interface VoiceRecording {
  audioBlob: Blob;
  duration: number;
  transcript?: string;
}

export interface AIResponse {
  text: string;
  isPresentation?: boolean;
  htmlContent?: string;
  title?: string;
}

export interface AudioVisualizationData {
  frequencies: number[];
  volume: number;
}