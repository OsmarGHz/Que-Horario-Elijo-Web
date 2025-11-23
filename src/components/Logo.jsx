import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

function Logo({ onClick }) {
  return (
    <Box sx={{ position: 'absolute', top: 24, left: 24, zIndex: 10 }}>
      <Button 
        onClick={onClick} 
        sx={{ 
          textTransform: 'none', 
          color: '#1e3c72', 
          fontWeight: 'bold', 
          fontSize: '1.2rem', 
          letterSpacing: 1,
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
        }}
      >
        QueHorarioElijo
      </Button>
    </Box>
  );
}

export default Logo;