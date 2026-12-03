import React, { useId, useState } from 'react';
import { Send } from 'lucide-react';
import { useAiAgentChat } from '../../hooks/useAiAgentChat';

const parsePlainTextResponse = (content) => {
  const blocks = [];
  let paragraph = [];
  let listItems = [];
  let listType = null;

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim();
    if (text) blocks.push({ type: 'paragraph', text });
    paragraph = [];
  };

  const flushList = () => {
    if (listItems.length) blocks.push({ type: listType, items: listItems });
    listItems = [];
    listType = null;
  };

  const lines = String(content || '').replace(/\r\n?/g, '\n').trim().split('\n');
  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      return;
    }

    const unorderedItem = line.match(/^[-*•]\s+(.+)$/);
    const orderedItem = line.match(/^\d+[.)]\s+(.+)$/);
    const listItem = unorderedItem || orderedItem;

    if (listItem) {
      flushParagraph();
      const nextListType = orderedItem ? 'ordered' : 'unordered';
      if (listType && listType !== nextListType) flushList();
      listType = nextListType;
      listItems.push(listItem[1].trim());
      return;
    }

    flushList();
    paragraph.push(line);
  });

  flushParagraph();
  flushList();
  return blocks;
};

const AssistantResponse = ({ content }) => (
  <div className="f1-assistant-response">
    {parsePlainTextResponse(content).map((block, index) => {
      if (block.type === 'unordered' || block.type === 'ordered') {
        const List = block.type === 'ordered' ? 'ol' : 'ul';
        return (
          <List className="f1-assistant-response-list" key={`list-${index}`}>
            {block.items.map((item, itemIndex) => <li key={`item-${itemIndex}`}>{item}</li>)}
          </List>
        );
      }

      return <p key={`paragraph-${index}`}>{block.text}</p>;
    })}
  </div>
);

export const AgentChatPanel = ({
  context,
  agent = 'f1_assistant',
  title = 'F1 Assistant',
  description = 'Resuelve tus dudas sobre esta ficha y la Fórmula 1.',
  placeholder = 'Escribe tu pregunta...'
}) => {
  const inputId = useId();
  const [question, setQuestion] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [hasAsked, setHasAsked] = useState(false);
  const { messages, loading, error, sendMessage } = useAiAgentChat(agent);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = question.trim();
    if (!message || loading) return;

    setQuestion('');
    setHasAsked(true);
    await sendMessage(message, context);
  };

  return (
    <>
      {!hasAsked ? (
        <button
          type="button"
          className="f1-assistant-launch-button"
          onClick={() => setChatOpen(true)}
          aria-controls={`${inputId}-chat`}
          aria-expanded={chatOpen}
        >
          <span className="f1-assistant-launch-avatar" aria-hidden="true">IA</span>
          <span className="f1-assistant-launch-copy">
            <strong>{title}</strong>
            <span>{chatOpen ? 'Listo para tu consulta' : 'Iniciar consulta'}</span>
          </span>
          <span className="f1-assistant-launch-action">{chatOpen ? 'Abierto' : 'Abrir'}</span>
        </button>
      ) : null}

      <section
        id={`${inputId}-chat`}
        className="f1-assistant-panel"
        aria-labelledby={`${inputId}-title`}
        hidden={!chatOpen}
      >
        <header className="f1-assistant-header">
          <div>
            <p className="piloto-eyebrow">Asistente IA</p>
            <h2 id={`${inputId}-title`}>{title}</h2>
            <p>{description}</p>
          </div>
        </header>

        <div className="f1-assistant-messages" aria-live="polite">
          {messages.length === 0 ? (
            <p className="f1-assistant-empty">Escribe una pregunta para empezar.</p>
          ) : messages.map((item, index) => (
            <article className={`f1-assistant-message is-${item.role}`} key={`${item.role}-${index}`}>
              <header className="f1-assistant-message-header">
                <span className="f1-assistant-message-avatar" aria-hidden="true">
                  {item.role === 'user' ? 'Tú' : 'IA'}
                </span>
                <strong>{item.role === 'user' ? 'Tú' : title}</strong>
              </header>
              <div className="f1-assistant-message-content">
                {item.role === 'assistant' ? (
                  <AssistantResponse content={item.content} />
                ) : item.content}
              </div>
            </article>
          ))}
          {loading ? <p className="f1-assistant-loading" role="status">{title} está respondiendo...</p> : null}
        </div>

        {error ? <p className="f1-assistant-error" role="alert">{error}</p> : null}

        <form className="f1-assistant-form" onSubmit={handleSubmit}>
          <label htmlFor={inputId}>Tu pregunta</label>
          <textarea
            id={inputId}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            maxLength={3000}
            rows={3}
            placeholder={placeholder}
            disabled={loading}
            required
          />
          <button type="submit" className="btn-primary" disabled={loading || !question.trim()}>
            <Send size={16} aria-hidden="true" />
            {loading ? 'Enviando...' : 'Preguntar'}
          </button>
        </form>
      </section>
    </>
  );
};

export default AgentChatPanel;
