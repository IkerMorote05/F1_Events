
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function askGroq({
  system,
  message,
  context = {},
  history = [],
  maxTokens = 1200,
  responseFormat,
}) {
  const messages = [
    {
      role: "system",
      content: system,
    },
    ...history.slice(-10),
    {
      role: "user",
      content: `
        CONTEXTO DE LA BASE DE DATOS:
        ${JSON.stringify(context)}

        CONSULTA DEL USUARIO:
        ${message}
      `,
    },
  ];

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    messages,
    temperature: 0.4,
    max_tokens: maxTokens,
    ...(responseFormat ? { response_format: responseFormat } : {}),
  });

  return completion.choices[0].message.content;
}

export default groq;
