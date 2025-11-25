/**
 * Generador de Horarios - Equivalente a generar_horarios.py
 * Genera combinaciones de horarios sin conflictos
 */

/**
 * Verifica si hay conflicto entre dos conjuntos de bloques
 */
function hayConflicto(bloques1, bloques2) {
  for (const b1 of bloques1) {
    for (const b2 of bloques2) {
      if (b1.dia === b2.dia) {
        const inicio1 = parseTime(b1.inicio);
        const fin1 = parseTime(b1.fin);
        const inicio2 = parseTime(b2.inicio);
        const fin2 = parseTime(b2.fin);
        
        // Hay conflicto si se solapan
        if (!(fin1 <= inicio2 || fin2 <= inicio1)) {
          return true;
        }
      }
    }
  }
  
  return false;
}

/**
 * Convierte hora string "HH:MM" a minutos desde medianoche
 */
function parseTime(timeStr) {
  const [horas, minutos] = timeStr.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * Verifica si los bloques cumplen las restricciones de días y horas
 */
function cumpleRestriccionesDia(bloques, restricciones) {
  if (!restricciones) {
    return true;
  }
  
  for (const bloque of bloques) {
    const dia = bloque.dia;
    
    // Verificar si el día está habilitado
    if (!restricciones[dia] || !restricciones[dia].habilitado) {
      return false;
    }
    
    // Verificar si la hora está dentro del rango permitido
    const inicioBloque = parseTime(bloque.inicio);
    const finBloque = parseTime(bloque.fin);
    const horaMin = parseTime(restricciones[dia].horaInicio);
    const horaMax = parseTime(restricciones[dia].horaFin);
    
    if (inicioBloque < horaMin || finBloque > horaMax) {
      return false;
    }
  }
  
  return true;
}

/**
 * Calcula las horas de estancia en un día específico
 */
function calcularHorasEstanciaDia(bloques, dia) {
  const bloquesDia = bloques.filter(b => b.dia === dia);
  if (bloquesDia.length === 0) {
    return 0;
  }
  
  const inicios = bloquesDia.map(b => parseTime(b.inicio));
  const fines = bloquesDia.map(b => parseTime(b.fin));
  
  const primeraClase = Math.min(...inicios);
  const ultimaClase = Math.max(...fines);
  
  return (ultimaClase - primeraClase) / 60; // Convertir a horas
}

/**
 * Genera todas las combinaciones posibles de horarios sin conflictos
 * @param {Array} materias - Array de materias seleccionadas
 * @param {Object} restricciones - Restricciones de días y horas
 * @returns {Array} Array de combinaciones válidas
 */
export function generarCombinaciones(materias, restricciones = null) {
  if (!materias || materias.length === 0) {
    return [];
  }
  
  // Agrupar materias por nombre (pueden tener múltiples NRCs/profesores)
  const materiasAgrupadas = agruparPorMateria(materias);
  const nombresMateria = Object.keys(materiasAgrupadas);
  
  const combinaciones = [];
  
  // Generar combinaciones de todas las materias
  generarCombinacionesRecursivo(
    materiasAgrupadas,
    nombresMateria,
    0,
    [],
    combinaciones,
    restricciones
  );
  
  return combinaciones;
}

/**
 * Agrupa materias por nombre
 */
function agruparPorMateria(materias) {
  const agrupadas = {};
  
  for (const materia of materias) {
    const nombre = materia.materia;
    if (!agrupadas[nombre]) {
      agrupadas[nombre] = [];
    }
    agrupadas[nombre].push(materia);
  }
  
  return agrupadas;
}

/**
 * Genera combinaciones recursivamente
 */
function generarCombinacionesRecursivo(
  materiasAgrupadas,
  nombresMateria,
  indice,
  combinacionActual,
  resultados,
  restricciones
) {
  // Caso base: hemos procesado todas las materias
  if (indice === nombresMateria.length) {
    if (combinacionActual.length > 0) {
      resultados.push([...combinacionActual]);
    }
    return;
  }
  
  const nombreMateria = nombresMateria[indice];
  const opcionesMateria = materiasAgrupadas[nombreMateria];
  
  // Probar cada opción de esta materia
  for (const opcion of opcionesMateria) {
    // Verificar restricciones de día
    if (restricciones && !cumpleRestriccionesDia(opcion.bloques, restricciones)) {
      continue;
    }
    
    // Verificar conflictos con materias ya seleccionadas
    let tieneConflicto = false;
    for (const materiaSeleccionada of combinacionActual) {
      if (hayConflicto(opcion.bloques, materiaSeleccionada.bloques)) {
        tieneConflicto = true;
        break;
      }
    }
    
    if (!tieneConflicto) {
      combinacionActual.push(opcion);
      generarCombinacionesRecursivo(
        materiasAgrupadas,
        nombresMateria,
        indice + 1,
        combinacionActual,
        resultados,
        restricciones
      );
      combinacionActual.pop();
    }
  }
  
  // También probar sin incluir esta materia (para combinaciones parciales)
  generarCombinacionesRecursivo(
    materiasAgrupadas,
    nombresMateria,
    indice + 1,
    combinacionActual,
    resultados,
    restricciones
  );
}

/**
 * Calcula estadísticas de una combinación de horarios
 */
export function calcularEstadisticas(combinacion) {
  const dias = ['L', 'A', 'M', 'J', 'V', 'S', 'D'];
  const todosLosBloques = combinacion.flatMap(materia => materia.bloques);
  
  const horasPorDia = {};
  let totalHoras = 0;
  
  for (const dia of dias) {
    const horas = calcularHorasEstanciaDia(todosLosBloques, dia);
    if (horas > 0) {
      horasPorDia[dia] = horas;
      totalHoras += horas;
    }
  }
  
  return {
    horasPorDia,
    totalHoras,
    numeroMaterias: combinacion.length
  };
}
