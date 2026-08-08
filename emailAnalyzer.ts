import type { AnalysisResult, EmailTask, ReplySuggestion, MeetingInfo, Priority, Sentiment } from '@/types/email';

// ─── Language detection ───────────────────────────────────────────────────

const LANGUAGE_PATTERNS: Record<string, string[]> = {
  Spanish: ['hola', 'gracias', 'por favor', 'reunión', 'importante', 'urgente', 'adjunto', 'saludos', 'estimado', 'confirmar'],
  French: ['bonjour', 'merci', 'réunion', 'important', 'urgent', 'cordialement', 'merci beaucoup', 'veuillez', 'confirmer', 'cordialement'],
  German: ['hallo', 'danke', 'meeting', 'wichtig', 'dringend', 'mitteilung', 'bestätigen', 'freundliche', 'grüße', 'termin'],
  Portuguese: ['olá', 'obrigado', 'reunião', 'importante', 'urgente', 'confirmar', 'abraço', 'atenciosamente', 'favor', 'caro'],
  Italian: ['ciao', 'grazie', 'riunione', 'importante', 'urgente', 'confermare', 'cordiali', 'saluti', 'prego', 'gentile'],
  Japanese: ['こんにちは', 'ありがとう', '会議', '重要', '緊急', '確認', 'よろしく', 'お願い', '返信', '添付'],
  Chinese: ['你好', '谢谢', '会议', '重要', '紧急', '确认', '请', '回复', '附件', '感谢'],
  Hindi: ['नमस्ते', 'धन्यवाद', 'बैठक', 'महत्वपूर्ण', 'तत्काल', 'पुष्टि', 'कृपया', 'उत्तर', 'संलग्न', 'आभार'],
};

export function detectLanguage(text: string): string {
  const lower = text.toLowerCase();
  for (const [lang, words] of Object.entries(LANGUAGE_PATTERNS)) {
    const matches = words.filter((w) => lower.includes(w.toLowerCase()));
    if (matches.length >= 2) return lang;
  }
  return 'English';
}

// ─── Summarization ──────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it',
  'we', 'they', 'what', 'which', 'who', 'whom', 'whose', 'when', 'where', 'why',
  'how', 'all', 'each', 'every', 'some', 'any', 'not', 'no', 'nor', 'so', 'than',
  'too', 'very', 'just', 'as', 'if', 'then', 'else', 'about', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'up', 'down', 'out', 'off',
  'over', 'under', 'again', 'further', 'once', 'here', 'there', 'your', 'my',
  'me', 'our', 'us', 'am', 'pm', 're', 'fw', 'fwd',
]);

function splitSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function wordFrequency(sentences: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const sentence of sentences) {
    for (const word of tokenize(sentence)) {
      freq.set(word, (freq.get(word) ?? 0) + 1);
    }
  }
  return freq;
}

function scoreSentence(sentence: string, freq: Map<string, number>, position: number, total: number): number {
  const words = tokenize(sentence);
  if (words.length === 0) return 0;

  let score = 0;
  for (const word of words) {
    score += freq.get(word) ?? 0;
  }
  score /= Math.sqrt(words.length); // normalize by sentence length

  // Position bonus: first sentences often carry more weight
  if (position < 2) score *= 1.3;
  if (position === total - 1) score *= 0.9;

  // Bonus for sentences with key action words
  const lower = sentence.toLowerCase();
  if (/\b(please|need|require|must|should|action|review|approve|confirm|schedule|deadline|meeting|update|urgent|important)\b/.test(lower)) {
    score *= 1.2;
  }

  // Penalty for questions (often rhetorical in emails)
  if (sentence.trim().endsWith('?')) score *= 0.7;

  // Penalty for greetings and sign-offs
  if (/^(hi|hello|hey|dear|thanks|thank you|regards|best|sincerely|cheers|warmly)/i.test(sentence.trim())) {
    score *= 0.3;
  }

  return score;
}

