import Paper from '@mui/material/Paper';
import { motion } from 'framer-motion';

// Aceptamos 'sx' y '...props' para poder pasarle estilos y configuraciones desde fuera
function GlassCard({ children, sx, ...props }) {
  return (
    <Paper
      component={motion.div}
      layout
      elevation={0}
      {...props} // Pasamos cualquier otra propiedad (como onClick, etc.)
      sx={{
        // --- ESTILOS BASE (Los que siempre quieres) ---
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        minHeight: '200px',
        borderRadius: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.65)',
        willChange: 'transform', /* Obliga al celular a usar la GPU para esta tarjeta */
        //backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.9)',
        boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.1)',

        // --- ESTILOS DINÁMICOS ---
        // Aquí combinamos los estilos base con los que nos manden (como el ancho)
        ...sx
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {children}
    </Paper>
  );
}

export default GlassCard;