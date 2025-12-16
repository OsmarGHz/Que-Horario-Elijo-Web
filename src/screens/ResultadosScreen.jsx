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
import NavigationButtons from '../components/NavigationButtons';

function ResultadosScreen({ datos = [], onSiguienteClick, onVolverAtras, onVolverInicio }) {
  const [orderBy, setOrderBy] = useState('materia'); // Campo por el que ordenar
  const [order, setOrder] = useState('asc'); // 'asc' o 'desc'
  const [seleccionados, setSeleccionados] = useState(new Set()); // NRCs seleccionados
  const [busqueda, setBusqueda] = useState(''); // Estado para el buscador

  // Función para cambiar el ordenamiento
  const handleSort = (campo) => {
    const isAsc = orderBy === campo && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(campo);
  };

  // Manejar selección de todas las materias
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const todosNRCs = new Set(datos.map(row => row.nrc));
      setSeleccionados(todosNRCs);
    } else {
      setSeleccionados(new Set());
    }
  };

  // Manejar selección individual
  const handleSelectRow = (nrc) => {
    const nuevosSeleccionados = new Set(seleccionados);
    if (nuevosSeleccionados.has(nrc)) {
      nuevosSeleccionados.delete(nrc);
    } else {
      nuevosSeleccionados.add(nrc);
    }
    setSeleccionados(nuevosSeleccionados);
  };

  const todasSeleccionadas = datos.length > 0 && seleccionados.size === datos.length;
  const algunaSeleccionada = seleccionados.size > 0 && seleccionados.size < datos.length;

  // Filtrar datos según la búsqueda
  const datosFiltrados = useMemo(() => {
    if (!datos || datos.length === 0) return [];
    if (!busqueda.trim()) return datos;

    const busquedaLower = busqueda.toLowerCase().trim();
    return datos.filter(row => {
      const nrc = String(row.nrc || '').toLowerCase();
      const materia = String(row.materia || '').toLowerCase();
      const profesor = String(row.profesor || '').toLowerCase();

      return nrc.includes(busquedaLower) ||
        materia.includes(busquedaLower) ||
        profesor.includes(busquedaLower);
    });
  }, [datos, busqueda]);

  // Ordenar los datos de forma eficiente con useMemo
  const datosOrdenados = useMemo(() => {
    if (!datosFiltrados || datosFiltrados.length === 0) return [];

    return [...datosFiltrados].sort((a, b) => {
      let valorA = a[orderBy] || '';
      let valorB = b[orderBy] || '';

      // Convertir a string y a minúsculas para comparación
      valorA = String(valorA).toLowerCase();
      valorB = String(valorB).toLowerCase();

      if (valorA < valorB) return order === 'asc' ? -1 : 1;
      if (valorA > valorB) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [datosFiltrados, orderBy, order]);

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
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
          ¡Listo!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Encontramos {datos.length} materias disponibles. Selecciona todas las opciones de profesores que estés considerando. Luego da clic en "Siguiente" para continuar. <CalendarMonthIcon sx={{ verticalAlign: 'middle' }} />
        </Typography>
      </Box>

      {/* Buscador */}
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Buscar por materia, profesor o NRC..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#1e3c72' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          maxWidth: 600,
          bgcolor: 'rgba(255,255,255,0.7)',
          '& .MuiOutlinedInput-root': {
            borderRadius: '50px',
            '&:hover fieldset': {
              borderColor: '#1e3c72',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#1e3c72',
            },
          },
        }}
      />

      {/* Mostrar contador de resultados filtrados */}
      {busqueda && (
        <Typography variant="body2" color="text.secondary">
          Mostrando {datosOrdenados.length} de {datos.length} materias
        </Typography>
      )}

      <TableContainer sx={{
        maxHeight: { xs: 500, md: 600 },
        bgcolor: 'rgba(255,255,255,0.5)',
        borderRadius: 2,
        overflowX: 'auto'
      }}>
        <Table stickyHeader size="small" sx={{ minWidth: { xs: 650, sm: 750 } }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={todasSeleccionadas}
                  indeterminate={algunaSeleccionada}
                  onChange={handleSelectAll}
                />
              </TableCell>

              <TableCell sx={{ fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'nrc'}
                  direction={orderBy === 'nrc' ? order : 'asc'}
                  onClick={() => handleSort('nrc')}
                >
                  NRC
                </TableSortLabel>
              </TableCell>

              <TableCell sx={{ fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'materia'}
                  direction={orderBy === 'materia' ? order : 'asc'}
                  onClick={() => handleSort('materia')}
                >
                  Materia
                </TableSortLabel>
              </TableCell>

              <TableCell sx={{ fontWeight: 'bold' }}>Horario</TableCell>

              <TableCell sx={{ fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'profesor'}
                  direction={orderBy === 'profesor' ? order : 'asc'}
                  onClick={() => handleSort('profesor')}
                >
                  Profesor
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {datosOrdenados.map((row, index) => (
              <TableRow key={row.nrc || index} hover>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={seleccionados.has(row.nrc)}
                    onChange={() => handleSelectRow(row.nrc)}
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

      <Button
        variant="contained"
        size="large"
        onClick={() => onSiguienteClick(Array.from(seleccionados))}
        disabled={seleccionados.size === 0}
        sx={{ mt: 1, px: 4, borderRadius: 50, background: '#1e3c72' }}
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