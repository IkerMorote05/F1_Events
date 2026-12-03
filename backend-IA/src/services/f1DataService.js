
/*
  Sustituir estos métodos por consultas reales a tu base de datos.

  Entidades:
  - drivers
  - teams
  - races
  - circuits
  - tickets
*/


export const f1DataService = {

  async getPilotos() {
    return [];
  },

  async getEscuderias() {
    return [];
  },

  async getClasificacion() {
    return [];
  },

  async getCarreras() {
    return [];
  },

  async getRaceDetails() {
    return [];
  },

  async getCircuitos() {
    return [];
  },

  async getTickets() {
    return [];
  },

  async getCircuitDetails() {
    return [];
  },

  async getTicketDetails() {
    return [];
  },

  async getCircuitById(id) {
    const apiBaseUrl = process.env.F1_API_BASE_URL || "http://localhost:3000/api";
    const response = await fetch(
      `${apiBaseUrl.replace(/\/$/, "")}/circuitos/${encodeURIComponent(id)}`
    );

    if (response.status === 404) {
      return null;
    }

    const responseData = await response.json();
    if (!response.ok) {
      throw new Error(responseData.message || "No se pudo consultar el circuito");
    }

    return responseData.data ?? responseData;
  },

};


// Devuelve únicamente los datos necesarios para cada agente.
export async function getAgentContext(agent) {
  switch (agent) {

    case "f1_assistant":
      return {
        drivers: await f1DataService.getDrivers(),
        teams: await f1DataService.getTeams(),
        races: await f1DataService.getRaces(),
        circuits: await f1DataService.getCircuits(),
      };

    case "race_analyst":
      return {
        drivers: await f1DataService.getDrivers(),
        teams: await f1DataService.getTeams(),
        standings: await f1DataService.getStandings(),
        races: await f1DataService.getRaceDetails(),
      };

    case "ticket_agent":
      return {
        races: await f1DataService.getRaces(),
        circuits: await f1DataService.getCircuits(),
        tickets: await f1DataService.getTickets(),
      };

    case "circuit_guide":
      return {
        circuits: await f1DataService.getCircuitDetails(),
        races: await f1DataService.getRaces(),
      };

    default:
      return {};
  }
}
