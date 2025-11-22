// src/App.jsx
import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';

// --- (Importaríamos nuestras pantallas aquí) ---
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen';


function App() {
    const [screen, setScreen] = useState('inicio');

    return (
        <>
            {/* 1. LA NAVBAR (Layout Principal) */}
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6">¿Que Horario Elijo?</Typography>
                </Toolbar>
            </AppBar>

            {/* 2. EL CONTENEDOR DE PANTALLAS (Layout Principal) */}
            <Container maxWidth="md" sx={{ mt: 4 }}>

                {/* 3. EL MANEJADOR DE PANTALLAS (Lógica) */}
                {screen === 'inicio' && (
                    <InicioScreen onComenzarClick={() => setScreen('importar')} />
                )}

                {screen === 'importar' && <ImportarPDFScreen />}

            </Container>
        </>
    );
}

export default App;