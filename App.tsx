import { useState, useEffect, useCallback, useRef } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { analyzeEmail } from '@/lib/emailAnalyzer';
import { SAMPLE_EMAILS } from '@/lib/sampleData';
import type { Email, Category, AnalysisResult } from '@/types/email';
import { Sidebar } from '@/components/Sidebar';
import { EmailList } from '@/components/EmailList';
import { EmailDetail } from '@/components/EmailDetail';
import { ComposeModal } from '@/components/ComposeModal';
import { EmptyState } from '@/components/EmptyState';

type ViewCategory = Category | 'starred' | 'spam';

export default function App() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<ViewCategory>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());
  const [analyzingAll, setAnalyzingAll] = useState(false);
  const [seeded, setSeeded] = useState(false);
  const seedLockRef = useRef(false);

  // Load emails from Supabase
  const loadEmails = useCallback(async () => {
    const { data, error } = await supabase
      .from('emails')
      .select('*')
      .order('received_at', { ascending: false });

    if (error) {
      console.error('Failed to load emails:', error);
      return;
    }
    setEmails((data as Email[]) ?? []);
  }, []);

  // Seed sample data on first load
  useEffect(() => {
    if (seedLockRef.current) return;
    seedLockRef.current = true;

    (async () => {
      setLoading(true);
      // Check if any emails exist
      const { count } = await supabase
        .from('emails')
        .select('*', { count: 'exact', head: true });

      if (count === 0) {
        // Insert sample emails
        const inserts = SAMPLE_EMAILS.map((e) => ({
          sender: e.sender,
          sender_email: e.sender_email,
          subject: e.subject,
          body: e.body,
          received_at: e.received_at,
        }));
        await supabase.from('emails').insert(inserts);
      }

      await loadEmails();
      setSeeded(true);
      setLoading(false);
    })();
  }, [loadEmails]);

  // Filter emails based on active category and search
  const filteredEmails = emails.filter((email) => {
    // Category filter
    if (activeCategory === 'spam') {
      if (!email.is_spam) return false;
    } else if (activeCategory === 'starred') {
      if (!email.is_starred) return false;
    } else {
      if (email.category !== activeCategory) return false;
      if (activeCategory === 'inbox' && email.is_spam) return false;
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        email.sender.toLowerCase().includes(q) ||
        email.subject.toLowerCase().includes(q) ||
        email.body.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Select first email when category changes
  useEffect(() => {
    if (filteredEmails.length > 0 && !filteredEmails.find((e) => e.id === selectedId)) {
      setSelectedId(filteredEmails[0].id);
    }
  }, [activeCategory]);

  const selectedEmail = emails.find((e) => e.id === selectedId) ?? null;

  // ─── Actions ──────────────────────────────────────────────────────────

  const updateEmailInState = (id: string, updates: Partial<Email>) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const handleSelect = async (id: string) => {
    setSelectedId(id);
    const email = emails.find((e) => e.id === id);
    if (email && !email.is_read) {
      updateEmailInState(id, { is_read: true });
      await supabase.from('emails').update({ is_read: true }).eq('id', id);
    }
  };

  const handleToggleStar = async (id: string) => {
    const email = emails.find((e) => e.id === id);
    if (!email) return;
    const newStarred = !email.is_starred;
    updateEmailInState(id, { is_starred: newStarred });
    await supabase.from('emails').update({ is_starred: newStarred }).eq('id', id);
  };

  const handleToggleRead = async (id: string) => {
    const email = emails.find((e) => e.id === id);
    if (!email) return;
    const newRead = !email.is_read;
    updateEmailInState(id, { is_read: newRead });
    await supabase.from('emails').update({ is_read: newRead }).eq('id', id);
  };

  const handleArchive = async (id: string) => {
    updateEmailInState(id, { category: 'archive' });
    await supabase.from('emails').update({ category: 'archive' }).eq('id', id);
    setSelectedId(null);
  };

  const handleTrash = async (id: string) => {
    updateEmailInState(id, { category: 'trash' });
    await supabase.from('emails').update({ category: 'trash' }).eq('id', id);
    setSelectedId(null);
  };

  const handleToggleTaskDone = async (emailId: string, taskIndex: number) => {
    const email = emails.find((e) => e.id === emailId);
    if (!email) return;
    const newTasks = email.tasks.map((t, i) =>
      i === taskIndex ? { ...t, done: !t.done } : t
    );
    updateEmailInState(emailId, { tasks: newTasks });
    await supabase.from('emails').update({ tasks: newTasks }).eq('id', emailId);
  };

  const applyAnalysis = (email: Email, result: AnalysisResult): Partial<Email> => ({
    summary: result.summary,
    priority: result.priority,
    sentiment: result.sentiment,
    sentiment_score: result.sentiment_score,
    is_spam: result.is_spam,
    spam_reason: result.spam_reason,
    tasks: result.tasks,
    replies: result.replies,
    meeting: result.meeting,
    language: result.language,
    analyzed: true,
  });

  const handleAnalyze = async (id: string) => {
    const email = emails.find((e) => e.id === id);
    if (!email || email.analyzed) return;

    setAnalyzingIds((prev) => new Set(prev).add(id));

    // Simulate AI processing delay for UX
    await new Promise((r) => setTimeout(r, 600));

    const result = analyzeEmail(email.sender, email.sender_email, email.subject, email.body);
    const updates = applyAnalysis(email, result);
    updateEmailInState(id, updates);
    await supabase.from('emails').update(updates).eq('id', id);

    setAnalyzingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleAnalyzeAll = async () => {
    const unanalyzed = emails.filter((e) => !e.analyzed && e.category === 'inbox');
    if (unanalyzed.length === 0) return;

    setAnalyzingAll(true);
    const allIds = new Set(unanalyzed.map((e) => e.id));
    setAnalyzingIds(allIds);

    // Process sequentially with small delays
    for (const email of unanalyzed) {
      await new Promise((r) => setTimeout(r, 300));
      const result = analyzeEmail(email.sender, email.sender_email, email.subject, email.body);
      const updates = applyAnalysis(email, result);
      updateEmailInState(email.id, updates);
      await supabase.from('emails').update(updates).eq('id', email.id);
      setAnalyzingIds((prev) => {
        const next = new Set(prev);
        next.delete(email.id);
        return next;
      });
    }

    setAnalyzingAll(false);
  };

  const handleCompose = async (data: { sender: string; sender_email: string; subject: string; body: string }) => {
    const { data: inserted } = await supabase
      .from('emails')
      .insert({
        sender: data.sender,
        sender_email: data.sender_email || null,
        subject: data.subject,
        body: data.body,
        received_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (!inserted) throw new Error('Failed to save email');

    // Auto-analyze the new email
    const result = analyzeEmail(data.sender, data.sender_email || null, data.subject, data.body);
    const updates = applyAnalysis(inserted as Email, result);
    const newEmail = { ...(inserted as Email), ...updates } as Email;

    setEmails((prev) => [newEmail, ...prev]);

    await supabase.from('emails').update(updates).eq('id', newEmail.id);

    setActiveCategory('inbox');
    setSelectedId(newEmail.id);
  };

  // ─── Render ───────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-2 border-slate-700 border-t-cyan-400 rounded-full animate-spin mb-3" />
          <p className="text-slate-400 text-sm">Loading your inbox...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-slate-950 text-white overflow-hidden">
      <Sidebar
        emails={emails}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onCompose={() => setShowCompose(true)}
        isAnalyzingAll={analyzingAll}
        onAnalyzeAll={handleAnalyzeAll}
      />

      {/* Email list pane */}
      <div className="w-96 shrink-0 flex flex-col bg-slate-900 border-r border-slate-800">
        <div className="p-3 border-b border-slate-800">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search emails..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>
        <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 uppercase tracking-wide font-semibold">
            {activeCategory === 'starred' ? 'Starred' : activeCategory === 'spam' ? 'Spam' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
          </span>
          <span className="text-xs text-slate-600">{filteredEmails.length}</span>
        </div>
        <EmailList
          emails={filteredEmails}
          selectedId={selectedId}
          onSelect={handleSelect}
        />
      </div>

      {/* Detail pane */}
      {selectedEmail ? (
        <EmailDetail
          email={selectedEmail}
          onToggleStar={handleToggleStar}
          onToggleRead={handleToggleRead}
          onToggleTaskDone={handleToggleTaskDone}
          onArchive={handleArchive}
          onTrash={handleTrash}
          onAnalyze={handleAnalyze}
          isAnalyzing={analyzingIds.has(selectedEmail.id)}
        />
      ) : (
        <EmptyState />
      )}

      {showCompose && (
        <ComposeModal
          onClose={() => setShowCompose(false)}
          onSend={handleCompose}
          autoAnalyze={true}
        />
      )}
    </div>
  );
}
