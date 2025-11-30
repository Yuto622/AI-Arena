export enum ModelProvider {
  GEMINI = 'Gemini',
  OPENAI = 'ChatGPT',
  GROK = 'Grok',
  CLAUDE = 'Claude',
  LLAMA = 'Llama',
  MISTRAL = 'Mistral',
  DEEPSEEK = 'DeepSeek',
  COPILOT = 'Copilot'
}

export enum RequestStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface ModelResponse {
  provider: ModelProvider;
  content: string;
  status: RequestStatus;
  executionTime?: number; // in ms
  errorMessage?: string;
  isSimulated?: boolean;
}

export interface ComparisonState {
  [ModelProvider.GEMINI]: ModelResponse;
  [ModelProvider.OPENAI]: ModelResponse;
  [ModelProvider.GROK]: ModelResponse;
  [ModelProvider.CLAUDE]: ModelResponse;
  [ModelProvider.LLAMA]: ModelResponse;
  [ModelProvider.MISTRAL]: ModelResponse;
  [ModelProvider.DEEPSEEK]: ModelResponse;
  [ModelProvider.COPILOT]: ModelResponse;
}

export interface ServiceResponse {
  content: string;
  isSimulated: boolean;
}