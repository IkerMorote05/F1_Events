
export function errorHandler(error, req, res, next) {
  console.error("F1 AI Error:", error);

  const status = error.message === "Agente no válido"
    ? 400
    : 500;

  res.status(status).json({
    success: false,
    error: status === 400
      ? error.message
      : "Ha ocurrido un error procesando tu consulta.",
  });
}
