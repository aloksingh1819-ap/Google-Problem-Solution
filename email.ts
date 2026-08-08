export type Priority = 'low' | 'medium' | 'high';
export type Sentiment = 'positive' | 'neutral' | 'negative' | 'urgent';
export type Category = 'inbox' | 'archive' | 'trash';

export interface EmailTask {
  task: string;
  deadline: string | null;
  done: boolean;
}

export interface ReplySuggestion {
  tone: string;
  text: string;
}

export interface MeetingInfo {
  title: string;
  date: string | null;
  time: string | null;
  location: string | null;
  duration: string | null;
}

export interface Email {
  id: string;
  sender: string;
  sender_email: string | null;
  subject: string;
  body: string;
  received_at: string;
  is_read: boolean;
  is_starred: boolean;
  category: Category;
  summary: string | null;
  priority: Priority;
  sentiment: Sentiment | null;
  sentiment_score: number | null;
  is_spam: boolean;
  spam_reason: string | null;
  tasks: EmailTask[];
  replies: ReplySuggestion[];
  meeting: MeetingInfo | null;
  language: string | null;
  analyzed: boolean;
  created_at: string;
}

export interface AnalysisResult {
  summary: string;
  priority: Priority;
  sentiment: Sentiment;
  sentiment_score: number;
  is_spam: boolean;
  spam_reason: string | null;
  tasks: EmailTask[];
  replies: ReplySuggestion[];
  meeting: MeetingInfo | null;
  language: string;
}
