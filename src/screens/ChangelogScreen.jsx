// src/screens/ChangelogScreen.jsx
import Box from '@mui/material/Box';
import ReactMarkdown from 'react-markdown';
import changelogContent from '../../public/CHANGELOG.md?raw';
import NavigationButtons from '../components/NavigationButtons';

function ChangelogScreen({ onVolverInicio }) {
    return (
        <Box
            sx={{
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
            }}
        >
            <Box
                sx={{
                    '& h1': {
                        color: '#1e3c72',
                        fontWeight: 'bold',
                        fontSize: { xs: '1.75rem', md: '2.25rem' },
                        mb: 2
                    },
                    '& h2': {
                        color: '#1e3c72',
                        fontWeight: 'bold',
                        fontSize: { xs: '1.25rem', md: '1.5rem' },
                        mt: 3,
                        mb: 1,
                        borderBottom: '2px solid rgba(30,60,114,0.2)',
                        pb: 1
                    },
                    '& h3': {
                        color: '#2a5298',
                        fontWeight: 'bold',
                        fontSize: { xs: '1rem', md: '1.1rem' },
                        mt: 2,
                        mb: 1
                    },
                    '& ul': {
                        pl: 3,
                        '& li': {
                            mb: 0.5
                        }
                    },
                    '& hr': {
                        border: 'none',
                        borderTop: '1px solid rgba(30,60,114,0.1)',
                        my: 3
                    },
                    '& a': {
                        color: '#1e3c72',
                        textDecoration: 'none',
                        '&:hover': {
                            textDecoration: 'underline'
                        }
                    },
                    '& p': {
                        color: '#1e293b',
                        lineHeight: 1.6
                    }
                }}
            >
                <ReactMarkdown>{changelogContent}</ReactMarkdown>
            </Box>
            <NavigationButtons onVolverInicio={onVolverInicio} />
        </Box>
    );
}

export default ChangelogScreen;
