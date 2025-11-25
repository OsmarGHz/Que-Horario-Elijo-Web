import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FileUploadIcon from '@mui/icons-material/FileUpload';

function InicioScreen({ onComenzarClick, onImportarJSONClick, onPrivacyClick, onTermsClick }) {
  return (
    <Box
      sx={{
        // AÑADIMOS EL PADDING AQUÍ
        p: { xs: 3, sm: 5 }, 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        textAlign: 'center'
      }}
    >
      <Typography variant="h2" component="h1" sx={{ fontWeight: 'bold', fontSize: { xs: '2rem', md: '3.5rem' }, color: '#1e3c72' }}>
        ¿Que Horario Elijo?
      </Typography>

      {/* <Typography variant="h6" component="h2" sx={{ opacity: 0.8, color: '#1e293b' }}>
        Tu asistente de horarios universitario
      </Typography> */}

      <Typography variant="body1" component="h3" sx={{ opacity: 0.7, color: '#1e293b', fontSize: '0.95rem' }}>
        Crea combinaciones de materias, descarga horarios y expórtalos a Google Calendar en pocos pasos.
      </Typography>


      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2, width: '100%', maxWidth: 400 }}>
        <Button
          variant="contained"
          size="large"
          onClick={onComenzarClick}
          endIcon={<ArrowForwardIcon />}
          sx={{ 
            px: 4,
            borderRadius: 50,
            background: '#1e3c72',
            '&:hover': { background: '#2a5298' }
          }} 
        >
          Comenzar
        </Button>

        <Button
          variant="outlined"
          size="large"
          onClick={onImportarJSONClick}
          startIcon={<FileUploadIcon />}
          sx={{ 
            px: 4,
            borderRadius: 50,
            borderColor: '#1e3c72',
            color: '#1e3c72',
            '&:hover': { 
              borderColor: '#2a5298',
              bgcolor: 'rgba(30,60,114,0.05)'
            }
          }} 
        >
          Importar Horarios (JSON)
        </Button>
      </Box>

      {/* Footer con links legales */}
      <Box sx={{ mt: 2, display: 'flex', gap: 2, fontSize: '0.875rem', color: 'text.secondary' }}>
        <Link 
          component="button" 
          onClick={onPrivacyClick}
          sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
        >
          Política de Privacidad
        </Link>
        <Typography>•</Typography>
        <Link 
          component="button" 
          onClick={onTermsClick}
          sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
        >
          Términos de Servicio
        </Link>
      </Box>
    </Box>
  );
}

export default InicioScreen;