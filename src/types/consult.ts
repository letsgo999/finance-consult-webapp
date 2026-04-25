import type { SurveyResult } from './survey';

export interface ConsultMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ConsultRequestBody {
  sessionId: string;
  surveyResult: SurveyResult;
  question: string;
  history: ConsultMessage[];
}
