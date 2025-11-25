import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import logoQHE from '../assets/QHE.png';

function Logo({ onClick }) {
  return (
    <Box sx={{ position: 'absolute', top: 24, left: 24, zIndex: 10 }}>
      <Button 
        onClick={onClick} 
        sx={{ 
          textTransform: 'none',
          padding: 0,
          minWidth: 'auto',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2 }
        }}
      >
        <img 
          src={logoQHE} 
          alt="QHE Logo" 
          style={{ 
            height: '48px',
            width: 'auto',
            display: 'block'
          }} 
        />
      </Button>
    </Box>
  );
}

export default Logo;