
import { Router } from "express";

import { circuitVisualizer } from "../agents/circuitVisualizer.js";
import { f1DataService } from "../services/f1DataService.js";

const router = Router();

router.post("/:id/visualize", async (req, res, next) => {
  try {
    const { id } = req.params;

    const circuit = await f1DataService.getCircuitById(id);

    if (!circuit) {
      return res.status(404).json({
        success: false,
        error: "Circuito no encontrado",
      });
    }

    const result = await circuitVisualizer(
      req.body?.message || "Analiza este circuito de Fórmula 1",
      circuit
    );

    res.json({
      success: true,
      agent: "circuit_visualizer",
      ...result,
    });

  } catch (error) {
    next(error);
  }
});

export default router;
