import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageCircle, Send } from 'lucide-react';
import type { ChatMessage } from '../game/types';

interface WorldChatProps {
  messages: ChatMessage[];
  onlineCount: number;
  onSend: (text: string) => void;
}

const QUICK_PHRASES = ['Lên Cổ Kiếm Đàn săn Boss!', 'Tổ đội farm Rừng Trúc nào!', 'Đạo hữu khỏe không?'];

export const WorldChat: React.FC<WorldChatProps> = ({ messages, onlineCount, onSend }) => {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft('');
  };

  return (
    <div
      data-testid="world-chat"
      className="pointer-events-auto w-[198px] sm:w-[244px] rounded-md bg-[#060c18]/78 border border-slate-700/75 overflow-hidden select-none"
    >
      {/* Header with Collapse/Expand Toggle */}
      <button
        type="button"
        data-testid="btn-toggle-chat"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-2 py-1 bg-[#0a1324]/90 border-b border-slate-800 text-[10px] font-bold text-teal-200"
      >
        <span className="flex items-center gap-1">
          <MessageCircle className="w-3 h-3 text-amber-300" />
          <span>Thế Giới ({onlineCount} trực tuyến)</span>
        </span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {open && (
        <div className="p-1 sm:p-1.5 flex flex-col gap-1">
          <div className="max-h-[42px] sm:max-h-[80px] overflow-y-auto space-y-0.5 pr-0.5">
            {messages.slice(-4).map((m) => (
              <div key={m.id} className="text-[9px] sm:text-[10px] leading-tight text-slate-200">
                <span className="font-bold" style={{ color: m.color }}>
                  {m.senderRealm ? `[${m.senderRealm}] ` : ''}
                  {m.sender}:{' '}
                </span>
                <span className="text-slate-100/90">{m.text}</span>
              </div>
            ))}
          </div>

          {/* Quick-tap chat chips */}
          <div className="hidden sm:flex items-center gap-1 overflow-x-auto no-scrollbar">
            {QUICK_PHRASES.map((phrase, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onSend(phrase)}
                className="shrink-0 px-1.5 py-[1px] rounded bg-[#102038] border border-teal-400/35 text-[8px] text-teal-200"
              >
                {i === 0 ? 'Săn Boss' : i === 1 ? 'Farm Quái' : 'Chào'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhắn kênh thế giới..."
              maxLength={80}
              className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-[#050a14] border border-slate-700 text-[9px] sm:text-[10px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 select-text"
            />
            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              className="flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded bg-amber-500/20 border border-amber-400/60 text-amber-200 shrink-0"
            >
              <Send className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
