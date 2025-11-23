// src/screens/ResultadosScreen.jsx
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
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

// Datos falsos para probar el diseño
const materiasEncontradas = [
  { nrc: '12345', materia: 'Algoritmos', profesor: 'Dr. Strange', horario: 'Lun/Mie 9-11' },
  { nrc: '67890', materia: 'Base de Datos', profesor: 'Tony Stark', horario: 'Mar/Jue 11-13' },
  { nrc: '11223', materia: 'Sistemas Op.', profesor: 'Bruce Banner', horario: 'Vie 8-12' },
  { nrc: '44556', materia: 'Web App', profesor: 'Peter Parker', horario: 'Lun/Mie 15-17' },
];

function ResultadosScreen() {
  return (
    <Box
      sx={{
        p: { xs: 2, sm: 4 }, // Un poco menos de padding para que quepa la tabla
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        width: '100%', 
        // Forzamos un ancho mínimo mayor para que la tarjeta SE ESTIRE a los lados
        minWidth: { md: '600px' } 
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
          ¡Listo!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Selecciona las materias que quieres cursar.
        </Typography>
      </Box>

      {/* TABLA DE RESULTADOS */}
      <TableContainer sx={{ maxHeight: 300, bgcolor: 'rgba(255,255,255,0.5)', borderRadius: 2 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox"><Checkbox /></TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>NRC</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Materia</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Profesor</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Horario</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materiasEncontradas.map((row) => (
              <TableRow key={row.nrc} hover>
                <TableCell padding="checkbox"><Checkbox /></TableCell>
                <TableCell>{row.nrc}</TableCell>
                <TableCell>{row.materia}</TableCell>
                <TableCell>{row.profesor}</TableCell>
                <TableCell>{row.horario}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Button
        variant="contained"
        size="large"
        endIcon={<CalendarMonthIcon />}
        sx={{ 
          mt: 1,
          px: 4,
          borderRadius: 50,
          background: '#1e3c72'
        }}
      >
        Generar Horario
      </Button>
    </Box>
  );
}

export default ResultadosScreen;