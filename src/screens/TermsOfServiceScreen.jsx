import { Box, Link, Typography } from '@mui/material';
import NavigationButtons from '../components/NavigationButtons';

function TermsOfServiceScreen({ onVolverInicio }) {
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
        Última actualización: 4 de diciembre de 2026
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
        Al utilizar esta instancia web pública te comprometes a (sin limitar los derechos que la licencia AGPL-3.0 otorga sobre el código fuente):
      </Typography>
      <Typography component="ul" sx={{ pl: 3 }}>
        <li>Usar el servicio alojado solo para fines académicos personales</li>
        <li>No intentar vulnerar la seguridad o disponibilidad de la aplicación</li>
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
        6. Propiedad intelectual y licencia
      </Typography>
      <Typography paragraph>
        Este proyecto es software libre de código abierto desarrollado por{' '}
        <strong>Osmar Javier Hernandez Prado</strong> y distribuido bajo la licencia{' '}
        <strong>GNU Affero General Public License v3.0 (AGPL-3.0)</strong>. El código fuente está
        disponible en{' '}
        <Link
          href="https://github.com/OsmarGHz/Que-Horario-Elijo-Web"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </Link>{' '}
        y el texto completo en el archivo{' '}
        <Link
          href="https://github.com/OsmarGHz/Que-Horario-Elijo-Web/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
        >
          LICENSE
        </Link>
        .
      </Typography>
      <Typography component="ul" sx={{ pl: 3 }}>
        <li>Puedes usar, estudiar, modificar y redistribuir el código conforme a los términos de la AGPL-3.0.</li>
        <li>
          Si modificas el software y lo redistribuyes o lo operas como servicio web, debes conservar
          los avisos de autoría y licencia y poner a disposición pública el código fuente de tus
          modificaciones bajo la misma licencia AGPL-3.0.
        </li>
        <li>
          Para uso comercial en despliegues privados o propietarios sin las obligaciones de copyleft
          de la AGPL-3.0, existen opciones de licenciamiento alternativo (consulta{' '}
          <Link
            href="https://github.com/OsmarGHz/Que-Horario-Elijo-Web/blob/main/COPYRIGHT.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            COPYRIGHT.md
          </Link>{' '}
          o escribe al correo de contacto).
        </li>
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
        Para preguntas sobre estos términos:<br />
        <strong>Email:</strong> contacto-que-horario-elijo@googlegroups.com<br />
        <strong>GitHub:</strong> github.com/OsmarGHz
      </Typography>
      <NavigationButtons onVolverInicio={onVolverInicio} />
    </Box>
  );
}

export default TermsOfServiceScreen;
