import { Box, Typography } from '@mui/material';

function PrivacyPolicyScreen() {
  return (
    <Box sx={{ 
      p: { xs: 3, sm: 5 }, 
      width: '100%', 
      maxHeight: '70vh', 
      overflowY: 'auto',
      '&::-webkit-scrollbar': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'rgba(0,0,0,0.05)',
        borderRadius: '10px',
      },
      '&::-webkit-scrollbar-thumb': {
        background: 'rgba(30,60,114,0.3)',
        borderRadius: '10px',
        '&:hover': {
          background: 'rgba(30,60,114,0.5)',
        },
      },
    }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
            Política de Privacidad
          </Typography>
          
          <Typography variant="caption" color="text.secondary" paragraph sx={{ mb: 3 }}>
            Última actualización: 25 de noviembre de 2025
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 4, fontWeight: 'bold' }}>
            1. Información que recopilamos
          </Typography>
          <Typography paragraph>
            <strong>¿Qué Horario Elijo?</strong> es una herramienta educativa que te ayuda a generar combinaciones 
            de horarios académicos. Solo accedemos a la información que nos autorizas explícitamente:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li><strong>Acceso a Google Calendar:</strong> Únicamente cuando tú decides exportar un horario a tu calendario.</li>
            <li><strong>Archivos PDF:</strong> Procesamos tu PDF de programación académica localmente en tu navegador o en nuestro servidor de forma temporal.</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            2. Cómo usamos tu información
          </Typography>
          <Typography paragraph>
            - <strong>Google Calendar:</strong> Solo creamos eventos en el calendario que tú selecciones, cuando explícitamente lo solicitas.<br/>
            - <strong>PDFs:</strong> Extraemos información de materias únicamente para generar combinaciones. No almacenamos estos archivos permanentemente.<br/>
            - <strong>No vendemos ni compartimos</strong> tu información con terceros.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            3. Almacenamiento de datos
          </Typography>
          <Typography paragraph>
            - Los archivos PDF se procesan temporalmente y se eliminan inmediatamente después.<br/>
            - No mantenemos registros de tus horarios ni información académica.<br/>
            - Los tokens de acceso a Google Calendar se almacenan localmente en tu navegador y puedes revocarlos en cualquier momento.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            4. Seguridad
          </Typography>
          <Typography paragraph>
            Usamos conexiones HTTPS encriptadas y seguimos las mejores prácticas de OAuth 2.0 de Google para proteger tu información.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            5. Tus derechos
          </Typography>
          <Typography paragraph>
            - Puedes revocar el acceso a Google Calendar en cualquier momento desde tu cuenta de Google.<br/>
            - No retenemos información personal que puedas solicitar eliminar.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            6. Contacto
          </Typography>
          <Typography paragraph>
            Si tienes preguntas sobre esta política, contáctanos en:<br/>
            <strong>Email:</strong> [TU_CORREO_AQUÍ]<br/>
            <strong>GitHub:</strong> github.com/OsmarGHz
          </Typography>
    </Box>
  );
}

export default PrivacyPolicyScreen;
