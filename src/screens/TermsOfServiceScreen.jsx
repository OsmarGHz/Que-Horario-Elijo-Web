import { Box, Typography } from '@mui/material';

function TermsOfServiceScreen() {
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
            Términos de Servicio
          </Typography>
          
          <Typography variant="caption" color="text.secondary" paragraph sx={{ mb: 3 }}>
            Última actualización: 25 de noviembre de 2025
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 4, fontWeight: 'bold' }}>
            1. Aceptación de términos
          </Typography>
          <Typography paragraph>
            Al usar <strong>¿Qué Horario Elijo?</strong>, aceptas estos términos. Si no estás de acuerdo, 
            por favor no uses la aplicación.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            2. Descripción del servicio
          </Typography>
          <Typography paragraph>
            ¿Qué Horario Elijo? es una herramienta gratuita de código abierto que ayuda a estudiantes a:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Extraer información de horarios desde archivos PDF</li>
            <li>Generar combinaciones de horarios sin conflictos</li>
            <li>Exportar horarios seleccionados a Google Calendar</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            3. Uso aceptable
          </Typography>
          <Typography paragraph>
            Te comprometes a:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Usar la aplicación solo para fines académicos personales</li>
            <li>No intentar vulnerar la seguridad de la aplicación</li>
            <li>No usar la aplicación para actividades ilegales</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            4. Permisos de Google Calendar
          </Typography>
          <Typography paragraph>
            Cuando autorizas el acceso a Google Calendar:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>Solo crearemos eventos cuando tú lo solicites explícitamente</li>
            <li>Puedes revocar el acceso en cualquier momento</li>
            <li>No modificamos ni eliminamos eventos existentes</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            5. Limitación de responsabilidad
          </Typography>
          <Typography paragraph>
            Esta aplicación se proporciona "tal cual" sin garantías de ningún tipo:
          </Typography>
          <Typography component="ul" sx={{ pl: 3 }}>
            <li>No garantizamos que la extracción de datos del PDF sea 100% precisa</li>
            <li>Es responsabilidad del usuario verificar sus horarios antes de exportar</li>
            <li>No nos hacemos responsables por errores en la programación académica generada</li>
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            6. Propiedad intelectual
          </Typography>
          <Typography paragraph>
            Este proyecto es de código abierto. El código fuente está disponible en GitHub bajo licencia MIT.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            7. Modificaciones
          </Typography>
          <Typography paragraph>
            Nos reservamos el derecho de modificar estos términos en cualquier momento. 
            Los cambios entrarán en vigor inmediatamente después de su publicación.
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
            8. Contacto
          </Typography>
          <Typography paragraph>
            Para preguntas sobre estos términos:<br/>
            <strong>Email:</strong> [TU_CORREO_AQUÍ]<br/>
            <strong>GitHub:</strong> github.com/OsmarGHz
          </Typography>
    </Box>
  );
}

export default TermsOfServiceScreen;
