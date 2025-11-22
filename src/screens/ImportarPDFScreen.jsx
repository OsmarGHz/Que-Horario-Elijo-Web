// src/screens/ImportarPDFScreen.jsx
import { useState } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import UploadFileIcon from '@mui/icons-material/UploadFile'; // Icono para subir
import SendIcon from '@mui/icons-material/Send'; // Icono para enviar

// Estilo para el input de archivo oculto
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  position: 'absolute',
});

function ImportarPDFScreen({ onEnviarClick }) { // Añadimos 'onEnviarClick'
  // Estado para guardar el archivo seleccionado
  const [file, setFile] = useState(null);

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleSubmit = () => {
    // Le pasamos el archivo al componente 'App' para que él decida qué hacer
    onEnviarClick(file);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: 8, // Padding superior
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          borderRadius: 2,
          width: '100%', // Hacemos que ocupe el ancho del <Container>
        }}
      >
        {/* Título del módulo */}
        <Typography variant="h4" component="h2">
          Importar PDF
        </Typography>

        {/* Subtítulo de contexto */}
        <Typography variant="body1" color="text.secondary">
          Sube el PDF oficial de horarios de tu facultad.
        </Typography>

        {/* Usamos un Stack para agrupar los botones */}
        <Stack spacing={2} direction="column" alignItems="center" sx={{ mt: 2 }}>
          
          {/* Botón para "Subir file" */}
          <Button
            component="label"
            variant="outlined"
            startIcon={<UploadFileIcon />}
          >
            Seleccionar archivo
            <VisuallyHiddenInput
              type="file"
              accept=".pdf" // Solo acepta archivos PDF
              onChange={handleFileChange}
            />
          </Button>

          {/* Mostramos el nombre del archivo seleccionado */}
          <Typography variant="body2" color="text.secondary">
            {file ? file.name : 'Ningún archivo seleccionado'}
          </Typography>

          {/* Botón de "Enviar" */}
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            // El botón está deshabilitado si no hay un archivo ('file')
            disabled={!file}
            endIcon={<SendIcon />}
          >
            Enviar
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export default ImportarPDFScreen;

// import React from 'react';
// import Typography from '@mui/material/Typography';

// function ImportarPDFScreen() {
//   return (
//     <div>
//       <Typography variant="h4">
//         Pantalla de Importar PDF
//       </Typography>
//       <p>(Aquí irá el módulo de importación)</p>
//     </div>
//   );
// }

// export default ImportarPDFScreen;