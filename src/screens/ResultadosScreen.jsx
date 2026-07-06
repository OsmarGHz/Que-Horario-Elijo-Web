// src/screens/ResultadosScreen.jsx
import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableSortLabel from '@mui/material/TableSortLabel';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import TableRowsIcon from '@mui/icons-material/TableRows';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import NavigationButtons from '../components/NavigationButtons';

// ─── Paleta de colores ────────────────────────────────────────────
const BRAND        = '#1e3c72';
const BRAND_LIGHT  = 'rgba(30,60,114,0.08)';
const BRAND_BORDER = 'rgba(30,60,114,0.18)';
const BRAND_SEL_BG = 'rgba(30,60,114,0.06)';
const TEXT_DARK    = '#1e293b';
const TEXT_MED     = '#475569';

function ResultadosScreen({ datos = [], seleccionados = new Set(), onSeleccionChange, onSiguienteClick, onVolverAtras, onVolverInicio }) {

  // ── Estado de vista ──────────────────────────────────────────────
  const [vistaMode, setVistaMode] = useState('tabla'); // 'tabla' | 'tarjetas'

  // ── Estado tabla ─────────────────────────────────────────────────
  const [orderBy, setOrderBy] = useState('materia');
  const [order,   setOrder]   = useState('asc');

  // ── Estado local (NO se sube — no necesita persistir) ────────────
  const [busqueda,       setBusqueda]       = useState('');
  const [materiasExpand, setMateriasExpand] = useState(new Set());

  // ── Handlers tabla ───────────────────────────────────────────────
  const handleSort = (campo) => {
    const isAsc = orderBy === campo && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(campo);
  };

  const handleSelectAll = (e) => {
    onSeleccionChange(e.target.checked ? new Set(datos.map(r => r.nrc)) : new Set());
  };

  // ── Handler compartido (tabla + tarjetas) ────────────────────────
  const handleSelectRow = (nrc) => {
    const next = new Set(seleccionados);
    next.has(nrc) ? next.delete(nrc) : next.add(nrc);
    onSeleccionChange(next);
  };

  // Seleccionar / deseleccionar todos los NRCs de una materia
  const handleToggleMateria = (opciones) => {
    const nrcs = opciones.map(o => o.nrc);
    const todasOn = nrcs.every(nrc => seleccionados.has(nrc));
    const next = new Set(seleccionados);
    if (todasOn) { nrcs.forEach(nrc => next.delete(nrc)); }
    else         { nrcs.forEach(nrc => next.add(nrc));    }
    onSeleccionChange(next);
  };

  // Expandir / colapsar una tarjeta de materia
  const handleToggleExpand = (materia) => {
    const next = new Set(materiasExpand);
    next.has(materia) ? next.delete(materia) : next.add(materia);
    setMateriasExpand(next);
  };

  // ── Derivados ────────────────────────────────────────────────────
  const todasSel   = datos.length > 0 && seleccionados.size === datos.length;
  const algunaSel  = seleccionados.size > 0 && seleccionados.size < datos.length;

  const datosFiltrados = useMemo(() => {
    if (!datos.length) return [];
    if (!busqueda.trim()) return datos;
    const q = busqueda.toLowerCase().trim();
    return datos.filter(r =>
      String(r.nrc     || '').toLowerCase().includes(q) ||
      String(r.materia || '').toLowerCase().includes(q) ||
      String(r.profesor|| '').toLowerCase().includes(q)
    );
  }, [datos, busqueda]);

  const datosOrdenados = useMemo(() => {
    if (!datosFiltrados.length) return [];
    return [...datosFiltrados].sort((a, b) => {
      const vA = String(a[orderBy] || '').toLowerCase();
      const vB = String(b[orderBy] || '').toLowerCase();
      if (vA < vB) return order === 'asc' ? -1 : 1;
      if (vA > vB) return order === 'asc' ?  1 : -1;
      return 0;
    });
  }, [datosFiltrados, orderBy, order]);

  const materiasPorNombre = useMemo(() => {
    const mapa = {};
    datosFiltrados.forEach(row => {
      const key = row.materia || '—';
      if (!mapa[key]) mapa[key] = [];
      mapa[key].push(row);
    });
    return Object.entries(mapa).sort(([a], [b]) => a.localeCompare(b));
  }, [datosFiltrados]);

  // ── Empty state ───────────────────────────────────────────────────
  if (datos.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          No se encontraron materias.
          <br />
          <Typography variant="body2">
            (Verifica que el PDF sea el correcto o que contenga horarios legibles)
          </Typography>
        </Typography>
      </Box>
    );
  }

  // ── Estilos compartidos del toggle ───────────────────────────────
  const toggleBtnBase = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
    padding: '7px 10px',
    lineHeight: 1,
    transition: 'background 0.2s ease, color 0.2s ease',
  };

  // ── Render ────────────────────────────────────────────────────────
  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, width: '100%' }}>

      {/* ── Encabezado ────────────────────────────────────────────── */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: BRAND }}>
          ¡Listo!
        </Typography>
        <Typography variant="body1" sx={{ color: TEXT_MED }}>
          Encontramos {datos.length} materias disponibles. Selecciona todas las opciones de profesores que estés considerando. Luego da clic en "Siguiente" para continuar.{' '}
          <CalendarMonthIcon sx={{ verticalAlign: 'middle' }} />
        </Typography>
      </Box>

      {/* ── Buscador + Toggle ─────────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', maxWidth: 660 }}>

        <TextField
          fullWidth
          variant="outlined"
          placeholder="Buscar por materia, profesor o NRC..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: BRAND }} />
              </InputAdornment>
            ),
          }}
          sx={{
            bgcolor: 'rgba(255,255,255,0.7)',
            '& .MuiOutlinedInput-root': {
              borderRadius: '50px',
              '&:hover fieldset':   { borderColor: BRAND },
              '&.Mui-focused fieldset': { borderColor: BRAND },
            },
          }}
        />

        {/* Segmented control — botones nativos para evitar issues de MUI */}
        <div style={{
          display: 'flex',
          borderRadius: '50px',
          border: `1.5px solid ${BRAND_BORDER}`,
          overflow: 'hidden',
          flexShrink: 0,
          backgroundColor: 'rgba(255,255,255,0.7)',
        }}>
          <button
            title="Vista tabla"
            onClick={() => setVistaMode('tabla')}
            style={{
              ...toggleBtnBase,
              color:           vistaMode === 'tabla' ? '#fff' : BRAND,
              backgroundColor: vistaMode === 'tabla' ? BRAND  : 'transparent',
            }}
          >
            <TableRowsIcon style={{ fontSize: 20 }} />
          </button>
          <button
            title="Vista tarjetas"
            onClick={() => setVistaMode('tarjetas')}
            style={{
              ...toggleBtnBase,
              color:           vistaMode === 'tarjetas' ? '#fff' : BRAND,
              backgroundColor: vistaMode === 'tarjetas' ? BRAND  : 'transparent',
            }}
          >
            <ViewModuleIcon style={{ fontSize: 20 }} />
          </button>
        </div>

      </Box>

      {/* ── Contador filtrado ─────────────────────────────────────── */}
      {busqueda && (
        <Typography variant="body2" sx={{ mt: -1.5, color: TEXT_MED }}>
          Mostrando {datosFiltrados.length} de {datos.length} materias
        </Typography>
      )}

      {/* ══════════════════════ MODO TABLA ══════════════════════════ */}
      {vistaMode === 'tabla' && (
        <TableContainer sx={{
          maxHeight: { xs: 500, md: 600 },
          bgcolor: 'rgba(255,255,255,0.5)',
          borderRadius: 2,
          overflowX: 'auto',
          width: '100%',
        }}>
          <Table stickyHeader size="small" sx={{ minWidth: { xs: 650, sm: 750 } }}>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={todasSel}
                    indeterminate={algunaSel}
                    onChange={handleSelectAll}
                    sx={{ color: BRAND, '&.Mui-checked': { color: BRAND }, '&.MuiCheckbox-indeterminate': { color: BRAND } }}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  <TableSortLabel active={orderBy === 'nrc'} direction={orderBy === 'nrc' ? order : 'asc'} onClick={() => handleSort('nrc')}>
                    NRC
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  <TableSortLabel active={orderBy === 'materia'} direction={orderBy === 'materia' ? order : 'asc'} onClick={() => handleSort('materia')}>
                    Materia
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Horario</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>
                  <TableSortLabel active={orderBy === 'profesor'} direction={orderBy === 'profesor' ? order : 'asc'} onClick={() => handleSort('profesor')}>
                    Profesor
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {datosOrdenados.map((row, idx) => (
                <TableRow key={row.nrc || idx} hover>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={seleccionados.has(row.nrc)}
                      onChange={() => handleSelectRow(row.nrc)}
                      sx={{ color: BRAND, '&.Mui-checked': { color: BRAND } }}
                    />
                  </TableCell>
                  <TableCell>{row.nrc}</TableCell>
                  <TableCell>{row.materia}</TableCell>
                  {/* Horario con saltos de línea */}
                  <TableCell sx={{ whiteSpace: 'pre-line' }}>{row.horario}</TableCell>
                  {/* Mostramos al Profesor */}
                  <TableCell>{row.profesor}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ══════════════════════ MODO TARJETAS ═══════════════════════ */}
      {vistaMode === 'tarjetas' && (
        <div style={{
          width: '100%',
          display: 'block',       /* block, NO flex — evita la compresión automática */
          maxHeight: '600px',
          overflowY: 'auto',
          paddingRight: '4px',
          boxSizing: 'border-box',
        }}>

          {materiasPorNombre.map(([nombreMateria, opciones]) => {
            const expandida  = materiasExpand.has(nombreMateria);
            const nrcs       = opciones.map(o => o.nrc);
            const selCount   = nrcs.filter(nrc => seleccionados.has(nrc)).length;
            const todasOn    = selCount === opciones.length;
            const algunaOn   = selCount > 0 && selCount < opciones.length;

            return (
              <div
                key={nombreMateria}
                style={{
                  borderRadius: '12px',
                  border: `1.5px solid ${expandida ? BRAND : BRAND_BORDER}`,
                  backgroundColor: expandida ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.7)',
                  boxShadow: expandida ? '0 2px 12px rgba(30,60,114,0.1)' : 'none',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  flexShrink: 0,
                  marginBottom: '10px',
                }}
              >
                {/* ── Header de tarjeta ──────────────────────────── */}
                <div
                  onClick={() => handleToggleExpand(nombreMateria)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px 10px 8px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    minHeight: '52px',
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Checkbox materia */}
                  <Checkbox
                    checked={todasOn}
                    indeterminate={algunaOn}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => handleToggleMateria(opciones)}
                    size="small"
                    sx={{ p: 0.5, color: BRAND, '&.Mui-checked': { color: BRAND }, '&.MuiCheckbox-indeterminate': { color: BRAND } }}
                  />

                  {/* Nombre de la materia */}
                  <span style={{
                    flex: 1,
                    fontSize: '0.93rem',
                    fontWeight: selCount > 0 ? 600 : 400,
                    color: selCount > 0 ? BRAND : TEXT_DARK,
                    lineHeight: 1.3,
                  }}>
                    {nombreMateria}
                  </span>

                  {/* Badge o conteo */}
                  {selCount > 0 ? (
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: BRAND,
                      backgroundColor: BRAND_SEL_BG,
                      border: `1px solid ${BRAND_BORDER}`,
                      borderRadius: '20px',
                      padding: '2px 8px',
                      flexShrink: 0,
                    }}>
                      ✓ {selCount}/{opciones.length}
                    </span>
                  ) : (
                    <span style={{
                      fontSize: '0.75rem',
                      color: TEXT_MED,
                      flexShrink: 0,
                    }}>
                      {opciones.length} {opciones.length === 1 ? 'opción' : 'opciones'}
                    </span>
                  )}

                  {/* Flecha */}
                  <span style={{
                    display: 'inline-block',
                    color: BRAND,
                    fontSize: '0.75rem',
                    transform: expandida ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                    flexShrink: 0,
                    marginLeft: '2px',
                  }}>
                    ▼
                  </span>
                </div>

                {/* ── Lista de opciones (expandible) ─────────────── */}
                {expandida && (
                  <div style={{ borderTop: `1px solid ${BRAND_BORDER}` }}>
                    {opciones.map((opcion, i) => {
                      const marcado = seleccionados.has(opcion.nrc);
                      return (
                        <div
                          key={opcion.nrc || i}
                          onClick={() => handleSelectRow(opcion.nrc)}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            padding: '10px 16px 10px 8px',
                            cursor: 'pointer',
                            backgroundColor: marcado ? BRAND_SEL_BG : 'transparent',
                            borderBottom: i < opciones.length - 1 ? '1px solid rgba(30,60,114,0.07)' : 'none',
                            boxSizing: 'border-box',
                          }}
                        >
                          <Checkbox
                            checked={marcado}
                            onChange={() => handleSelectRow(opcion.nrc)}
                            onClick={(e) => e.stopPropagation()}
                            size="small"
                            sx={{ p: 0.3, mt: 0.2, color: BRAND, '&.Mui-checked': { color: BRAND } }}
                          />

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontSize: '0.88rem',
                              fontWeight: marcado ? 600 : 400,
                              color: marcado ? BRAND : TEXT_DARK,
                              marginBottom: '2px',
                            }}>
                              {opcion.profesor || 'Sin profesor asignado'}
                            </div>
                            <div style={{
                              fontSize: '0.78rem',
                              color: TEXT_MED,
                              whiteSpace: 'pre-line',
                              lineHeight: 1.5,
                            }}>
                              {opcion.horario}
                            </div>
                          </div>

                          {/* NRC pill */}
                          <span style={{
                            fontSize: '0.7rem',
                            color: TEXT_MED,
                            backgroundColor: 'rgba(0,0,0,0.04)',
                            border: '1px solid rgba(0,0,0,0.09)',
                            borderRadius: '6px',
                            padding: '2px 6px',
                            fontFamily: 'monospace',
                            flexShrink: 0,
                            alignSelf: 'flex-start',
                            marginTop: '2px',
                          }}>
                            {opcion.nrc}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {materiasPorNombre.length === 0 && (
            <p style={{ textAlign: 'center', color: TEXT_MED, padding: '32px 0', margin: 0 }}>
              No se encontraron resultados para "{busqueda}"
            </p>
          )}
        </div>
      )}

      {/* ── Botón Siguiente ──────────────────────────────────────── */}
      <Button
        variant="contained"
        size="large"
        onClick={() => onSiguienteClick(Array.from(seleccionados))}
        disabled={seleccionados.size === 0}
        sx={{ mt: 1, px: 4, borderRadius: 50, background: BRAND, '&:hover': { background: '#2a5298' } }}
      >
        Siguiente ({seleccionados.size} seleccionadas)
      </Button>

      <NavigationButtons
        onVolverAtras={onVolverAtras}
        onVolverInicio={onVolverInicio}
      />
    </Box>
  );
}

export default ResultadosScreen;