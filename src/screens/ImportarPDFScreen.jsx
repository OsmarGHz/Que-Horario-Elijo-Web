// src/screens/ImportarPDFScreen.jsx
import { useState } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import UploadFileIcon from '@mui/icons-material/UploadFile'; // Icono para subir
import SendIcon from '@mui/icons-material/Send'; // Icono para enviar

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  position: 'absolute',
});

function ImportarPDFScreen({ onEnviarClick }) {
  const [file, setFile] = useState(null);

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleSubmit = () => {
    onEnviarClick(file);
  };

  return (
    <Box
      sx={{
        p: { xs: 3, sm: 5 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        width: '100%',
        textAlign: 'center'
      }}
    >
      <Typography variant="h4" component="h2" sx={{ color: '#1e3c72', fontWeight: 'bold' }}>
        Importar PDF
      </Typography>

      <Box sx={{ bgcolor: '#eee', p: 2, borderRadius: 2, width: '100%' }}>
        <p>De momento soporta el formato de FCC Buap.</p>
        <p>
          Puedes descargar tu archivo PDF{' '}
          <a 
            href="https://www.cs.buap.mx/~secreacademica/Servicios-Escolares.html" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#1e3c72', fontWeight: 'bold', textDecoration: 'underline' }}
          >
            AQUÍ
          </a>
          , en la sección de Horarios (ubicada a mitad de la página). Busca tu licenciatura y descarga el PDF correspondiente.
        </p>
        <p>Proximamente soportará más formatos :)</p>
      </Box>

      <Typography variant="body1" color="text.secondary">
        Sube el PDF oficial de horarios de tu carrera.
      </Typography>

      <Stack spacing={2} direction="column" alignItems="center" sx={{ mt: 2, width: '100%' }}>
        <Button
          component="label"
          variant="outlined"
          startIcon={<UploadFileIcon />}
          sx={{ width: '100%', maxWidth: '300px' }} // Botón ancho pero controlado
        >
          Seleccionar archivo
          <VisuallyHiddenInput type="file" accept=".pdf" onChange={handleFileChange} />
        </Button>

        <Typography variant="body2" color="text.secondary" sx={{ minHeight: '20px' }}>
          {file ? file.name : 'Ningún archivo seleccionado'}
        </Typography>

        <Button
          variant="contained"
          size="large"
          onClick={handleSubmit}
          disabled={!file}
          endIcon={<SendIcon />}
          sx={{
            width: '100%',
            maxWidth: '300px',
            borderRadius: 50,
            background: '#1e3c72'
          }}
        >
          Enviar
        </Button>
      </Stack>
    </Box>
  );
}

export default ImportarPDFScreen;