// src/screens/HorariosScreen.jsx
import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import SortIcon from '@mui/icons-material/Sort';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import SaveAltIcon from '@mui/icons-material/SaveAlt';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ExcelJS from 'exceljs';
import { useGoogleCalendar } from '../hooks/useGoogleCalendar';
import GoogleCalendarModal from '../components/GoogleCalendarModal';
import NavigationButtons from '../components/NavigationButtons';

import ShareIcon from '@mui/icons-material/Share';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';

import { API_URL, extraerMensajeError } from '../utils/api.js';

const DIAS_SEMANA = ['L', 'A', 'M', 'J', 'V', 'S', 'D'];
const NOMBRES_DIAS = {
  'L': 'Lunes',
  'A': 'Martes',
  'M': 'Miércoles',
  'J': 'Jueves',
  'V': 'Viernes',
  'S': 'Sábado',
  'D': 'Domingo'
};

const COLORES_MATERIAS = [
  '#3f51b5', '#e91e63', '#009688', '#ff9800', '#9c27b0',
  '#4caf50', '#f44336', '#00bcd4', '#ffc107', '#673ab7'
];

function HorariosScreen({ combinaciones = [], hideHeader = false, hideShareButton = false, onVolverAtras, onVolverInicio }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [ordenamiento, setOrdenamiento] = useState('original');
  const [modalCalendarOpen, setModalCalendarOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);

  // Hook de Google Calendar
  const { isSignedIn, isLoading, signIn, enviarHorarioCompleto, obtenerCalendarios, crearCalendario } = useGoogleCalendar();

  // Calcular horas totales de estancia para una combinación
  const calcularHorasEstancia = (combinacion) => {
    const diasHoras = {};

    combinacion.forEach(materia => {
      materia.bloques.forEach(bloque => {
        if (!diasHoras[bloque.dia]) {
          diasHoras[bloque.dia] = { inicio: bloque.inicio, fin: bloque.fin };
        } else {
          if (bloque.inicio < diasHoras[bloque.dia].inicio) {
            diasHoras[bloque.dia].inicio = bloque.inicio;
          }
          if (bloque.fin > diasHoras[bloque.dia].fin) {
            diasHoras[bloque.dia].fin = bloque.fin;
          }
        }
      });
    });

    let totalHoras = 0;
    Object.values(diasHoras).forEach(({ inicio, fin }) => {
      const [horaIni, minIni] = inicio.split(':').map(Number);
      const [horaFin, minFin] = fin.split(':').map(Number);
      const horas = (horaFin * 60 + minFin - horaIni * 60 - minIni) / 60;
      totalHoras += horas;
    });

    return totalHoras;
  };

  // Ordenar combinaciones según el criterio seleccionado
  const combinacionesOrdenadas = useMemo(() => {
    const copia = [...combinaciones];

    switch (ordenamiento) {
      case 'materias-asc':
        return copia.sort((a, b) => a.length - b.length);
      case 'materias-desc':
        return copia.sort((a, b) => b.length - a.length);
      case 'estancia-asc':
        return copia.sort((a, b) => calcularHorasEstancia(a) - calcularHorasEstancia(b));
      case 'estancia-desc':
        return copia.sort((a, b) => calcularHorasEstancia(b) - calcularHorasEstancia(a));
      default:
        return copia;
    }
  }, [combinaciones, ordenamiento]);

  if (!combinaciones || combinaciones.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          No se generaron horarios válidos.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Intenta ajustar las restricciones o seleccionar más materias.
        </Typography>
      </Box>
    );
  }

  const combinacionActual = combinacionesOrdenadas[indiceActual];

  const handleAnterior = () => {
    setIndiceActual((prev) => (prev > 0 ? prev - 1 : combinacionesOrdenadas.length - 1));
  };

  const handleSiguiente = () => {
    setIndiceActual((prev) => (prev < combinacionesOrdenadas.length - 1 ? prev + 1 : 0));
  };

  const handleOrdenamientoChange = (event) => {
    setOrdenamiento(event.target.value);
    setIndiceActual(0); // Resetear al primer horario cuando cambia el orden
  };

  // Función para incrementar el contador en el backend
  const incrementarContadorExportaciones = async () => {
    try {
      await fetch(`${API_URL}/stats/increment-export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error) {
      console.error('Error incrementando contador:', error);
    }
  };

  // Función para compartir horario
  const compartirHorario = async () => {
    setShareLoading(true);
    try {
      // Preparar datos del horario actual
      const scheduleData = {
        metadata: {
          version: '1.0',
          fechaCreacion: new Date().toISOString(),
          aplicacion: '¿Qué Horario Elijo?',
          combinacionNumero: indiceActual + 1,
          totalCombinaciones: combinacionesOrdenadas.length
        },
        horario: {
          totalMaterias: combinacionActual.length,
          materias: combinacionActual.map((materia, idx) => ({
            id: idx + 1,
            nrc: materia.nrc,
            nombre: materia.materia,
            profesor: materia.profesor,
            bloques: materia.bloques.map(bloque => ({
              dia: bloque.dia,
              nombreDia: NOMBRES_DIAS[bloque.dia],
              inicio: bloque.inicio,
              fin: bloque.fin,
              salon: bloque.salon || ''
            }))
          }))
        }
      };
      // Enviar al backend
      const response = await fetch(`${API_URL}/share-schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule_data: scheduleData })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.status === 'success') {
        // Construir URL basándose en la ubicación actual
        const baseUrl = window.location.origin + window.location.pathname;
        const shareUrl = `${baseUrl}#/shared/${data.share_id}`;
        setShareLink(shareUrl);
        setShareModalOpen(true);
        setShareLinkCopied(false);

        // Incrementar contador (compartir cuenta como exportación)
        incrementarContadorExportaciones();
      } else {
        alert('Error al compartir el horario: ' + extraerMensajeError(data, 'No se pudo generar el enlace.'));
      }
    } catch (error) {
      console.error('Error compartiendo horario:', error);
      alert('Error al compartir el horario');
    } finally {
      setShareLoading(false);
    }
  };
  // Función para copiar link al portapapeles
  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setShareLinkCopied(true);
      setTimeout(() => setShareLinkCopied(false), 3000);
    } catch (error) {
      console.error('Error copiando link:', error);
      alert('Error al copiar el link');
    }
  };

  // Función para exportar horario en JSON
  const exportarJSON = () => {
    const horarioExportable = {
      metadata: {
        version: '1.0',
        fechaExportacion: new Date().toISOString(),
        aplicacion: '¿Qué Horario Elijo?',
        combinacionNumero: indiceActual + 1,
        totalCombinaciones: combinacionesOrdenadas.length
      },
      horario: {
        totalMaterias: combinacionActual.length,
        materias: combinacionActual.map((materia, idx) => ({
          id: idx + 1,
          nrc: materia.nrc,
          nombre: materia.materia,
          profesor: materia.profesor,
          color: COLORES_MATERIAS[idx % COLORES_MATERIAS.length],
          bloques: materia.bloques.map(bloque => ({
            dia: bloque.dia,
            diaNombre: NOMBRES_DIAS[bloque.dia],
            horaInicio: bloque.inicio,
            horaFin: bloque.fin,
            salon: bloque.salon || ''
          }))
        }))
      },
      estadisticas: {
        horasPorDia: {},
        totalHorasSemanales: 0
      }
    };

    // Calcular estadísticas
    DIAS_SEMANA.forEach(dia => {
      const bloquesDia = combinacionActual
        .flatMap(m => m.bloques)
        .filter(b => b.dia === dia);

      if (bloquesDia.length > 0) {
        const inicios = bloquesDia.map(b => {
          const [h, m] = b.inicio.split(':').map(Number);
          return h * 60 + m;
        });
        const fines = bloquesDia.map(b => {
          const [h, m] = b.fin.split(':').map(Number);
          return h * 60 + m;
        });

        const minInicio = Math.min(...inicios);
        const maxFin = Math.max(...fines);
        const horas = (maxFin - minInicio) / 60;

        horarioExportable.estadisticas.horasPorDia[NOMBRES_DIAS[dia]] = {
          horas: horas.toFixed(2),
          clases: bloquesDia.length
        };
        horarioExportable.estadisticas.totalHorasSemanales += horas;
      }
    });

    horarioExportable.estadisticas.totalHorasSemanales =
      horarioExportable.estadisticas.totalHorasSemanales.toFixed(2);

    // Crear y descargar archivo JSON
    const jsonString = JSON.stringify(horarioExportable, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fecha = new Date().toISOString().split('T')[0];
    link.download = `horario_${fecha}_combinacion_${indiceActual + 1}.json`;
    link.click();
    window.URL.revokeObjectURL(url);

    // Incrementar contador
    incrementarContadorExportaciones();
  };

  // Función para descargar horario en Excel
  const descargarExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Horario');

    // Configurar propiedades del documento
    workbook.creator = '¿Qué Horario Elijo?';
    workbook.created = new Date();

    let filaActual = 1;

    // Título principal
    worksheet.mergeCells(`A${filaActual}:H${filaActual}`);
    const tituloCell = worksheet.getCell(`A${filaActual}`);
    tituloCell.value = 'HORARIO UNIVERSITARIO - ¿Qué Horario Elijo?';
    tituloCell.font = { size: 16, bold: true, color: { argb: 'FF1e3c72' } };
    tituloCell.alignment = { horizontal: 'center', vertical: 'middle' };
    worksheet.getRow(filaActual).height = 25;
    filaActual++;

    // Información de combinación
    worksheet.mergeCells(`A${filaActual}:H${filaActual}`);
    const infoCell = worksheet.getCell(`A${filaActual}`);
    infoCell.value = `Combinación ${indiceActual + 1} de ${combinacionesOrdenadas.length} | Total de materias: ${combinacionActual.length}`;
    infoCell.font = { size: 12, italic: true };
    infoCell.alignment = { horizontal: 'center' };
    filaActual += 2;

    // Sección de materias
    const materiasHeaderCell = worksheet.getCell(`A${filaActual}`);
    materiasHeaderCell.value = 'MATERIAS INSCRITAS';
    materiasHeaderCell.font = { size: 14, bold: true, color: { argb: 'FF1e3c72' } };
    filaActual++;

    // Encabezados de materias
    const encabezadosMaterias = ['NRC', 'Materia', 'Profesor'];
    encabezadosMaterias.forEach((titulo, idx) => {
      const cell = worksheet.getCell(filaActual, idx + 1);
      cell.value = titulo;
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE8EAF6' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
    filaActual++;

    // Lista de materias
    combinacionActual.forEach((materia, idx) => {
      const color = COLORES_MATERIAS[idx % COLORES_MATERIAS.length].replace('#', 'FF');

      worksheet.getCell(filaActual, 1).value = materia.nrc;
      worksheet.getCell(filaActual, 2).value = materia.materia;
      worksheet.getCell(filaActual, 3).value = materia.profesor;

      for (let col = 1; col <= 3; col++) {
        const cell = worksheet.getCell(filaActual, col);
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: color }
        };
        cell.font = { color: { argb: 'FFFFFFFF' } };
      }
      filaActual++;
    });
    filaActual += 2;

    // Sección de horario semanal
    const horarioHeaderCell = worksheet.getCell(`A${filaActual}`);
    horarioHeaderCell.value = 'HORARIO SEMANAL';
    horarioHeaderCell.font = { size: 14, bold: true, color: { argb: 'FF1e3c72' } };
    filaActual++;

    // Encabezados de días
    const encabezadoDias = ['Hora', ...DIAS_SEMANA.map(dia => NOMBRES_DIAS[dia])];
    encabezadoDias.forEach((titulo, idx) => {
      const cell = worksheet.getCell(filaActual, idx + 1);
      cell.value = titulo;
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1e3c72' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
    worksheet.getRow(filaActual).height = 20;
    filaActual++;

    // Generar todas las horas desde la primera hasta la última clase
    let horaMinima = 24;
    let horaMaxima = 0;

    combinacionActual.forEach(materia => {
      materia.bloques.forEach(bloque => {
        const [horaInicio] = bloque.inicio.split(':');
        const [horaFin] = bloque.fin.split(':');
        const minutoFin = parseInt(bloque.fin.split(':')[1]);

        const inicio = parseInt(horaInicio);
        const fin = parseInt(horaFin) + (minutoFin > 0 ? 1 : 0);

        if (inicio < horaMinima) horaMinima = inicio;
        if (fin > horaMaxima) horaMaxima = fin;
      });
    });

    // Crear array con todas las horas consecutivas
    const horasOrdenadas = [];
    for (let h = horaMinima; h < horaMaxima; h++) {
      horasOrdenadas.push(String(h).padStart(2, '0') + ':00');
    }

    // Construir calendario
    const calendario = construirCalendario();

    // Mapear qué celdas están ocupadas por materias que ya se procesaron
    const celdasOcupadas = {};
    DIAS_SEMANA.forEach(dia => {
      celdasOcupadas[dia] = new Set();
    });

    // Crear filas por hora (incluyendo huecos vacíos)
    horasOrdenadas.forEach((horaStr, horaIdx) => {
      const horaCell = worksheet.getCell(filaActual, 1);
      horaCell.value = horaStr;
      horaCell.font = { bold: true };
      horaCell.alignment = { horizontal: 'center', vertical: 'middle' };
      horaCell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      horaCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF5F5F5' }
      };

      DIAS_SEMANA.forEach((dia, diaIdx) => {
        const cell = worksheet.getCell(filaActual, diaIdx + 2);

        // Si esta celda ya está ocupada por una materia anterior, no hacer nada
        if (celdasOcupadas[dia].has(horaIdx)) {
          return;
        }

        // Buscar bloques que comiencen exactamente en esta hora
        const bloquesEnHora = calendario[dia].filter(b => {
          const [horaBloque] = b.inicio.split(':');
          return String(parseInt(horaBloque)).padStart(2, '0') + ':00' === horaStr;
        });

        if (bloquesEnHora.length > 0) {
          const bloque = bloquesEnHora[0];

          // Calcular cuántas horas dura esta materia
          const [horaInicio, minInicio] = bloque.inicio.split(':').map(Number);
          const [horaFin, minFin] = bloque.fin.split(':').map(Number);
          const duracionHoras = Math.ceil((horaFin * 60 + minFin - horaInicio * 60 - minInicio) / 60);

          // Contenido de la celda
          const texto = bloque.salon
            ? `${bloque.materia}\n${bloque.inicio}-${bloque.fin}\n${bloque.salon}`
            : `${bloque.materia}\n${bloque.inicio}-${bloque.fin}`;
          cell.value = texto;

          // Usar el color del bloque
          const color = bloque.color.replace('#', 'FF');
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: color }
          };
          cell.font = { color: { argb: 'FFFFFFFF' }, size: 10, bold: true };

          // Si dura más de 1 hora, combinar celdas verticalmente
          if (duracionHoras > 1) {
            const filaInicio = filaActual;
            const filaFin = filaActual + duracionHoras - 1;
            const columna = diaIdx + 2;

            // Marcar las horas siguientes como ocupadas
            for (let i = 1; i < duracionHoras; i++) {
              celdasOcupadas[dia].add(horaIdx + i);
            }

            // Combinar celdas
            worksheet.mergeCells(filaInicio, columna, filaFin, columna);

            // Aplicar estilo a toda la celda combinada
            const mergedCell = worksheet.getCell(filaInicio, columna);
            mergedCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: color }
            };
            mergedCell.font = { color: { argb: 'FFFFFFFF' }, size: 10, bold: true };
            mergedCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            mergedCell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          } else {
            cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          }
        } else {
          // Celda vacía con borde
          cell.value = '';
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFFFFF' }
          };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        }
      });

      worksheet.getRow(filaActual).height = 60;
      filaActual++;
    });

    // Ajustar anchos de columna
    worksheet.getColumn(1).width = 10;  // Hora
    for (let i = 2; i <= 8; i++) {
      worksheet.getColumn(i).width = 25; // Días
    }

    // Generar y descargar archivo
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fecha = new Date().toISOString().split('T')[0];
    link.download = `horario_${fecha}_combinacion_${indiceActual + 1}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);

    // Incrementar contador
    incrementarContadorExportaciones();
  };

  // Construir estructura del calendario
  const construirCalendario = () => {
    const calendario = {};

    // Inicializar días
    DIAS_SEMANA.forEach(dia => {
      calendario[dia] = [];
    });

    // Agregar bloques por materia
    combinacionActual.forEach((materia, idx) => {
      const color = COLORES_MATERIAS[idx % COLORES_MATERIAS.length];

      materia.bloques.forEach(bloque => {
        calendario[bloque.dia].push({
          ...bloque,
          materia: materia.materia,
          nrc: materia.nrc,
          profesor: materia.profesor,
          color: color
        });
      });
    });

    // Ordenar bloques por hora de inicio
    Object.keys(calendario).forEach(dia => {
      calendario[dia].sort((a, b) => {
        return a.inicio.localeCompare(b.inicio);
      });
    });

    return calendario;
  };

  // Generar todas las horas del día basadas en las clases
  const generarHorasDelDia = () => {
    let horaMinima = 24;
    let horaMaxima = 0;

    combinacionActual.forEach(materia => {
      materia.bloques.forEach(bloque => {
        const [horaInicio] = bloque.inicio.split(':');
        const [horaFin] = bloque.fin.split(':');
        const minutoFin = parseInt(bloque.fin.split(':')[1]);

        const inicio = parseInt(horaInicio);
        const fin = parseInt(horaFin) + (minutoFin > 0 ? 1 : 0);

        if (inicio < horaMinima) horaMinima = inicio;
        if (fin > horaMaxima) horaMaxima = fin;
      });
    });

    // Generar todas las horas desde la mínima hasta la máxima
    const horas = [];
    for (let h = horaMinima; h < horaMaxima; h++) {
      horas.push(h);
    }

    return horas;
  };

  const calendario = construirCalendario();
  const horasDelDia = generarHorasDelDia();

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        width: '100%'
      }}
    >
      {/* Header */}
      {!hideHeader && (
        <>
          <Box sx={{ textAlign: 'center', width: '100%' }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
              Horarios Generados
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {combinaciones.length} combinación{combinaciones.length !== 1 ? 'es' : ''} disponible{combinaciones.length !== 1 ? 's' : ''}
            </Typography>
          </Box>

          {/* Selector de ordenamiento */}
          <Box sx={{ width: '100%', maxWidth: 900 }}>
            <FormControl fullWidth>
              <InputLabel id="ordenamiento-label">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SortIcon fontSize="small" />
                  Ordenar por
                </Box>
              </InputLabel>
              <Select
                labelId="ordenamiento-label"
                value={ordenamiento}
                onChange={handleOrdenamientoChange}
                label="Ordenando por:"
                sx={{ bgcolor: 'white' }}
              >
                <MenuItem value="original">Orden original</MenuItem>
                <MenuItem value="materias-asc">Cantidad de materias (menor a mayor)</MenuItem>
                <MenuItem value="materias-desc">Cantidad de materias (mayor a menor)</MenuItem>
                <MenuItem value="estancia-asc">Horas de estancia (menor a mayor)</MenuItem>
                <MenuItem value="estancia-desc">Horas de estancia (mayor a menor)</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Navegación del carrusel */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              onClick={handleAnterior}
              sx={{ bgcolor: 'rgba(30,60,114,0.1)' }}
            >
              <ArrowBackIcon />
            </IconButton>

            <Typography variant="h6" sx={{ minWidth: 120, textAlign: 'center' }}>
              {indiceActual + 1} / {combinacionesOrdenadas.length}
            </Typography>

            <IconButton
              onClick={handleSiguiente}
              sx={{ bgcolor: 'rgba(30,60,114,0.1)' }}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Box>
        </>
      )}

      {/* Materias en esta combinación */}
      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
          Materias ({combinacionActual.length}):
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {combinacionActual.map((materia, idx) => (
            <Chip
              key={materia.nrc}
              label={`${materia.nrc} - ${materia.materia} - ${materia.profesor}`}
              sx={{
                bgcolor: COLORES_MATERIAS[idx % COLORES_MATERIAS.length],
                color: 'white',
                fontWeight: 'bold',
                height: 'auto',
                '& .MuiChip-label': {
                  whiteSpace: 'normal',
                  display: 'block',
                  py: 1
                },
                maxWidth: { xs: '100%', sm: 'none' }
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Calendario semanal */}
      <Paper
        elevation={3}
        sx={{
          width: '100%',
          maxWidth: 1200,
          p: 2,
          bgcolor: 'rgba(255,255,255,0.9)',
          overflowX: 'auto'
        }}
      >
        <Box sx={{ display: 'flex', border: '1px solid #ddd' }}>
          {/* Columna de horas */}
          <Box sx={{ minWidth: 80, borderRight: '1px solid #ddd' }}>
            {/* Encabezado vacío */}
            <Box
              sx={{
                bgcolor: '#1e3c72',
                color: 'white',
                p: 1,
                textAlign: 'center',
                fontWeight: 'bold',
                fontSize: { xs: '0.875rem', sm: '1rem' },
                height: 50,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderBottom: '1px solid #ddd'
              }}
            >
              Hora
            </Box>

            {/* Filas de horas */}
            {horasDelDia.map(hora => (
              <Box
                key={hora}
                sx={{
                  p: 1,
                  height: 110,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: '1px solid #ddd',
                  bgcolor: '#f5f5f5',
                  fontWeight: 'bold',
                  fontSize: '0.9rem'
                }}
              >
                {String(hora).padStart(2, '0')}:00
              </Box>
            ))}
          </Box>

          {/* Columnas de días */}
          {DIAS_SEMANA.map(dia => (
            <Box
              key={dia}
              sx={{
                flex: 1,
                minWidth: 120,
                borderRight: dia !== 'D' ? '1px solid #ddd' : 'none'
              }}
            >
              {/* Encabezado del día */}
              <Box
                sx={{
                  bgcolor: '#1e3c72',
                  color: 'white',
                  p: 1,
                  textAlign: 'center',
                  fontWeight: 'bold',
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  height: 50,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: '1px solid #ddd'
                }}
              >
                {NOMBRES_DIAS[dia]}
              </Box>

              {/* Celdas del día */}
              {horasDelDia.map(hora => {
                // Buscar si hay alguna materia que comience en esta hora
                const bloqueEnHora = calendario[dia].find(b => {
                  const [horaInicio] = b.inicio.split(':');
                  return parseInt(horaInicio) === hora;
                });

                // Verificar si esta celda está ocupada por una materia que empezó antes
                const bloqueQueOcupa = calendario[dia].find(b => {
                  const [horaInicio] = b.inicio.split(':');
                  const [horaFin] = b.fin.split(':');
                  const minutoFin = parseInt(b.fin.split(':')[1]);

                  const inicioBloqueInt = parseInt(horaInicio);
                  const finBloqueInt = parseInt(horaFin) + (minutoFin > 0 ? 1 : 0);

                  return hora > inicioBloqueInt && hora < finBloqueInt;
                });

                if (bloqueQueOcupa) {
                  // Esta celda está ocupada por una materia anterior, no renderizar nada
                  return null;
                }

                if (bloqueEnHora) {
                  // Calcular cuántas horas dura esta materia
                  const [horaInicio, minInicio] = bloqueEnHora.inicio.split(':').map(Number);
                  const [horaFin, minFin] = bloqueEnHora.fin.split(':').map(Number);
                  const duracionHoras = Math.ceil((horaFin * 60 + minFin - horaInicio * 60 - minInicio) / 60);

                  return (
                    <Paper
                      key={hora}
                      elevation={2}
                      sx={{
                        p: 1,
                        height: duracionHoras * 110,
                        bgcolor: bloqueEnHora.color,
                        color: 'white',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                        borderBottom: '1px solid #ddd',
                        borderRadius: 0
                      }}
                    >
                      <Typography sx={{ fontWeight: 'bold', fontSize: '0.9rem', mb: 0.5 }}>
                        {bloqueEnHora.materia}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem' }}>
                        {bloqueEnHora.inicio} - {bloqueEnHora.fin}
                      </Typography>
                      {bloqueEnHora.salon && (
                        <Typography sx={{ fontSize: '0.75rem', mt: 0.5 }}>
                          {bloqueEnHora.salon}
                        </Typography>
                      )}
                    </Paper>
                  );
                }

                // Celda vacía
                return (
                  <Box
                    key={hora}
                    sx={{
                      height: 110,
                      bgcolor: 'white',
                      borderBottom: '1px solid #ddd'
                    }}
                  />
                );
              })}
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Botones de acción */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          justifyContent: 'center',
          width: '100%',
          maxWidth: 900
        }}
      >
        <Button
          variant="contained"
          startIcon={<PictureAsPdfIcon />}
          onClick={descargarExcel}
          sx={{
            borderRadius: 50,
            bgcolor: '#1e3c72',
            '&:hover': { bgcolor: '#2a5298' },
            flex: { xs: '1 1 100%', sm: '0 1 auto' }
          }}
        >
          Descargar Excel
        </Button>

        <Button
          variant="outlined"
          startIcon={<SaveAltIcon />}
          onClick={exportarJSON}
          sx={{
            borderRadius: 50,
            borderColor: '#1e3c72',
            color: '#1e3c72',
            '&:hover': { borderColor: '#2a5298', bgcolor: 'rgba(30,60,114,0.05)' },
            flex: { xs: '1 1 100%', sm: '0 1 auto' }
          }}
        >
          Exportar Horario
        </Button>

        <Button
          variant="outlined"
          startIcon={<CalendarTodayIcon />}
          onClick={() => setModalCalendarOpen(true)}
          disabled={isLoading}
          sx={{
            borderRadius: 50,
            borderColor: '#4285f4',
            color: '#4285f4',
            '&:hover': { borderColor: '#1a73e8', bgcolor: 'rgba(66,133,244,0.05)' },
            flex: { xs: '1 1 100%', sm: '0 1 auto' }
          }}
        >
          Enviar a Google Calendar
        </Button>

        {!hideShareButton && (
          <Button
            variant="outlined"
            startIcon={<ShareIcon />}
            onClick={compartirHorario}
            disabled={shareLoading}
            sx={{
              borderRadius: 50,
              borderColor: '#4caf50',
              color: '#4caf50',
              textTransform: 'none',
              '&:hover': {
                borderColor: '#45a049',
                bgcolor: 'rgba(76,175,80,0.05)'
              },
              flex: { xs: '1 1 100%', sm: '0 1 auto' }
            }}
          >
            {shareLoading ? 'COMPARTIENDO...' : 'COMPARTIR'}
          </Button>
        )}
      </Box>
      <NavigationButtons onVolverAtras={onVolverAtras} onVolverInicio={onVolverInicio} />

      {/* Modal de Google Calendar */}
      <GoogleCalendarModal
        open={modalCalendarOpen}
        onClose={() => setModalCalendarOpen(false)}
        materias={combinacionActual}
        isSignedIn={isSignedIn}
        onSignIn={signIn}
        onEnviar={async (fechaInicio, fechaFin, calendarId) => {
          await enviarHorarioCompleto(combinacionActual, fechaInicio, fechaFin, calendarId);
          // Incrementar contador después de enviar exitosamente
          incrementarContadorExportaciones();
        }}
        onObtenerCalendarios={obtenerCalendarios}
        onCrearCalendario={crearCalendario}
      />

      {/* Modal para compartir link */}
      <Dialog
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ShareIcon color="primary" />
            <Typography variant="h6">Compartir Horario</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Comparte este link con quien quieras. El link expirará en 6 meses.
          </Typography>
          <TextField
            fullWidth
            value={shareLink}
            variant="outlined"
            InputProps={{
              readOnly: true,
              endAdornment: (
                <IconButton onClick={copiarLink} edge="end">
                  {shareLinkCopied ? <CheckIcon color="success" /> : <ContentCopyIcon />}
                </IconButton>
              )
            }}
            helperText={shareLinkCopied ? '¡Link copiado!' : 'Haz clic en el ícono para copiar'}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareModalOpen(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default HorariosScreen;
