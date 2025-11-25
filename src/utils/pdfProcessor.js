/**
 * Procesador de PDF - Equivalente a extraer_pdf.py
 * Extrae información de materias desde PDFs de horarios
 */

/**
 * Limpia los encabezados del texto extraído del PDF
 */
function limpiarEncabezados(texto) {
  const match = texto.match(/\d{5}/);
  if (match) {
    return texto.substring(match.index);
  }
  return texto;
}

/**
 * Separa el texto en líneas, cada una iniciando con un NRC (5 dígitos)
 */
function separarLineasPorNRC(textoSinEncabeza) {
  const lineas = [];
  const patron = /(?=\d{5}\b)/;
  const partes = textoSinEncabeza.split(patron);
  
  for (const linea of partes) {
    const lineaLimpia = linea.trim().replace(/\s+/g, ' ');
    if (lineaLimpia) {
      lineas.push(lineaLimpia);
    }
  }
  
  return lineas;
}

/**
 * Parsea una línea de horario extrayendo los datos estructurados
 */
function parsearLineaHorario(lineaTexto) {
  // Intentar con múltiples patrones para ser más flexible
  
  // Patrón principal: NRC Clave Materia Seccion Dias Hora Profesor Salon Aclaraciones
  const patrones = [
    // Patrón más flexible
    /(\d{5})\s+([A-Z\d]+\s+[A-Z\d]+)\s+(.+?)\s+([A-Z\d]{2,3})\s+([LAMJVSD]+)\s+(\d{4}\s*-\s*\d{4})\s+(.+?)\s+([A-Z\d\/]+)\s*(.*)$/i,
    // Patrón original
    /(\d{5})\s+([A-Z\d]+\s+[A-Z\d]+)\s+(.+?)\s+([A-Z\d]{3})\s+([LAMJVSD]+)\s+(\d{4}-\d{4})\s+([A-ZÑÁÉÍÓÚ\s\-.]+?)\s+(\S+)\s*(.*)$/i,
  ];
  
  let coincidencia = null;
  for (const patron of patrones) {
    coincidencia = lineaTexto.match(patron);
    if (coincidencia && coincidencia.length >= 10) {
      break;
    }
  }
  
  if (!coincidencia || coincidencia.length < 10) {
    console.log('Regex no coincidió. Línea:', lineaTexto.substring(0, 150));
    console.log('Grupos encontrados:', coincidencia ? coincidencia.length : 0);
    return null;
  }
  
  const horario = coincidencia[6].replace(/\s+/g, ''); // Remover espacios en el horario
  const [horaInicio, horaFin] = horario.split('-');
  
  const resultado = {
    nrc: coincidencia[1].trim(),
    clave: coincidencia[2].trim(),
    materia: coincidencia[3].trim(),
    seccion: coincidencia[4].trim(),
    profesor: coincidencia[7].trim(),
    hora_inicio: horaInicio.trim(),
    hora_fin: horaFin.trim(),
    dia: coincidencia[5].trim(),
    salon: coincidencia[8].trim(),
    aclaraciones: coincidencia[9].trim()
  };
  
  console.log('✓ Parseado exitoso:', resultado.nrc, resultado.materia);
  return resultado;
}

/**
 * Procesa un archivo PDF y extrae los cursos
 * @param {File} pdfFile - Archivo PDF a procesar
 * @returns {Promise<Array>} Array de objetos con información de cursos
 */
export async function procesarPDF(pdfFile) {
  try {
    // Leer el archivo como ArrayBuffer
    const arrayBuffer = await pdfFile.arrayBuffer();
    
    // Importar PDF.js para procesar en el navegador
    const pdfjsLib = await import('pdfjs-dist/build/pdf.mjs');
    
    // Usar el worker de la versión instalada localmente
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.mjs',
      import.meta.url
    ).href;
    
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const cursosEncontrados = [];
    
    // Extraer texto de todas las páginas
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Concatenar todos los items de texto
      const textoPagina = textContent.items.map(item => item.str).join(' ');
      console.log('Texto extraído de página', pageNum, ':', textoPagina.substring(0, 500));
      
      const textoSinEncabeza = limpiarEncabezados(textoPagina);
      console.log('Texto sin encabezado:', textoSinEncabeza.substring(0, 500));
      
      const lineasUtiles = separarLineasPorNRC(textoSinEncabeza);
      console.log('Líneas separadas:', lineasUtiles.length);
      
      for (const linea of lineasUtiles) {
        if (/^\d{5}/.test(linea)) {
          console.log('Procesando línea:', linea.substring(0, 200));
          const datosCurso = parsearLineaHorario(linea);
          if (datosCurso) {
            console.log('Curso encontrado:', datosCurso);
            cursosEncontrados.push(datosCurso);
          } else {
            console.log('No se pudo parsear la línea');
          }
        }
      }
    }
    
    console.log('Total de cursos encontrados:', cursosEncontrados.length);
    
    if (cursosEncontrados.length === 0) {
      throw new Error('No se encontraron materias en el PDF');
    }
    
    // Agrupar por NRC y crear estructura similar a Python
    return agruparYFormatear(cursosEncontrados);
    
  } catch (error) {
    console.error('Error al procesar PDF:', error);
    throw error;
  }
}

/**
 * Agrupa los cursos por NRC y formatea la salida
 */
function agruparYFormatear(cursos) {
  const agrupados = {};
  
  for (const curso of cursos) {
    const nrc = curso.nrc;
    
    if (!agrupados[nrc]) {
      agrupados[nrc] = {
        nrc: curso.nrc,
        materia: curso.materia,
        profesor: curso.profesor,
        bloques: []
      };
    }
    
    // Separar días individuales
    // L=Lunes, A=mArtes, M=Miércoles, J=Jueves, V=Viernes, S=Sábado, D=Domingo
    const dias = curso.dia.match(/[LAMJVSD]/g) || [];
    
    for (const dia of dias) {
      agrupados[nrc].bloques.push({
        dia: dia, // A=martes, M=miércoles, ya normalizados
        inicio: formatearHora(curso.hora_inicio),
        fin: formatearHora(curso.hora_fin),
        salon: curso.salon
      });
    }
  }
  
  return Object.values(agrupados);
}

/**
 * Formatea hora de 4 dígitos a formato HH:MM
 */
function formatearHora(hora) {
  if (hora.length === 4) {
    return `${hora.substring(0, 2)}:${hora.substring(2)}`;
  }
  return hora;
}
