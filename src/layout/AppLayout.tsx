
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import MainHeader from '../pages/MainHeader';

export default function AppLayout() {

    const handleOpenDeposit = () => {
        if (window.Android?.ouvrirApplicationNative) {
            window.Android.ouvrirApplicationNative();
        } else {
            console.warn("Application Kotlin non disponible");
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#0b0f19',
                color: '#f8fafc'
            }}
        >
            <MainHeader
                onOpenProfile={() => console.log("Ouvrir profil")}
                onOpenDeposit={handleOpenDeposit}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}
