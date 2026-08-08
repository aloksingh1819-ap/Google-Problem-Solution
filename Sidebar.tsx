import { Inbox, Star, Archive, Trash2, AlertTriangle, Sparkles, Mail, Send } from 'lucide-react';
import type { Email, Category } from '@/types/email';

interface SidebarProps {
  emails: Email[];
  activeCategory: Category | 'starred' | 'spam';
  onCategoryChange: (cat: Category | 'starred' | 'spam') => void;
  onCompose: () => void;
  isAnalyzingAll: boolean;
  onAnalyzeAll: () => void;
}

export function Sidebar({ emails, activeCategory, onCategoryChange, onCompose, isAnalyzingAll, onAnalyzeAll }: SidebarProps) {
  const inboxCount = emails.filter((e) => e.category === 'inbox' && !e.is_spam).length;
  const starredCount = emails.filter((e) => e.is_starred).length;
  const archiveCount = emails.filter((e) => e.category === 'archive').length;
  const trashCount = emails.filter((e) => e.category === 'trash').length;
  const spamCount = emails.filter((e) => e.is_spam).length;
  const highPriorityCount = emails.filter((e) => e.priority === 'high' && !e.is_spam && e.category === 'inbox').length;

  const navItems: { key: Category | 'starred' | 'spam'; label: string; icon: typeof Inbox; count: number; color: string }[] = [
    { key: 'inbox', label: 'Inbox', icon: Inbox, count: inboxCount, color: 'text-blue-400' },
    { key: 'starred', label: 'Starred', icon: Star, count: starredCount, color: 'text-amber-400' },
    { key: 'archive', label: 'Archive', icon: Archive, count: archiveCount, color: 'text-gray-400' },
    { key: 'spam', label: 'Spam', icon: AlertTriangle, count: spamCount, color: 'text-red-400' },
    { key: 'trash', label: 'Trash', icon: Trash2, count: trashCount, color: 'text-gray-500' },
  ];

  return (
    <aside className="w-64 shrink-0 flex flex-col bg-slate-900 border-r border-slate-800 h-full">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm leading-tight">AI Mail</h1>
            <p className="text-slate-400 text-xs">Smart Assistant</p>
          </div>
        </div>
        <button
          onClick={onCompose}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 text-sm font-medium transition-colors"
        >
          <PenIcon />
          Compose
        </button>
        <button
          onClick={onAnalyzeAll}
          disabled={isAnalyzingAll}
          className="w-full flex items-center justify-center gap-2 mt-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-cyan-300 rounded-lg py-2.5 text-sm font-medium transition-colors border border-slate-700"
        >
          <Sparkles className={`w-4 h-4 ${isAnalyzingAll ? 'animate-spin' : ''}`} />
          {isAnalyzingAll ? 'Analyzing...' : 'Analyze All'}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeCategory === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onCategoryChange(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5 ${
                isActive
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? item.color : ''}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        {highPriorityCount > 0 && (
          <div className="mt-4 mx-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-red-400 text-xs font-semibold uppercase tracking-wide">High Priority</span>
            </div>
            <p className="text-slate-300 text-sm">
              {highPriorityCount} {highPriorityCount === 1 ? 'email needs' : 'emails need'} your attention
            </p>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-slate-800 text-xs text-slate-500 flex items-center gap-2">
        <Mail className="w-3.5 h-3.5" />
        <span>{emails.length} total emails</span>
      </div>
    </aside>
  );
}

function PenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}
