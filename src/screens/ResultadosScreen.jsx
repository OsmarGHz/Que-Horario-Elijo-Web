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

function ResultadosScreen({ datos = [] }) {
  const [orderBy, setOrderBy] = useState('materia'); // Campo por el que ordenar
  const [order, setOrder] = useState('asc'); // 'asc' o 'desc'
  
  // Función para cambiar el ordenamiento
  const handleSort = (campo) => {
    const isAsc = orderBy === campo && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(campo);
  };
  
  // Ordenar los datos de forma eficiente con useMemo
  const datosOrdenados = useMemo(() => {
    if (!datos || datos.length === 0) return [];
    
    return [...datos].sort((a, b) => {
      let valorA = a[orderBy] || '';
      let valorB = b[orderBy] || '';
      
      // Convertir a string y a minúsculas para comparación
      valorA = String(valorA).toLowerCase();
      valorB = String(valorB).toLowerCase();
      
      if (valorA < valorB) return order === 'asc' ? -1 : 1;
      if (valorA > valorB) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [datos, orderBy, order]);
  
  if (datos.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          No se encontraron materias. 
          <br/>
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
          Encontramos {datos.length} materias disponibles.
        </Typography>
      </Box>

      <TableContainer sx={{ 
        maxHeight: { xs: 500, md: 600 }, 
        bgcolor: 'rgba(255,255,255,0.5)', 
        borderRadius: 2,
        overflowX: 'auto'
      }}>
        <Table stickyHeader size="small" sx={{ minWidth: { xs: 650, sm: 750 } }}>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox"><Checkbox /></TableCell>
              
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
                <TableCell padding="checkbox"><Checkbox /></TableCell>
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
        endIcon={<CalendarMonthIcon />}
        sx={{ mt: 1, px: 4, borderRadius: 50, background: '#1e3c72' }}
      >
        Generar Horario
      </Button>
    </Box>
  );
}

export default ResultadosScreen;