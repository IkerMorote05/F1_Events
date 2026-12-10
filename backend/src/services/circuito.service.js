const mongoose = require('mongoose');
const circuitoRepository = require('../repositories/circuito.repository');
const carreraRepository = require('../repositories/carrera.repository');
const locationRepository = require('../repositories/location.repository');
const categoriaCircuitosRepository = require('../repositories/categoria-circuitos.repository');
const categoriaGlobalRepository = require('../repositories/categoria-global.repository');
const AppError = require('../utils/appError');
const slugify = require('../utils/slug');
const { createUniqueSlug } = slugify;

const escapeXml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
})[character]);

const circuitSvgFallback = (name, status, circuit = {}) => {
  const details = [];
  const description = circuit.description ?? circuit.descripcion;
  const corners = Array.isArray(circuit.corners) ? circuit.corners : [];
  const sectors = Array.isArray(circuit.sectors) ? circuit.sectors : [];
  const drsZones = Array.isArray(circuit.drsZones) ? circuit.drsZones : [];

  if (description) details.push(`Descripción: ${description}`);
  if (corners.length) {
    details.push(`Curvas (${corners.length}): ${corners.map((corner, index) => corner?.number ?? index + 1).join(', ')}`);
  }
  if (sectors.length) {
    details.push(`Sectores: ${sectors.map((sector, index) => typeof sector === 'string' ? sector : sector?.name ?? sector?.label ?? `S${index + 1}`).join(', ')}`);
  }
  if (drsZones.length) {
    details.push(`Zonas DRS: ${drsZones.map((zone, index) => typeof zone === 'string' ? zone : zone?.name ?? zone?.label ?? `Zona ${index + 1}`).join(', ')}`);
  }

  const detailsMarkup = details.map((detail, index) => `
    <text x="35" y="${370 + index * 22}" fill="#d1d5db" font-size="14">${escapeXml(detail)}</text>
  `).join('');
  const height = Math.max(600, 400 + details.length * 22);

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${height}"
       role="img" aria-label="Geometría ${status} para ${escapeXml(name)}">
    <title>${escapeXml(name)}</title>
    <desc>${escapeXml(description)}</desc>
    <metadata>Geometría ${status}; no representa un trazado oficial.</metadata>
    <rect width="100%" height="100%" fill="#10151f"/>
    <text x="35" y="46" fill="#ffffff" font-size="22" font-weight="bold">${escapeXml(name)}</text>
    <text x="35" y="286" fill="#ffb4b4" font-size="20" font-weight="bold">
      ${status === 'pending' ? 'GEOMETRÍA EN GENERACIÓN' : 'GEOMETRÍA NO DISPONIBLE'}
    </text>
    <text x="35" y="318" fill="#9ca3af" font-size="14">
      ${status === 'pending'
    ? 'Se está buscando una fuente fiable para generar el trazado.'
    : 'No se ha podido verificar ni generar una geometría específica.'}
    </text>
    ${detailsMarkup}
  </svg>
  `;
};

class CircuitoService {
  async generateAndRegisterCircuitSvg(circuit) {
    try {
      const location = circuit.location?.toObject?.() ?? circuit.location;
      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:3002';
      const response = await fetch(new URL('/api/circuits/svg', aiServiceUrl), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circuit: {
            name: circuit.nombre,
            nombre: circuit.nombre,
            longitud: circuit.longitud,
            description: circuit.description,
            location,
            coordinates: circuit.coordinates,
            corners: circuit.corners,
            sectors: circuit.sectors,
            drsZones: circuit.drsZones,
          },
        }),
        signal: AbortSignal.timeout(90000),
      });

      if (!response.ok) {
        throw new Error(`El servicio IA respondió con HTTP ${response.status}`);
      }

      const result = await response.json();
      const image = result?.image;
      if (
        result?.success !== true
        || typeof image?.content !== 'string'
        || !image.content.trimStart().startsWith('<svg')
        || !['verified', 'official-map', 'approximate', 'unavailable'].includes(image.geometryStatus)
      ) {
        throw new Error('El servicio IA devolvió un SVG de circuito no válido');
      }

      return circuitoRepository.update(circuit._id, {
        trackSvg: image.content,
        geometryStatus: image.geometryStatus,
        geometrySource: image.geometrySource || '',
      });
    } catch (error) {
      console.warn(`[CircuitoService] No se pudo generar el SVG de "${circuit.nombre}": ${error.message}`);
      return circuitoRepository.update(circuit._id, {
        trackSvg: circuitSvgFallback(circuit.nombre, 'unavailable', circuit),
        geometryStatus: 'unavailable',
        geometrySource: 'No se pudo completar la generación automática.',
      });
    }
  }

  async resolveCategoryReference(field, value) {
    if (value === undefined) {
      return undefined;
    }
    if (value === null || (typeof value === 'string' && !value.trim())) {
      return field === 'desgaste' ? null : undefined;
    }
    if (typeof value !== 'string') {
      throw new AppError(`El valor de ${field} no es válido`, 400);
    }

    const normalizedValue = value.trim();
    let category;
    if (mongoose.Types.ObjectId.isValid(normalizedValue)) {
      category = await categoriaCircuitosRepository.findById(normalizedValue);
      if (!category || typeof category[field] !== 'string' || !category[field].trim()) {
        throw new AppError(`La categoría de ${field} proporcionada no existe`, 400);
      }
    } else {
      const method = field === 'tipo' ? 'findByTipo' : 'findByDesgaste';
      category = await categoriaCircuitosRepository[method](normalizedValue);
      if (!category) {
        category = await categoriaCircuitosRepository.create({
          [field]: normalizedValue,
          slug: `${field}-${slugify(normalizedValue) || 'categoria'}`,
        });
      }
    }
    return category._id;
  }

  async resolveCategoryReferences(data) {
    for (const field of ['tipo', 'desgaste']) {
      if (data[field] !== undefined) {
        data[field] = await this.resolveCategoryReference(field, data[field]);
      }
    }
  }

  async resolveGlobalCategory(value, required = false) {
    if (value === undefined || value === null || value === '') {
      if (required) {
        throw new AppError('La categoría del circuito es obligatoria', 400);
      }
      return undefined;
    }
    if (typeof value !== 'string') {
      throw new AppError('El valor de la categoría no es válido', 400);
    }

    const normalizedValue = value.trim();
    const category = mongoose.Types.ObjectId.isValid(normalizedValue)
      ? await categoriaGlobalRepository.findById(normalizedValue)
      : await categoriaGlobalRepository.findActiveByCompeticion(normalizedValue);
    if (!category) {
      throw new AppError('La categoría proporcionada no existe', 400);
    }
    return category._id;
  }

  async validateRelations(data, required = false) {
    if (data.location === undefined) {
      if (required) {
        throw new AppError('La ubicación es obligatoria', 400);
      }
      return;
    }

    if (typeof data.location !== 'string' || !mongoose.Types.ObjectId.isValid(data.location)) {
      throw new AppError('El ID de la ubicación no es válido', 400);
    }
    const location = await locationRepository.findById(data.location);
    if (!location) {
      throw new AppError('La ubicación proporcionada no existe', 400);
    }
  }

  async obtenerTodos(includeDeleted = false) {
    return circuitoRepository.findAll(includeDeleted);
  }

  async obtenerPorId(id) {
    const circuito = await circuitoRepository.findById(id);
    if (!circuito) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return circuito;
  }

  async obtenerPorSlug(slug) {
    let circuito = await circuitoRepository.findBySlug(slug);
    if (!circuito && mongoose.Types.ObjectId.isValid(slug)) {
      circuito = await circuitoRepository.findById(slug);
    }
    if (!circuito) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return circuito;
  }

  async crearCircuito(data) {
    const circuitoData = { ...data };
    delete circuitoData.deletedAt;
    delete circuitoData.slug;
    delete circuitoData.trackSvg;
    delete circuitoData.geometryStatus;
    delete circuitoData.geometrySource;
    if (circuitoData.description === undefined && typeof data.descripcion === 'string') {
      circuitoData.description = data.descripcion;
    }
    delete circuitoData.descripcion;
    circuitoData.categoria = await this.resolveGlobalCategory(data.categoria, true);
    await this.resolveCategoryReferences(circuitoData);
    await this.validateRelations(circuitoData, true);
    circuitoData.slug = await createUniqueSlug(
      data.nombre,
      (slug, includeDeleted) => circuitoRepository.findBySlug(slug, includeDeleted),
      null,
      'circuito'
    );

    circuitoData.trackSvg = circuitSvgFallback(data.nombre, 'pending', data);
    circuitoData.geometryStatus = 'pending';
    circuitoData.geometrySource = 'Generación automática pendiente.';
    const circuito = await circuitoRepository.create(circuitoData);
    return this.generateAndRegisterCircuitSvg(circuito);
  }

  async actualizarCircuito(id, data) {
    const circuitoData = { ...data };
    delete circuitoData.slug;
    delete circuitoData.deletedAt;
    delete circuitoData.trackSvg;
    delete circuitoData.geometryStatus;
    delete circuitoData.geometrySource;
    if (circuitoData.description === undefined && typeof data.descripcion === 'string') {
      circuitoData.description = data.descripcion;
    }
    delete circuitoData.descripcion;
    if (data.categoria !== undefined) {
      circuitoData.categoria = await this.resolveGlobalCategory(data.categoria, true);
    }
    await this.resolveCategoryReferences(circuitoData);
    await this.validateRelations(circuitoData);

    if (data.nombre) {
      circuitoData.slug = await createUniqueSlug(
        data.nombre,
        (slug, includeDeleted) => circuitoRepository.findBySlug(slug, includeDeleted),
        id,
        'circuito'
      );
    }

    const geometryChanged = [
      'nombre',
      'location',
      'longitud',
      'description',
      'descripcion',
      'coordinates',
      'corners',
      'sectors',
      'drsZones',
    ]
      .some((field) => data[field] !== undefined);
    if (geometryChanged) {
      circuitoData.trackSvg = circuitSvgFallback(data.nombre || 'Circuito', 'pending', data);
      circuitoData.geometryStatus = 'pending';
      circuitoData.geometrySource = 'Generación automática pendiente.';
    }

    const circuitoActualizado = await circuitoRepository.update(id, circuitoData);
    if (!circuitoActualizado) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return geometryChanged
      ? this.generateAndRegisterCircuitSvg(circuitoActualizado)
      : circuitoActualizado;
  }

  async eliminarCircuito(id) {
    const carrerasAsociadas = await carreraRepository.findByCircuito(id, true);
    if (carrerasAsociadas.length > 0) {
      throw new AppError('No se puede eliminar el circuito porque tiene carreras asociadas', 400);
    }

    const circuito = await circuitoRepository.softDelete(id);
    if (!circuito) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return circuito;
  }

  async softDeletePorSlug(slug) {
    const circuito = await this.obtenerPorSlug(slug);
    return this.eliminarCircuito(circuito._id.toString());
  }

  async actualizarIsActive(slug, isActive) {
    if (typeof isActive !== 'boolean') {
      throw new AppError('isActive debe ser un valor booleano', 400);
    }
    const circuito = await circuitoRepository.setIsActiveBySlug(slug, isActive);
    if (!circuito) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return circuito;
  }

  async cambiarStatus(slug, status) {
    if (typeof status !== 'string' || !status.trim()) {
      throw new AppError('status debe ser un texto no vacío', 400);
    }
    const circuito = await circuitoRepository.changeStatusBySlug(slug, status.trim());
    if (!circuito) {
      throw new AppError('Circuito no encontrado', 404);
    }
    return circuito;
  }

  async restaurarEliminacion(slug) {
    const deletedCircuit = await circuitoRepository.findBySlug(slug, true);
    if (!deletedCircuit || !deletedCircuit.deletedAt) {
      throw new AppError('Circuito eliminado no encontrado', 404);
    }
    if (!deletedCircuit.categoria || !deletedCircuit.location) {
      throw new AppError('No se puede restaurar el circuito porque faltan referencias obligatorias', 400);
    }
    await this.resolveGlobalCategory(
      (deletedCircuit.categoria._id || deletedCircuit.categoria).toString(),
      true
    );
    await this.validateRelations({
      location: (deletedCircuit.location._id || deletedCircuit.location).toString(),
    }, true);

    const circuito = await circuitoRepository.restoreBySlug(slug);
    if (!circuito) {
      throw new AppError('Circuito eliminado no encontrado', 404);
    }
    return circuito;
  }
}

module.exports = new CircuitoService();
