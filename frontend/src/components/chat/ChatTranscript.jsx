import MarkdownRenderer from '../common/MarkdownRenderer';
import WorkflowOutcome from '../agent/WorkflowOutcome';
import ChatSuggestions from '../agent/ChatSuggestions';
import { chatSuggestions } from '../../config/chatSuggestions';
import { isOpenWorkflow } from '../../config/workflowTimeline';

export function ChatMessageList({ messages, currentDraft, disabled, onSuggestion, onViewPetitions }) {
  const last = messages.at(-1);
  const suggestions = chatSuggestions(last, { currentDraft,
    lastUserText: messages.findLast(message => message.sender === 'user')?.text || '' });
  return <div className="space-y-3" role="log" aria-label="Cuộc trò chuyện">
    {messages.map(message => {
      const isUser = message.sender === 'user';
      const outcome = message.workflowOutcome;
      return <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[85%] break-words rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
          isUser ? 'bg-[#0B3B82] text-white'
            : message.isError ? 'border border-red-200 bg-red-50 text-red-900'
              : 'border border-slate-200 bg-white text-slate-800'}`}>
          <MarkdownRenderer content={message.text} isUser={isUser} compact inheritColor />
          {/* An open petition is shown by the workflow card, so only finished ones carry a result here. */}
          {outcome && !isOpenWorkflow(outcome) && <WorkflowOutcome outcome={outcome} onViewPetitions={onViewPetitions} />}
          {message.timestamp && <p className={`mt-1 text-[10px] ${isUser ? 'text-blue-100' : 'text-slate-400'}`}>{message.timestamp}</p>}
          {message === last && <ChatSuggestions suggestions={suggestions} onChoose={onSuggestion} disabled={disabled} />}
        </div>
      </div>;
    })}
  </div>;
}

export function ChatComposer({ value, onChange, onSend, disabled }) {
  const submit = event => {
    event.preventDefault();
    if (!disabled && value.trim()) onSend();
  };
  return <form onSubmit={submit} className="flex shrink-0 items-end gap-2 border-t border-slate-200 bg-white p-3">
    <textarea value={value} rows={2} aria-label="Nội dung tin nhắn" placeholder="Nhập câu hỏi hoặc yêu cầu của bạn..."
      onChange={event => onChange(event.target.value)}
      // isComposing: Enter must not send while a Vietnamese input method is still composing a word.
      onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }}
      className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-[#0B3B82]" />
    <button type="submit" disabled={disabled || !value.trim()}
      className="rounded-xl bg-[#0B3B82] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">Gửi</button>
  </form>;
}
