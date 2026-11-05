import { Loader2, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useToast } from "../../contexts/ToastContext";
import { api, getErrorMessage } from "../../lib/api";
import { cn } from "../../lib/utils";
import type { TutorMessage, TutorResponse } from "../../types";
import { RichText } from "../ui/RichText";

const SUGGESTIONS = [
  "Explain this like I'm 12.",
  "Give me a real-world example.",
  "What should I remember for a quiz?",
];

export function TutorPanel({
  lessonId,
  initialMessages,
}: {
  lessonId: number;
  initialMessages: TutorMessage[];
}) {
  const [messages, setMessages] = useState<TutorMessage[]>(initialMessages);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { notify } = useToast();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, sending]);

  const ask = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || sending) return;
    setSending(true);
    setQuestion("");
    try {
      const response = await api.post<TutorResponse>(`/lessons/${lessonId}/ask/`, {
        question: trimmed,
      });
      setMessages((current) => [
        ...current,
        response.data.user_message,
        response.data.assistant_message,
      ]);
    } catch (error) {
      setQuestion(trimmed);
      notify(getErrorMessage(error), "error");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(question);
    }
  };

  return (
    <section className="card overflow-hidden" aria-labelledby="tutor-heading">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow">Tutor</p>
            <h2 id="tutor-heading" className="mt-0.5 font-display text-lg font-semibold text-white">
              Ask about this lesson
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          Grounded in this lesson
        </span>
      </header>

      <div
        ref={listRef}
        className="max-h-[420px] space-y-4 overflow-y-auto px-5 py-4"
        aria-live="polite"
        aria-label="Tutor conversation"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex gap-3", message.role === "user" ? "flex-row-reverse" : "")}
          >
            <span
              className={cn(
                "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                message.role === "assistant"
                  ? "bg-gradient-to-br from-violet-500 to-cyan-400 text-ink-950"
                  : "border border-white/10 bg-white/[0.06] text-mist-200",
              )}
              aria-hidden="true"
            >
              {message.role === "assistant" ? <Sparkles className="h-3.5 w-3.5" /> : "You"}
            </span>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                message.role === "assistant"
                  ? "rounded-tl-sm border border-white/[0.06] bg-ink-900/80 text-mist-200"
                  : "rounded-tr-sm bg-violet-500/20 text-violet-50",
              )}
            >
              <RichText text={message.content} />
            </div>
          </div>
        ))}

        {sending ? (
          <div className="flex items-center gap-3" role="status" aria-label="Tutor is thinking">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-ink-950">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-2xl rounded-tl-sm border border-white/[0.06] bg-ink-900/80 px-3 py-2.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mist-400" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mist-400 [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mist-400 [animation-delay:300ms]" />
            </span>
          </div>
        ) : null}
      </div>

      {messages.length <= 1 && !sending ? (
        <div className="flex flex-wrap gap-1.5 px-5 pb-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void ask(suggestion)}
              className="chip text-[10px]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="border-t border-white/[0.06] p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <div className="flex items-end gap-2">
          <label className="sr-only" htmlFor="tutor-question">
            Ask the tutor a question
          </label>
          <textarea
            id="tutor-question"
            ref={inputRef}
            rows={2}
            maxLength={600}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about a step, an example, or why the rule works…"
            className="input resize-none !py-2 text-sm"
          />
          <button
            type="submit"
            disabled={question.trim().length < 2 || sending}
            className="btn-primary h-[42px] !px-3"
            aria-label="Send question"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-[10px] text-mist-600">
          Enter to send · Shift + Enter for a new line · 600 character limit
        </p>
      </form>
    </section>
  );
}
