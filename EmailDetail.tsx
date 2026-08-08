import { useState } from 'react';
import {
  Star, AlertTriangle, Clock, CheckCircle2, Circle, Sparkles, Send,
  Calendar, MapPin, Timer, Globe, Volume2, Copy, Check, X, Mail,
} from 'lucide-react';
import type { Email, Priority, Sentiment, EmailTask } from '@/types/email';

interface EmailDetailProps {
  email: Email;
  onToggleStar: (id: string) => void;
  onToggleRead: (id: string) => void;
  onToggleTaskDone: (emailId: string, taskIndex: number) => void;
  onArchive: (id: string) => void;
  onTrash: (id: string) => void;
  onAnalyze: (id: string) => void;
  isAnalyzing: boolean;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; border: string; dot: string }> = {
  high: { label: 'High Priority', color: 'text-red-300', bg: 'bg-red-500/10', border: 'border-red-500/30', dot: 'bg-red-500' },
  medium: { label: 'Medium Priority', color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/30', dot: 'bg-amber-500' },
  low: { label: 'Low Priority', color: 'text-green-300', bg: 'bg-green-500/10', border: 'border-green-500/30', dot: 'bg-green-500' },
};

const SENTIMENT_CONFIG: Record<Sentiment, { label: string; color: string; icon: string }> = {
  positive: { label: 'Positive', color: 'text-green-400', icon: '😊' },
  neutral: { label: 'Neutral', color: 'text-slate-400', icon: '😐' },
  negative: { label: 'Negative', color: 'text-orange-400', icon: '😟' },
  urgent: { label: 'Urgent', color: 'text-red-400', icon: '🚨' },
};

export function EmailDetail({
  email, onToggleStar, onToggleRead, onToggleTaskDone, onArchive, onTrash, onAnalyze, isAnalyzing,
}: EmailDetailProps) {
  const [copiedReply, setCopiedReply] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const priorityCfg = PRIORITY_CONFIG[email.priority];
  const sentimentCfg = email.sentiment ? SENTIMENT_CONFIG[email.sentiment] : null;

  const handleCopyReply = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedReply(index);
    setTimeout(() => setCopiedReply(null), 2000);
  };

  const handleSpeak = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (email.summary) {
      const utterance = new SpeechSynthesisUtterance(
        `Email from ${email.sender}. Subject: ${email.subject}. Summary: ${email.summary}`
      );
      utterance.onend = () => setSpeaking(false);
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    }
  };

  const receivedDate = new Date(email.received_at).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-800 bg-slate-900/50">
        <button
          onClick={() => onToggleStar(email.id)}
          className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
          title="Star"
        >
          <Star className={`w-4 h-4 ${email.is_starred ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>
        <button
          onClick={() => onToggleRead(email.id)}
          className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-colors"
          title="Mark as read/unread"
        >
          {email.is_read ? <Mail className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
        </button>
        <div className="w-px h-5 bg-slate-700 mx-1" />
        <button
          onClick={() => onArchive(email.id)}
          className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors text-xs font-medium"
          title="Archive"
        >
          Archive
        </button>
        <button
          onClick={() => onTrash(email.id)}
          className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors text-xs font-medium"
          title="Delete"
        >
          Delete
        </button>
        {!email.analyzed && (
          <button
            onClick={() => onAnalyze(email.id)}
            disabled={isAnalyzing}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50 transition-colors text-xs font-medium"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
          </button>
        )}
      </div>

      {/* Email header */}
      <div className="px-6 py-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-white mb-3 leading-tight">{email.subject}</h2>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {email.sender.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-white font-medium text-sm">{email.sender}</span>
              {email.sender_email && (
                <span className="text-slate-500 text-xs">&lt;{email.sender_email}&gt;</span>
              )}
            </div>
            <div className="text-slate-500 text-xs mt-0.5">{receivedDate}</div>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* AI Analysis Panel */}
        {email.analyzed ? (
          <div className="p-6 space-y-4">
            {/* Summary card */}
            <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-b border-slate-800">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">AI Summary</h3>
                <button
                  onClick={handleSpeak}
                  className="ml-auto p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
                  title="Listen to summary"
                >
                  <Volume2 className={`w-4 h-4 ${speaking ? 'text-cyan-400' : ''}`} />
                </button>
              </div>
              <div className="px-4 py-3">
                <p className="text-slate-200 text-sm leading-relaxed">{email.summary}</p>
              </div>
            </div>

            {/* Quick stats row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Priority */}
              <div className={`rounded-xl border p-3 ${priorityCfg.bg} ${priorityCfg.border}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${priorityCfg.dot}`} />
                  <span className="text-xs text-slate-400 uppercase tracking-wide">Priority</span>
                </div>
                <div className={`text-sm font-semibold ${priorityCfg.color}`}>{priorityCfg.label}</div>
              </div>

              {/* Sentiment */}
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm">{sentimentCfg?.icon}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wide">Sentiment</span>
                </div>
                <div className={`text-sm font-semibold ${sentimentCfg?.color ?? 'text-slate-400'}`}>
                  {sentimentCfg?.label ?? 'Unknown'}
                </div>
              </div>

              {/* Language */}
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-400 uppercase tracking-wide">Language</span>
                </div>
                <div className="text-sm font-semibold text-slate-200">{email.language}</div>
              </div>

              {/* Spam */}
              <div className={`rounded-xl border p-3 ${
                email.is_spam
                  ? 'bg-red-500/10 border-red-500/30'
                  : 'bg-green-500/10 border-green-500/30'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  {email.is_spam ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                  )}
                  <span className="text-xs text-slate-400 uppercase tracking-wide">Spam Check</span>
                </div>
                <div className={`text-sm font-semibold ${email.is_spam ? 'text-red-300' : 'text-green-300'}`}>
                  {email.is_spam ? 'Flagged' : 'Safe'}
                </div>
              </div>
            </div>

            {/* Spam warning */}
            {email.is_spam && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-red-300 font-semibold text-sm mb-1">Spam / Phishing Detected</h4>
                    <p className="text-slate-300 text-sm">{email.spam_reason}</p>
                    <p className="text-slate-500 text-xs mt-2">
                      Exercise caution — do not click links or provide personal information.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tasks & Deadlines */}
            {email.tasks.length > 0 && (
              <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Tasks & Deadlines
                  </h3>
                  <span className="text-xs text-slate-500 ml-1">
                    ({email.tasks.filter((t) => !t.done).length} pending)
                  </span>
                </div>
                <div className="divide-y divide-slate-800">
                  {email.tasks.map((task: EmailTask, i: number) => (
                    <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-800/30 transition-colors">
                      <button
                        onClick={() => onToggleTaskDone(email.id, i)}
                        className="mt-0.5 shrink-0"
                      >
                        {task.done ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-600 hover:text-slate-400" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm ${task.done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                          {task.task}
                        </div>
                        {task.deadline && (
                          <div className="flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span className="text-xs text-amber-400 font-medium">
                              Deadline: {task.deadline}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meeting info */}
            {email.meeting && (
              <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-b border-slate-800">
                  <Calendar className="w-4 h-4 text-violet-400" />
                  <h3 className="text-sm font-semibold text-white">Meeting / Calendar Event</h3>
                </div>
                <div className="px-4 py-3 grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">Title</div>
                    <div className="text-sm text-slate-200">{email.meeting.title}</div>
                  </div>
                  {email.meeting.date && (
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">Date</div>
                      <div className="text-sm text-slate-200 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {email.meeting.date}
                      </div>
                    </div>
                  )}
                  {email.meeting.time && (
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">Time</div>
                      <div className="text-sm text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {email.meeting.time}
                      </div>
                    </div>
                  )}
                  {email.meeting.location && (
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">Location</div>
                      <div className="text-sm text-slate-200 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        {email.meeting.location}
                      </div>
                    </div>
                  )}
                  {email.meeting.duration && (
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">Duration</div>
                      <div className="text-sm text-slate-200 flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-slate-500" />
                        {email.meeting.duration}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Reply suggestions */}
            {email.replies.length > 0 && (
              <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-b border-slate-800">
                  <Send className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-semibold text-white">Smart Reply Suggestions</h3>
                </div>
                <div className="divide-y divide-slate-800">
                  {email.replies.map((reply, i) => (
                    <div key={i} className="px-4 py-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
                          {reply.tone}
                        </span>
                        <button
                          onClick={() => handleCopyReply(reply.text, i)}
                          className="flex items-center gap-1 text-xs text-slate-500 hover:text-cyan-400 transition-colors"
                        >
                          {copiedReply === i ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">{reply.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Original email body */}
            <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
                <Mail className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">Original Message</h3>
              </div>
              <div className="px-4 py-4">
                <p className="text-slate-300 text-sm whitespace-pre-line leading-relaxed">{email.body}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-3">
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">AI Analysis Available</h3>
              <p className="text-slate-400 text-sm mb-4 max-w-md mx-auto">
                Click "Analyze with AI" to generate a summary, detect priority, extract tasks,
                check for spam, and get reply suggestions.
              </p>
              <button
                onClick={() => onAnalyze(email.id)}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50 transition-colors text-sm font-medium"
              >
                <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
                <Mail className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold text-white">Original Message</h3>
              </div>
              <div className="px-4 py-4">
                <p className="text-slate-300 text-sm whitespace-pre-line leading-relaxed">{email.body}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
