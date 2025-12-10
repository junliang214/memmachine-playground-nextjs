// Type definitions for the MemMachine Playground

export interface Message {
  role: 'user' | 'assistant' | 'assistant_all';
  content: string | Record<string, string>;
  persona?: string;
  axis?: string;
  is_new?: boolean;
}

export interface Session {
  history: Message[];
}

export interface Sessions {
  [key: string]: Session;
}

export interface ModelConfig {
  id: string;
  displayName: string;
  provider: 'openai' | 'anthropic' | 'google' | 'deepseek';
}

export interface ChatRequest {
  messages: Array<{
    role: string;
    content: string;
  }>;
  model: string;
  persona: string;
}

export interface ChatResponse {
  text: string;
  latency: number;
  tokens: number;
  tokensPerSecond: number;
}

export interface MemoryIngestRequest {
  userId: string;
  query: string;
}

export interface MemoryIngestResponse {
  rewrittenMessage: string;
}

export interface DeleteProfileRequest {
  userId: string;
}

export interface IngestMemoriesRequest {
  userId: string;
  memoriesText: string;
}

export interface HFAuthRequest {
  token: string;
}

export interface HFAuthResponse {
  isValid: boolean;
  username: string;
  error?: string;
}

