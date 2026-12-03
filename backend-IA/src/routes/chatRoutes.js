
import { Router } from "express";
import { runOrchestrator } from "../agents/orchestrator.js";

const router = Router();

const availableAgents = [
  {
    id: "f1_assistant",
    name: "F1 Assistant",
    description: "Asistente general de Fórmula 1",
  },
  {
    id: "race_analyst",
    name: "Race Analyst",
    description: "Análisis de pilotos y carreras",
  },
  {
    id: "ticket_agent",
    name: "Ticket Agent",
    description: "Asistente de entradas",
  },
  {
    id: "circuit_guide",
    name: "Circuit Guide",
    description: "Experto en circuitos",
  },
];

router.get("/agents", (req, res) => {
  res.json({
    success: true,
    agents: availableAgents,
  });
});

router.post("/chat", async (req, res, next) => {
  try {
    const {
      message,
      history = [],
      agent = "auto",
      context,
    } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        error: "El mensaje es obligatorio y debe tener hasta 3000 caracteres.",
      });
    }

    if (
      !Array.isArray(history) ||
      history.length > 10 ||
      history.some(
        item =>
          !["user", "assistant"].includes(item.role) ||
          typeof item.content !== "string" ||
          item.content.length > 3000
      )
    ) {
      return res.status(400).json({
        success: false,
        error: "Historial de conversación no válido.",
      });
    }

    if (typeof agent !== "string") {
      return res.status(400).json({
        success: false,
        error: "Agente no válido.",
      });
    }

    if (context !== undefined) {
      const isObject = context !== null && typeof context === "object" && !Array.isArray(context);
      const supportsContext = ["f1_assistant", "race_analyst", "circuit_guide", "ticket_agent"].includes(agent);
      if (!supportsContext || !isObject || JSON.stringify(context).length > 4000) {
        return res.status(400).json({
          success: false,
          error: "Contexto no válido.",
        });
      }
    }

    const result = await runOrchestrator({
      message: message.trim(),
      history,
      selectedAgent: agent,
      context,
    });

    res.json(result);

  } catch (error) {
    next(error);
  }
});

export default router;
