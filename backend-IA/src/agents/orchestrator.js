
import groq from "../services/groqService.js";

import { f1Assistant } from "./f1Assistant.js";
import { raceAnalyst } from "./raceAnalyst.js";
import { ticketAgent } from "./ticketAgent.js";
import { circuitGuide } from "./circuitGuide.js";
import { circuitVisualizer } from "./circuitVisualizer.js";
import { getAgentContext } from "../services/f1DataService.js";

const agents = {
  f1_assistant: f1Assistant,
  race_analyst: raceAnalyst,
  ticket_agent: ticketAgent,
  circuit_guide: circuitGuide,
  circuit_visualizer: circuitVisualizer
};

const agentDescriptions = {
  f1_assistant: "Consultas generales sobre F1, pilotos y escuderias.",
  race_analyst: "Clasificaciones, resultados, estadisticas y comparaciones.",
  ticket_agent: "Entradas, precios, disponibilidad y compra de tickets.",
  circuit_guide: "Informacion, caracteristicas y comparaciones de circuitos.",
circuit_visualizer: "Generación de mapas técnicos SVG",
};

async function classifyIntent(message) {
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",

    messages: [
      {
        role: "system",
        content: `
          Eres un clasificador de intenciones para una aplicación F1.

          Debes elegir exactamente uno de estos agentes:

          f1_assistant: consultas generales de Fórmula 1,
          pilotos y escuderías.

          race_analyst: clasificaciones, resultados,
          estadísticas y comparaciones deportivas.

          ticket_agent: entradas, precios, disponibilidad
          y compras de tickets.

          circuit_guide: información y características
          de circuitos.

          circuit_visualizer:
Cuando el usuario quiera generar, visualizar o consultar
un mapa técnico o una representación gráfica de un circuito.

          Devuelve exclusivamente un JSON con esta estructura:
          {
            "agent": "nombre_del_agente",
            "reason": "motivo breve"
          }

          No respondas a la pregunta del usuario.
        `,
      },
      {
        role: "user",
        content: message,
      },
    ],

    response_format: {
      type: "json_object",
    },

    temperature: 0,
    max_tokens: 150,
  });

  const result = JSON.parse(
    completion.choices[0].message.content
  );

  if (!Object.hasOwn(agents, result.agent)) {
    return {
      agent: "f1_assistant",
      reason: "Consulta general de Fórmula 1",
    };
  }

  return result;
}

export async function runOrchestrator({
  message,
  history = [],
  selectedAgent = "auto",
  context: suppliedContext,
}) {
  let agent;
  let reason;

  // Permitir seleccionar manualmente un agente.
  if (selectedAgent !== "auto") {
    if (!Object.hasOwn(agents, selectedAgent)) {
      throw new Error("Agente no válido");
    }

    agent = selectedAgent;
    reason = "Agente seleccionado manualmente";
  } else {
    const classification = await classifyIntent(message);

    agent = classification.agent;
    reason = classification.reason;
  }

  // Recuperar datos específicos del agente.
  const context = suppliedContext ?? await getAgentContext(agent);

  // Ejecutar el agente especializado.
  const response = await agents[agent](
    message,
    context,
    history
  );

  return {
    success: true,
    agent,
    agentName: agentDescriptions[agent],
    reason,
    response,
  };
}
