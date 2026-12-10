
import { Router } from "express";

import { circuitVisualizer } from "../agents/circuitVisualizer.js";
import { f1DataService } from "../services/f1DataService.js";
import { generateCircuitSVGForCircuit } from "../services/circuitSvgService.js";

const router = Router();

router.post("/svg", async (req, res, next) => {
  try {
    const { circuit } = req.body ?? {};
    const name = circuit?.name ?? circuit?.nombre;
    if (
      !circuit
      || typeof circuit !== "object"
      || Array.isArray(circuit)
      || typeof name !== "string"
      || !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Los datos del circuito y su nombre son obligatorios.",
      });
    }

    const result = await generateCircuitSVGForCircuit(circuit);
    res.json({
      success: true,
      image: {
        format: "svg",
        content: result.svg,
        geometryStatus: result.geometryStatus,
        geometrySource: result.geometrySource,
        isIllustrative: result.geometryStatus === "approximate" || result.geometryStatus === "unavailable",
      },
    });
  } catch (error) {
    next(error);
  }
});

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
