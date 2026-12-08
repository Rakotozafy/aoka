import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import MainHeader from '../pages/MainHeader'; // Ajustez le chemin selon l'emplacement de votre MainHeader

export default function AppLayout() {
    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#0b0f19', color: '#f8fafc' }}>
            {/* L'en-tête principal affiché sur toutes les pages connectées */}
            <MainHeader
                onOpenProfile={() => console.log("Ouvrir profil")}
                onOpenDeposit={() => console.log("Ouvrir dépôt")}
            />

            {/* Le contenu de la page active s'affichera ici dynamiquement */}
            <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Outlet />
            </Box>
        </Box>
    );
}