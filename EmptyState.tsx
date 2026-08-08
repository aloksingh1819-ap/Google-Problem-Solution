import { Sparkles, Mail } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center bg-slate-950">
      <div className="text-center max-w-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 mb-4">
          <Mail className="w-8 h-8 text-slate-500" />
        </div>
        <h3 className="text-white font-semibold text-lg mb-1">Select an email</h3>
        <p className="text-slate-400 text-sm">
          Choose an email from the list to view its content and AI-powered analysis,
          or compose a new message.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4 text-xs text-cyan-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI analysis runs on demand or with "Analyze All"</span>
        </div>
      </div>
    </div>
  );
}
