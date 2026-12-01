
import { askGroq } from "../services/groqService.js";
import { generateCircuitSVG } from "../services/circuitSvgService.js";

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
1. Utiliza exclusivamente los datos recibidos.
2. No inventes distancias ni estadísticas.
3. No inventes zonas DRS.
4. No inventes curvas.
5. Si faltan datos, indícalo.
6. Responde en el idioma del usuario.
7. No afirmes que has generado una imagen.
`;

export async function circuitVisualizer(message, circuit) {
  if (!circuit) {
    throw new Error("No se ha encontrado el circuito");
  }

  const analysis = await askGroq({
    system: SYSTEM_PROMPT,
    message,
    context: circuit,
  });

  const svg = generateCircuitSVG(circuit);

  return {
    circuit: circuit.name,
    analysis,
    image: {
      format: "svg",
      content: svg,
    },
  };
}
