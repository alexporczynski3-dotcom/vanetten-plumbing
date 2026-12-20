import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, ExternalLink, MessageSquare, Send, X } from 'lucide-react';
import {
  BOOKING_SHARE_URL,
  type ChatMessageDTO,
  type ChatNavigationAction,
  type ChatResponsePayload,
  type PageId,
} from '../lib/service-request';

interface DisplayMessage extends ChatMessageDTO {
  id: string;
  navigation?: ChatNavigationAction;
  showBookingLink?: boolean;
  isError?: boolean;
}

interface ChatAssistantProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  currentPage: PageId;
  onNavigate: (action: ChatNavigationAction) => void;
}

const PAGE_LABELS: Record<PageId, string> = {
  home: 'Home',
  services: 'Services',
  area: 'Service Area',
  reviews: 'Reviews',
  request: 'Schedule',
};

const QUICK_PROMPTS = [
  'Book an appointment',
  'Show me Water Heaters',
  'What towns do you serve?',
  'Show reviews',
] as const;

export function ChatAssistant({
  isOpen,
  onToggle,
  currentPage,
  onNavigate,
}: ChatAssistantProps) {
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I can show you around our services, towns, and reviews, and help you pick an open appointment time right away—no sign-in needed. How can I help today?',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, messages.length, isSending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: DisplayMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setDraft('');
    setIsSending(true);

    try {
      const payloadMessages: ChatMessageDTO[] = nextMessages
        .filter((m) => !m.isError)
        .slice(-16)
        .map((m) => ({ role: m.role, text: m.text }));

      const timeZone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';

      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          currentPage,
          timeZone,
        }),
      });

      const data = (await resp.json()) as ChatResponsePayload;

      if (!resp.ok || !data.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ??
              'Sorry, I ran into a problem. You can reach Van Etten anytime at 203-734-4259.',
            isError: true,
          },
        ]);
        return;
      }

      if (data.navigation) {
        onNavigate(data.navigation);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply ?? 'How else can I help you?',
          navigation: data.navigation,
          showBookingLink: data.showBookingLink,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error reaching the assistant. Please try again or call 203-734-4259.',
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open Van Etten AI Assistant & Booking Chat"
          className="inline-flex items-center gap-2.5 px-5 py-3.5 min-h-[48px] rounded-full bg-[#0066B3] text-white text-sm font-semibold shadow-lg hover:bg-[#004F8C] transition-colors duration-150 whitespace-nowrap cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Chat &amp; Book</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Van Etten Plumbing & Heating AI Assistant"
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[min(580px,calc(100vh-5rem))] bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#0B1F3A] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold leading-tight">
            Van Etten Assistant
          </p>
          <p className="text-xs text-slate-300 mt-0.5 truncate">
            Viewing {PAGE_LABELS[currentPage]} · Online booking ready
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggle(false)}
          aria-label="Close chat assistant"
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-slate-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#0066B3] text-white'
                  : msg.isError
                    ? 'bg-red-50 border border-red-200 text-red-800'
                    : 'bg-white border border-slate-200 text-slate-800'
              }`}
            >
              {msg.text}
            </div>

            {msg.navigation && !msg.showBookingLink && (
              <button
                type="button"
                onClick={() => onNavigate(msg.navigation!)}
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066B3] hover:text-[#004F8C] cursor-pointer"
              >
                <span>Open {PAGE_LABELS[msg.navigation.page]}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {msg.showBookingLink && (
              <div className="mt-2 w-full max-w-[92%] rounded-xl border border-sky-200 bg-white p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0066B3]">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Online Booking Schedule</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Book a 1-hour visit or estimate—no sign-in needed. Larger jobs are scheduled
                  afterward.
                </p>
                <div className="flex flex-col gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'request' })}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#0066B3] text-white text-xs font-semibold hover:bg-[#004F8C] transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Open Schedule on Site</span>
                  </button>
                  <a
                    href={BOOKING_SHARE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:border-[#0066B3]/40 hover:bg-sky-50/40 transition-colors"
                  >
                    <span>Open in Google Calendar</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        ))}

        {messages.length <= 1 && !isSending && (
          <div className="pt-2 space-y-1.5">
            <p className="text-xs font-medium text-slate-500">Quick actions</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:border-sky-300 hover:text-[#0066B3] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-500">
              Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask anything or book a visit…"
          disabled={isSending}
          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0066B3] outline-none"
        />
        <button
          type="submit"
          disabled={isSending || !draft.trim()}
          aria-label="Send message"
          className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg bg-[#0066B3] text-white hover:bg-[#004F8C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
