import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // Importamos nuestro componente principal
import CssBaseline from '@mui/material/CssBaseline';
import './index.css'; // Importamos los estilos globales

// Buscamos el <div> con id="root" en tu index.html
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);

// Renderizamos la aplicación
root.render(
    <React.StrictMode>
        <CssBaseline /> {/* Activa el reseteo de estilos de MUI */}
        <App />         {/* Este es el componente que vamos a crear */}
    </React.StrictMode>
);