export function summarize(text: string, maxSentences = 3): string {
  const sentences = splitSentences(text);
  if (sentences.length <= maxSentences) return sentences.join(' ');

  const freq = wordFrequency(sentences);
  const scored = sentences.map((s, i) => ({
    sentence: s,
    score: scoreSentence(s, freq, i, sentences.length),
    index: i,
  }));

  // Pick top sentences but preserve original order
  const top = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence);

  return top.join(' ');
}

// ─── Priority detection ───────────────────────────────────────────────────

const HIGH_PRIORITY_MARKERS = [
  'urgent', 'asap', 'immediately', 'critical', 'emergency', 'deadline', 'overdue',
  'action required', 'important', 'priority', 'time-sensitive', 'final notice',
  'last chance', 'expires', 'past due', 'late', 'missed', 'reminder',
  'must', 'need by', 'required by', 'due today', 'due tomorrow',
  'board meeting', 'executive', 'ceo', 'cto', 'cfo', 'investor',
  'legal', 'compliance', 'violation', 'penalty', 'lawsuit',
  'security breach', 'data breach', 'incident', 'outage',
];

const MEDIUM_PRIORITY_MARKERS = [
  'meeting', 'schedule', 'review', 'feedback', 'proposal', 'update',
  'project', 'deliverable', 'milestone', 'follow up', 'follow-up',
  'confirm', 'approval', 'request', 'question', 'discuss', 'plan',
  'report', 'presentation', 'draft', 'revision', 'comment',
  'interview', 'candidate', 'offer', 'contract', 'invoice',
  'payment', 'budget', 'quarterly', 'weekly', 'sprint',
];

const LOW_PRIORITY_MARKERS = [
  'newsletter', 'unsubscribe', 'promotion', 'sale', 'discount', 'offer',
  'fyi', 'for your information', 'no action', 'informational', 'announcement',
  'social', 'event invitation', 'survey', 'optional', 'heads up',
  'digest', 'weekly roundup', 'blog post', 'article', 'resource',
  'tutorial', 'webinar', 'course', 'learning',
];

function countMatches(text: string, markers: string[]): number {
  const lower = text.toLowerCase();
  let count = 0;
  for (const marker of markers) {
    if (lower.includes(marker)) count++;
  }
  return count;
}

export function detectPriority(subject: string, body: string): Priority {
  const text = `${subject} ${body}`;
  const highScore = countMatches(text, HIGH_PRIORITY_MARKERS);
  const mediumScore = countMatches(text, MEDIUM_PRIORITY_MARKERS);
  const lowScore = countMatches(text, LOW_PRIORITY_MARKERS);

  // Subject line carries extra weight
  const subjectLower = subject.toLowerCase();
  const subjectHigh = HIGH_PRIORITY_MARKERS.some((m) => subjectLower.includes(m));
  const subjectLow = LOW_PRIORITY_MARKERS.some((m) => subjectLower.includes(m));

  if (subjectHigh || highScore >= 2 || (highScore > 0 && highScore >= mediumScore)) return 'high';
  if (lowScore >= 2 && highScore === 0 && mediumScore === 0) return 'low';
  if (subjectLow && highScore === 0) return 'low';
  if (highScore > 0 || mediumScore >= 2) return 'medium';
  if (mediumScore > 0) return 'medium';
  return 'low';
}

// ─── Sentiment analysis ───────────────────────────────────────────────────

const POSITIVE_WORDS = [
  'great', 'excellent', 'wonderful', 'fantastic', 'amazing', 'pleased', 'happy',
  'glad', 'delighted', 'excited', 'thrilled', 'grateful', 'thank', 'appreciate',
  'success', 'successful', 'congratulations', 'congrats', 'achievement', 'accomplished',
  'outstanding', 'superb', 'perfect', 'love', 'enjoy', 'benefit', 'opportunity',
  'positive', 'impressive', 'remarkable', 'commend', 'praise', 'well done',
  'gladly', 'certainly', 'absolutely', 'definitely', 'agree', 'support', 'approve',
  'win', 'winning', 'reward', 'celebrate', 'proud', 'honored', 'privileged',
];

