import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { useState, useEffect } from 'react';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Skeleton from '@mui/material/Skeleton';

import { API_URL } from '../utils/api.js';

const CURRENT_VERSION = '1.1.3';

function InicioScreen({ onComenzarClick, onProbarEjemploClick, onImportarJSONClick, onPrivacyClick, onTermsClick, onChangelogClick }) {
  const [totalExports, setTotalExports] = useState(0);
  const [statsEnabled, setStatsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasNewVersion, setHasNewVersion] = useState(false);

  useEffect(() => {
    // Obtener el contador al cargar la pantalla
    fetch(`${API_URL}/stats/exports`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          if (data.enabled === false) {
            setStatsEnabled(false);
          } else {
            setTotalExports(data.total_exports);
          }
        }
      })
      .catch(err => console.error('Error obteniendo stats:', err))
      .finally(() => setLoading(false));

    // Verificar si hay nueva versión
    const lastSeenVersion = localStorage.getItem('lastSeenVersion');
    if (lastSeenVersion !== CURRENT_VERSION) {
      setHasNewVersion(true);
    }
  }, []);

  // Handler para abrir changelog y marcar como visto
  const handleChangelogClick = () => {
    localStorage.setItem('lastSeenVersion', CURRENT_VERSION);
    setHasNewVersion(false);
    onChangelogClick();
  };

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
        ¿Qué Horario Elijo?
      </Typography>

      {/* Badge de versión clickable - Estilo Píldora */}
      <Box
        component="button"
        onClick={handleChangelogClick}
        sx={{
          appearance: 'none',
          border: '1px solid rgba(30,60,114,0.12)',
          bgcolor: 'rgba(30,60,114,0.06)',
          px: 2,
          py: 0.5,
          borderRadius: 50,
          color: '#1e3c72',
          fontSize: '0.85rem',
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          position: 'relative',
          '&:hover': {
            bgcolor: 'rgba(30,60,114,0.1)',
            borderColor: 'rgba(30,60,114,0.2)',
            transform: 'translateY(-1px)',
            boxShadow: '0 2px 8px rgba(30,60,114,0.1)'
          }
        }}
      >
        {hasNewVersion && (
          <Box
            sx={{
              position: 'absolute',
              top: -4,
              right: -4,
              width: 12,
              height: 12,
              bgcolor: '#f44336',
              borderRadius: '50%',
              border: '2px solid white',
              animation: 'pulse 2s infinite',
              '@keyframes pulse': {
                '0%, 100%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.2)' }
              }
            }}
          />
        )}
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.8rem', fontWeight: 500 }}>
          {hasNewVersion ? 'Novedades en la versión ' : 'Versión '}{CURRENT_VERSION}
        </Typography>
      </Box>

      {/* <Typography variant="h6" component="h2" sx={{ opacity: 0.8, color: '#1e293b' }}>
        Tu asistente de horarios universitario
      </Typography> */}

      <Typography variant="body1" component="h3" sx={{ opacity: 0.7, color: '#1e293b', fontSize: '0.95rem', maxWidth: '400px' }}>
        Crea combinaciones de materias, descarga horarios y expórtalos a Excel o Google Calendar en pocos pasos.
      </Typography>

      {/* Contador de exportaciones (visible cuando Supabase está activo) */}
      {statsEnabled && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            px: 4,
            py: 2,
            borderRadius: 4,
            bgcolor: 'rgba(30,60,114,0.06)',
            border: '2px solid rgba(30,60,114,0.12)',
            minWidth: '200px',
            transition: 'all 0.3s ease',
            '&:hover': {
              bgcolor: 'rgba(30,60,114,0.1)',
              borderColor: 'rgba(30,60,114,0.2)',
              transform: 'translateY(-2px)',
              boxShadow: '0 4px 12px rgba(30,60,114,0.15)'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUpIcon sx={{ color: '#1e3c72', fontSize: '1.3rem' }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72', lineHeight: 1 }}>
              {loading ? (
                <Skeleton
                  variant="text"
                  width={60}
                  sx={{ bgcolor: 'rgba(30,60,114,0.1)', display: 'inline-block' }}
                />
              ) : (
                totalExports.toLocaleString()
              )}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.8rem', fontWeight: 500 }}>
            horarios exportados
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1, width: '100%', maxWidth: 400 }}>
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

        {onProbarEjemploClick && (
          <Button
            variant="outlined"
            size="large"
            onClick={onProbarEjemploClick}
            startIcon={<PlayArrowIcon />}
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
            Probar con materias de ejemplo
          </Button>
        )}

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