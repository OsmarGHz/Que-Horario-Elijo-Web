import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';

function ImportarJSONScreen({ onCargarHorarios }) {
  const [archivosJSON, setArchivosJSON] = useState([]);
  const [error, setError] = useState('');

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    const archivosValidos = [];
    
    files.forEach(file => {
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        archivosValidos.push(file);
      }
    });

    if (archivosValidos.length > 0) {
      setArchivosJSON(prev => [...prev, ...archivosValidos]);
      setError('');
    } else {
      setError('Por favor, selecciona archivos JSON válidos');
    }
  };

  const eliminarArchivo = (index) => {
    setArchivosJSON(prev => prev.filter((_, i) => i !== index));
  };

  const procesarArchivos = async () => {
    if (archivosJSON.length === 0) {
      setError('Debes seleccionar al menos un archivo JSON');
      return;
    }

    try {
      const horariosPromises = archivosJSON.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const horario = JSON.parse(e.target.result);
              resolve(horario);
            } catch (err) {
              reject(new Error(`Error al leer ${file.name}: formato JSON inválido`));
            }
          };
          reader.onerror = () => reject(new Error(`Error al leer ${file.name}`));
          reader.readAsText(file);
        });
      });

      const horarios = await Promise.all(horariosPromises);
      
      // Validar que los horarios tengan la estructura correcta
      const horariosValidos = horarios.filter(h => 
        h.metadata && 
        h.horario && 
        h.horario.materias && 
        Array.isArray(h.horario.materias)
      );

      if (horariosValidos.length === 0) {
        setError('Los archivos no tienen el formato correcto de horario');
        return;
      }

      // Combinar todas las materias de todos los horarios
      const todasLasMaterias = horariosValidos.flatMap(h => h.horario.materias);
      
      onCargarHorarios(todasLasMaterias);
      
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 3, sm: 5 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        textAlign: 'center'
      }}
    >
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
        Importar Horarios desde JSON
      </Typography>

      <Typography variant="body1" sx={{ opacity: 0.8, color: '#1e293b', maxWidth: 600 }}>
        Selecciona uno o varios archivos JSON exportados previamente para visualizar y gestionar tus horarios
      </Typography>

      {error && (
        <Alert severity="error" sx={{ width: '100%', maxWidth: 600 }}>
          {error}
        </Alert>
      )}

      <Paper
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 600,
          border: '2px dashed #1e3c72',
          bgcolor: 'rgba(30, 60, 114, 0.05)',
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'rgba(30, 60, 114, 0.1)'
          }
        }}
        component="label"
      >
        <input
          type="file"
          accept=".json"
          multiple
          hidden
          onChange={handleFileChange}
        />
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <UploadFileIcon sx={{ fontSize: 60, color: '#1e3c72' }} />
          <Typography variant="h6" sx={{ color: '#1e3c72' }}>
            Haz clic o arrastra archivos aquí
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            Archivos JSON únicamente
          </Typography>
        </Box>
      </Paper>

      {archivosJSON.length > 0 && (
        <Box sx={{ width: '100%', maxWidth: 600 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, textAlign: 'left' }}>
            Archivos seleccionados ({archivosJSON.length}):
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {archivosJSON.map((file, index) => (
              <Paper
                key={index}
                elevation={1}
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  bgcolor: 'rgba(76, 175, 80, 0.1)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleIcon sx={{ color: '#4caf50' }} />
                  <Typography variant="body2">{file.name}</Typography>
                  <Chip
                    label={`${(file.size / 1024).toFixed(2)} KB`}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Box>
                <Button
                  size="small"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => eliminarArchivo(index)}
                >
                  Eliminar
                </Button>
              </Paper>
            ))}
          </Box>
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        <Button
          variant="contained"
          size="large"
          onClick={procesarArchivos}
          disabled={archivosJSON.length === 0}
          sx={{
            px: 4,
            borderRadius: 50,
            background: '#1e3c72',
            '&:hover': { background: '#2a5298' }
          }}
        >
          Cargar Horarios
        </Button>
      </Box>
    </Box>
  );
}

export default ImportarJSONScreen;