const NEGATIVE_WORDS = [
  'unfortunately', 'regret', 'sorry', 'apologize', 'apology', 'disappointed',
  'frustrated', 'angry', 'upset', 'concerned', 'worried', 'issue', 'problem',
  'error', 'mistake', 'fail', 'failed', 'failure', 'broken', 'bug', 'defect',
  'complaint', 'unhappy', 'dissatisfied', 'poor', 'bad', 'terrible', 'awful',
  'horrible', 'unacceptable', 'wrong', 'incorrect', 'denied', 'rejected',
  'cancel', 'cancelled', 'delay', 'delayed', 'late', 'missed', 'lost',
  'difficult', 'struggle', 'challenging', 'obstacle', 'barrier', 'block',
  'threat', 'risk', 'danger', 'warning', 'caution', 'careful', 'beware',
  'complaint', 'dispute', 'conflict', 'argument', 'disagree', 'oppose',
];

const URGENT_WORDS = [
  'urgent', 'asap', 'immediately', 'emergency', 'critical', 'crisis',
  'now', 'today', 'right away', 'without delay', 'time-sensitive',
  'deadline', 'overdue', 'past due', 'final notice', 'last chance',
];

export function analyzeSentiment(text: string): { sentiment: Sentiment; score: number } {
  const lower = text.toLowerCase();
  const words = tokenize(lower);

  let positive = 0;
  let negative = 0;
  let urgent = 0;

  for (const word of words) {
    if (POSITIVE_WORDS.includes(word)) positive++;
    if (NEGATIVE_WORDS.includes(word)) negative++;
    if (URGENT_WORDS.includes(word)) urgent++;
  }

  // Also check multi-word phrases
  for (const phrase of URGENT_WORDS) {
    if (lower.includes(phrase)) urgent++;
  }

  const total = words.length || 1;
  const netScore = (positive - negative) / Math.max(total, 1);

  // Urgent overrides everything
  if (urgent >= 2 || (urgent >= 1 && negative >= 2)) {
    return { sentiment: 'urgent', score: -0.8 };
  }

  if (netScore > 0.15) return { sentiment: 'positive', score: Math.min(netScore, 1) };
  if (netScore < -0.15) return { sentiment: 'negative', score: Math.max(netScore, -1) };

  return { sentiment: 'neutral', score: 0 };
}

// ─── Task & deadline extraction ───────────────────────────────────────────

const TASK_INDICATORS = [
  'please', 'need you to', 'you need to', 'you must', 'you should',
  'required', 'action item', 'todo', 'to-do', 'task', 'complete',
  'submit', 'send', 'review', 'approve', 'sign', 'fill out', 'fill in',
  'prepare', 'create', 'update', 'fix', 'check', 'verify', 'confirm',
  'schedule', 'book', 'arrange', 'organize', 'deliver', 'provide',
  'respond', 'reply', 'return', 'finish', 'finalize', 'draft',
];

