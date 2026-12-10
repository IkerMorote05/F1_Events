
import { askGroq } from "../services/groqService.js";
import { generateCircuitSVGForCircuit } from "../services/circuitSvgService.js";
import { PROFESSIONAL_RESPONSE_STYLE } from "./prompts/professionalResponseStyle.js";

const SYSTEM_PROMPT = `
Eres Circuit Visualizer AI, un experto en circuitos de Fórmula 1.

Tu trabajo consiste en analizar la información técnica de un circuito.

Debes proporcionar:
- Descripción del trazado.
- Características principales.
- Curvas importantes.
- Sectores.
- Zonas DRS.
- Puntos de adelantamiento, si están documentados.
- Consejos para comprender el circuito.

REGLAS:
1. Utiliza exclusivamente los datos recibidos y resultados oficiales de paginas como https://www.formula1.com/.
2. No inventes distancias ni estadísticas.
3. No inventes zonas DRS.
4. No inventes curvas.
5. Si faltan datos, indícalo.
6. Responde en el idioma del usuario.
7. No afirmes que has generado una imagen.
8. No presentes un esquema conceptual como si fuera el trazado real.
9. Basate en el numero de curvas y direcciones con los datos de la pagina oficial de la f1

`;

export async function circuitVisualizer(message, circuit) {
  if (!circuit) {
    throw new Error("No se ha encontrado el circuito");
  }

  const visualizerCircuit = {
    ...circuit,
    name: circuit.name || circuit.nombre || "Circuito",
  };
  const analysis = await askGroq({
    system: `${SYSTEM_PROMPT}\n${PROFESSIONAL_RESPONSE_STYLE}`,
    message: JSON.stringify(circuit),
  });

  const { svg, geometryStatus, geometrySource } = await generateCircuitSVGForCircuit(visualizerCircuit);

  return {
    circuit: visualizerCircuit.name,
    analysis,
    image: {
      format: "svg",
      content: svg,
      isIllustrative: geometryStatus === "approximate" || geometryStatus === "unavailable",
      geometryStatus,
      geometrySource,
    },
  };
}
