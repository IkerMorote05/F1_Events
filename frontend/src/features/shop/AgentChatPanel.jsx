import React, { useId, useState } from 'react';
import { Send } from 'lucide-react';
import { askAiAgent } from '../../services/aiAgentService';
import { normalizeApiError } from '../../utils/errorHandler';

export const AgentChatPanel = ({
  context,
  agent = 'f1_assistant',
  title = 'F1 Assistant',
  description = 'Resuelve tus dudas sobre esta ficha y la Fórmula 1.',
  placeholder = 'Escribe tu pregunta...'
}) => {
  const inputId = useId();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [hasAsked, setHasAsked] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = question.trim();
    if (!message || loading) return;

    setMessages((currentMessages) => [...currentMessages, { role: 'user', content: message }]);
    setQuestion('');
    setError(null);
    setLoading(true);
    setHasAsked(true);

    try {
      const response = await askAiAgent(message, context, messages, agent);
      setMessages((currentMessages) => [...currentMessages, { role: 'assistant', content: response }]);
    } catch (requestError) {
      setError(normalizeApiError(requestError).message);
    } finally {
      setLoading(false);
    }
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
              <div className="f1-assistant-message-content">{item.content}</div>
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