const DEADLINE_PATTERNS = [
  { regex: /by\s+(end of day|eod|cob|close of business)/gi, label: 'End of day' },
  { regex: /by\s+(today|tomorrow|tonight)/gi, label: null },
  { regex: /by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/gi, label: null },
  { regex: /by\s+(\w+ \d{1,2}(?:st|nd|rd|th)?)/gi, label: null },
  { regex: /by\s+(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/gi, label: null },
  { regex: /by\s+(\d{4}-\d{2}-\d{2})/gi, label: null },
  { regex: /(before|prior to)\s+(\w+ \d{1,2})/gi, label: null },
  { regex: /due\s+(on|by|before)\s+(\w+)/gi, label: null },
  { regex: /deadline[:\s]+(\w+ \d{1,2})/gi, label: null },
  { regex: /no later than\s+(\w+ \d{1,2})/gi, label: null },
  { regex: /within\s+(\d+)\s+(hours?|days?|weeks?)/gi, label: null },
];

function extractDeadline(sentence: string): string | null {
  for (const { regex, label } of DEADLINE_PATTERNS) {
    const match = regex.exec(sentence);
    if (match) {
      if (label) return label;
      return match[0].replace(/^(by|before|prior to|due\s+(on|by|before)|deadline[:\s]+|no later than)\s+/i, '').trim();
    }
  }
  return null;
}

function isTaskSentence(sentence: string): boolean {
  const lower = sentence.toLowerCase();
  // Must have a task indicator AND an action verb
  const hasIndicator = TASK_INDICATORS.some((ind) => lower.includes(ind));
  const hasVerb = /\b(please|need|must|should|required|complete|submit|send|review|approve|sign|fill|prepare|create|update|fix|check|verify|confirm|schedule|book|arrange|organize|deliver|provide|respond|reply|return|finish|finalize|draft)\b/.test(lower);
  return hasIndicator && hasVerb;
}

function cleanTaskText(sentence: string): string {
  let task = sentence.trim();
  // Remove leading pleasantries
  task = task.replace(/^(please\s+|kindly\s+|i\s+(need|want)\s+(you\s+)?to\s+|you\s+(need to|must|should)\s+|we\s+(need to|must|should)\s+)/i, '');
  // Capitalize first letter
  task = task.charAt(0).toUpperCase() + task.slice(1);
  // Truncate if very long
  if (task.length > 150) task = task.slice(0, 147) + '...';
  return task;
}

export function extractTasks(text: string): EmailTask[] {
  const sentences = splitSentences(text);
  const tasks: EmailTask[] = [];
  const seen = new Set<string>();

  for (const sentence of sentences) {
    if (isTaskSentence(sentence)) {
      const taskText = cleanTaskText(sentence);
      const key = taskText.toLowerCase().slice(0, 50);
      if (!seen.has(key)) {
        seen.add(key);
        tasks.push({
          task: taskText,
          deadline: extractDeadline(sentence),
          done: false,
        });
      }
    }
  }

  // Also check for bullet-point style lines
  const lines = text.split('\n').map((l) => l.trim());
  for (const line of lines) {
    if (/^[-*•]\s+/.test(line) && line.length > 10 && line.length < 200) {
      const taskText = cleanTaskText(line.replace(/^[-*•]\s+/, ''));
      const key = taskText.toLowerCase().slice(0, 50);
      if (!seen.has(key)) {
        seen.add(key);
        tasks.push({
          task: taskText,
          deadline: extractDeadline(line),
          done: false,
        });
      }
    }
  }

  return tasks.slice(0, 6);
}

// ─── Spam / phishing detection ────────────────────────────────────────────

const SPAM_MARKERS = [
  { pattern: /claim your (prize|reward|bonus|winnings)/i, weight: 3 },
  { pattern: /you've? (won|been selected|been chosen)/i, weight: 3 },
  { pattern: /congratulations!?\s+(you|you've)/i, weight: 2 },
  { pattern: /free (money|gift|prize|vacation|cruise|iphone|samsung|gift card)/i, weight: 3 },
  { pattern: /limited.?time offer/i, weight: 2 },
  { pattern: /act now|click here (now|immediately)|don'?t (miss out|delay)/i, weight: 2 },
  { pattern: /\$\d{3,} (value|worth|prize)/i, weight: 2 },
  { pattern: /verify your (account|identity|information)/i, weight: 2 },
  { pattern: /suspend(ed|ing)? your (account|service)/i, weight: 2 },
  { pattern: /unusual (activity|login|sign.?in) (detected|on your account)/i, weight: 2 },
  { pattern: /click (the )?link (below|here) to (verify|confirm|update|claim)/i, weight: 3 },
  { pattern: /(bitcoin|crypto|investment opportunity|double your money)/i, weight: 3 },
  { pattern: /(nigerian prince|inheritance|transfer of funds|deposited|next of kin)/i, weight: 3 },
  { pattern: /(lottery|sweepstakes|raffle).*(won|winner|selected)/i, weight: 3 },
  { pattern: /urgent.*(payment|invoice|bill).*(overdue|pending|required)/i, weight: 2 },
  { pattern: /(reset|update|confirm) your (password|credentials|login)/i, weight: 1 },
  { pattern: /your (package|delivery|shipment).*(pending|waiting|hold)/i, weight: 2 },
  { pattern: /(wire transfer|western union|moneygram|gift card).*(payment|pay)/i, weight: 3 },
  { pattern: /(dear (sir|madam|friend|valued customer|user))/i, weight: 1 },
  { pattern: /\b\d{4}\s*\d{4}\s*\d{4}\b/i, weight: 1 }, // suspicious card-like numbers
  { pattern: /(http[s]?:\/\/(bit\.ly|tinyurl|t\.co|goo\.gl|ow\.ly))/i, weight: 2 },
  { pattern: /unsubscribe.*(reply|click)/i, weight: 1 },
  { pattern: /(this is not spam|not a scam|legitimate|100% free|risk.?free)/i, weight: 2 },
  { pattern: /(guaranteed (income|return|profit|approval))/i, weight: 3 },
  { pattern: /(work from home|earn \$\d+.*(day|week|hour))/i, weight: 2 },
  { pattern: /(your (account|wallet|funds).*(compromised|breached|hacked))/i, weight: 3 },
];

const SPAM_SUBJECT_MARKERS = [
  /urgent/i, /winner/i, /congratulations/i, /free/i, /prize/i,
  /claim now/i, /limited time/i, /act now/i, /special offer/i,
  /\$+\d/i, /100% free/i, /no strings/i,
];

export function detectSpam(subject: string, body: string, senderEmail: string | null): { isSpam: boolean; reason: string | null } {
  const text = `${subject} ${body}`;
  let score = 0;
  const reasons: string[] = [];

  for (const { pattern, weight } of SPAM_MARKERS) {
    if (pattern.test(text)) {
      score += weight;
      if (reasons.length < 3) {
        reasons.push(pattern.source.slice(0, 40));
      }
    }
  }

  // Subject line markers
  for (const pattern of SPAM_SUBJECT_MARKERS) {
    if (pattern.test(subject)) {
      score += 1;
      break;
    }
  }

  // Suspicious sender patterns
  if (senderEmail) {
    const lower = senderEmail.toLowerCase();
    if (/\d{5,}@/.test(lower)) score += 1;
    if (/(noreply|no-reply|donotreply).*(?!@(google|apple|microsoft|amazon|github|linkedin))/i.test(lower)) score += 0;
  }

  // Excessive capitalization
  const upperCount = (text.match(/[A-Z]/g) ?? []).length;
  const letterCount = text.replace(/[^a-zA-Z]/g, '').length;
  if (letterCount > 50 && upperCount / letterCount > 0.3) {
    score += 2;
    reasons.push('excessive capitalization');
  }

  // Too many links
  const linkCount = (body.match(/https?:\/\//gi) ?? []).length;
  if (linkCount > 3) {
    score += 1;
    reasons.push(`${linkCount} links found`);
  }

  if (score >= 5) {
    return {
      isSpam: true,
      reason: reasons.length > 0 ? `Flagged for: ${reasons.slice(0, 2).join(', ')}` : 'Multiple spam indicators detected',
    };
  }

  return { isSpam: false, reason: null };
}

// ─── Reply generation ─────────────────────────────────────────────────────

function extractKeyPoints(text: string): string[] {
  const sentences = splitSentences(text);
  const freq = wordFrequency(sentences);
  const scored = sentences.map((s, i) => ({
    sentence: s,
    score: scoreSentence(s, freq, i, sentences.length),
  }));
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => 0)
    .map((s) => s.sentence);
}

function extractSenderName(sender: string): string {
  const match = sender.match(/^([^<]+)/);
  if (match) {
    const name = match[1].trim().split(/\s+/);
    return name[0] || 'there';
  }
  return 'there';
}

export function generateReplies(subject: string, body: string, sender: string, sentiment: Sentiment): ReplySuggestion[] {
  const name = extractSenderName(sender);
  const lower = body.toLowerCase();
  const replies: ReplySuggestion[] = [];

  // Determine context
  const isMeeting = /\b(meeting|schedule|calendar|appointment|call|sync|standup)\b/.test(lower);
  const isRequest = /\b(please|need|require|request|can you|could you|would you)\b/.test(lower);
  const isApproval = /\b(approve|approval|sign|review|confirm)\b/.test(lower);
  const isQuestion = body.includes('?');
  const isFeedback = /\b(feedback|thoughts|opinion|input|suggestion)\b/.test(lower);
  const isDeadline = /\b(deadline|due|by\s+\w+|asap|urgent)\b/.test(lower);
  const isThank = /\b(thank|thanks|appreciate|grateful)\b/.test(lower);
  const isApology = /\b(sorry|apolog|regret|unfortunately)\b/.test(lower);

  // Professional / formal reply
  let professional = `Hi ${name},\n\nThank you for your email`;
  if (isMeeting) professional += ` regarding the meeting`;
  professional += `. `;
  if (isRequest) {
    professional += `I've received your request and will review the details carefully. `;
  }
  if (isApproval) {
    professional += `I'll review the attached materials and get back to you with my approval or feedback. `;
  }
  if (isQuestion) {
    professional += `To answer your question, I'll need to check on a few details and will follow up shortly. `;
  }
  if (isDeadline) {
    professional += `I understand the time sensitivity and will prioritize this accordingly. `;
  }
  professional += `I'll get back to you with a comprehensive response soon.\n\nBest regards`;

  // Concise / brief reply
  let concise = `Hi ${name},\n\nGot it, thanks`;
  if (isMeeting) concise += ` — I'll confirm the meeting details`;
  if (isRequest) concise += ` — I'll take care of this`;
  if (isDeadline) concise += ` — I'll have this done by the deadline`;
  concise += `.\n\nThanks`;

  // Friendly / casual reply
  let friendly = `Hey ${name}!\n\n`;
  if (isThank) {
    friendly += `You're very welcome! Happy to help. `;
  }
  if (isFeedback) {
    friendly += `I really appreciate you sharing your thoughts — this is super helpful. `;
  }
  if (isMeeting) {
    friendly += `Looking forward to our meeting! `;
  }
  if (isApology) {
    friendly += `No worries at all, I completely understand. `;
  }
  if (isRequest) {
    friendly += `I'm on it and will circle back with you soon. `;
  }
  friendly += `Talk soon!`;

  // Defer / need more time reply
  let defer = `Hi ${name},\n\nThanks for reaching out. I want to give this the attention it deserves, so I'll review everything and get back to you by end of day`;
  if (isDeadline) defer += ` (or sooner if the timeline requires it)`;
  defer += `.\n\nThanks for your patience`;

  // Acknowledge / confirm receipt
  let acknowledge = `Hi ${name},\n\nJust confirming I've received your email`;
  if (isMeeting) acknowledge += ` about the meeting`;
  acknowledge += `. I'll review and respond with details shortly.\n\nBest`;

  // Decline / unable (if negative sentiment)
  let decline = `Hi ${name},\n\nThank you for your email. Unfortunately, I'm not able to accommodate this request at the moment`;
  if (isMeeting) decline += ` due to a scheduling conflict`;
  decline += `. I appreciate you thinking of me and hope we can connect in the future.\n\nBest regards`;

  replies.push({ tone: 'Professional', text: professional });
  replies.push({ tone: 'Concise', text: concise });
  replies.push({ tone: 'Friendly', text: friendly });

  if (isDeadline || isRequest) {
    replies.push({ tone: 'Acknowledge', text: acknowledge });
  }

  if (sentiment === 'negative' || sentiment === 'urgent') {
    replies.push({ tone: 'Defer', text: defer });
  }

  if (sentiment === 'negative' && (isRequest || isMeeting)) {
    replies.push({ tone: 'Decline', text: decline });
  }

  return replies.slice(0, 5);
}

// ─── Meeting extraction ───────────────────────────────────────────────────

export function extractMeeting(text: string): MeetingInfo | null {
  const lower = text.toLowerCase();

  // Must mention meeting-related terms
  const meetingTerms = ['meeting', 'call', 'sync', 'standup', 'appointment', 'schedule', 'calendar', 'invite', 'join', 'zoom', 'google meet', 'teams', 'conference'];
  const hasMeetingTerm = meetingTerms.some((t) => lower.includes(t));

  if (!hasMeetingTerm) return null;

  let title: string | null = null;
  let date: string | null = null;
  let time: string | null = null;
  let location: string | null = null;
  let duration: string | null = null;

  // Extract date
  const datePatterns = [
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}/i,
    /\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/,
    /\b\d{4}-\d{2}-\d{2}\b/,
    /\b(today|tomorrow|next week|this week)\b/i,
  ];
  for (const p of datePatterns) {
    const m = text.match(p);
    if (m) {
      date = m[0];
      break;
    }
  }

  // Extract time
  const timePattern = /\b(\d{1,2}(:\d{2})?\s*(am|pm)|\d{1,2}:\d{2})\b/i;
  const timeMatch = text.match(timePattern);
  if (timeMatch) time = timeMatch[0];

  // Extract duration
  const durationPattern = /\b(\d+ (?:minutes?|hours?))\b/i;
  const durationMatch = text.match(durationPattern);
  if (durationMatch) duration = durationMatch[0];

  // Extract location / platform
  const platforms = ['zoom', 'google meet', 'teams', 'skype', 'webex'];
  for (const p of platforms) {
    if (lower.includes(p)) {
      location = p.charAt(0).toUpperCase() + p.slice(1);
      break;
    }
  }
  if (!location) {
    const locMatch = text.match(/\b(?:at|in|room)\s+([A-Z][\w\s-]{2,30})/);
    if (locMatch) location = locMatch[1].trim();
  }

  // Extract title
  const titleMatch = text.match(/(?:meeting|call|sync|standup)[:\s]+(.+?)(?:\.|,|on|at|from|for)/i);
  if (titleMatch) {
    title = titleMatch[1].trim();
  } else {
    // Use subject context
    const meetingMatch = text.match(/\b((?:weekly|daily|monthly|team|project|planning|sprint|status|standup|all-hands)\s+(?:meeting|sync|call|standup))\b/i);
    if (meetingMatch) title = meetingMatch[0];
  }

  if (!date && !time && !title) return null;

  return {
    title: title ?? 'Meeting',
    date,
    time,
    location,
    duration,
  };
}

// ─── Main analysis function ───────────────────────────────────────────────

export function analyzeEmail(sender: string, senderEmail: string | null, subject: string, body: string): AnalysisResult {
  const fullText = `${subject}\n\n${body}`;
  const language = detectLanguage(fullText);
  const summary = summarize(fullText, 3);
  const priority = detectPriority(subject, body);
  const { sentiment, score } = analyzeSentiment(fullText);
  const { isSpam, reason } = detectSpam(subject, body, senderEmail);
  const tasks = extractTasks(body);
  const meeting = extractMeeting(body);
  const replies = generateReplies(subject, body, sender, sentiment);

  return {
    summary,
    priority,
    sentiment,
    sentiment_score: score,
    is_spam: isSpam,
    spam_reason: reason,
    tasks,
    replies,
    meeting,
    language,
  };
}
