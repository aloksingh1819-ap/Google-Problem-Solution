import { Star, AlertTriangle, CheckCircle2, Circle, Clock } from 'lucide-react';
import type { Email, Priority, Sentiment } from '@/types/email';

interface EmailListProps {
  emails: Email[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; border: string }> = {
  high: { label: 'High', color: 'text-red-300', bg: 'bg-red-500/10', border: 'border-red-500/30' },
  medium: { label: 'Medium', color: 'text-amber-300', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  low: { label: 'Low', color: 'text-green-300', bg: 'bg-green-500/10', border: 'border-green-500/30' },
};

const SENTIMENT_CONFIG: Record<Sentiment, { icon: string; color: string }> = {
  positive: { icon: '😊', color: 'text-green-400' },
  neutral: { icon: '😐', color: 'text-slate-400' },
  negative: { icon: '😟', color: 'text-orange-400' },
  urgent: { icon: '🚨', color: 'text-red-400' },
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHrs = diffMs / (1000 * 60 * 60);

  if (diffHrs < 1) {
    const mins = Math.floor(diffMs / (1000 * 60));
    return mins < 1 ? 'now' : `${mins}m`;
  }
  if (diffHrs < 24) return `${Math.floor(diffHrs)}h`;
  if (diffHrs < 48) return 'yesterday';
  if (diffHrs < 168) return `${Math.floor(diffHrs / 24)}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function EmailList({ emails, selectedId, onSelect }: EmailListProps) {
  if (emails.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
        <div className="text-center">
          <div className="mb-2 text-4xl opacity-50">📭</div>
          <p>No emails in this folder</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {emails.map((email) => {
        const isSelected = email.id === selectedId;
        const priorityCfg = PRIORITY_CONFIG[email.priority];
        const sentimentCfg = email.sentiment ? SENTIMENT_CONFIG[email.sentiment] : null;
        const unread = !email.is_read;

        return (
          <button
            key={email.id}
            onClick={() => onSelect(email.id)}
            className={`w-full text-left px-4 py-3 border-b border-slate-800 transition-colors relative ${
              isSelected
                ? 'bg-slate-800/80'
                : 'hover:bg-slate-800/40'
            } ${unread ? 'bg-slate-800/30' : ''}`}
          >
            {unread && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
            )}

            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  {email.is_starred && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                  {email.is_spam && <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                  <span className={`text-sm truncate ${unread ? 'text-white font-semibold' : 'text-slate-300'}`}>
                    {email.sender}
                  </span>
                  <span className="text-xs text-slate-500 ml-auto shrink-0">{formatTime(email.received_at)}</span>
                </div>

                <div className={`text-sm truncate mb-1 ${unread ? 'text-slate-100 font-medium' : 'text-slate-400'}`}>
                  {email.subject}
                </div>

                {email.analyzed && email.summary ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-1.5 py-0.5 rounded-full border ${priorityCfg.bg} ${priorityCfg.border} ${priorityCfg.color} font-medium`}>
                      {priorityCfg.label}
                    </span>
                    {sentimentCfg && (
                      <span className={`text-xs ${sentimentCfg.color}`}>
                        {sentimentCfg.icon}
                      </span>
                    )}
                    {email.tasks.length > 0 && (
                      <span className="text-xs text-cyan-400 flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" />
                        {email.tasks.length} {email.tasks.length === 1 ? 'task' : 'tasks'}
                      </span>
                    )}
                    {email.meeting && (
                      <span className="text-xs text-violet-400 flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        Meeting
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 truncate">
                    {email.body.slice(0, 80)}...
                  </div>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
