import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './Redux/store';

interface PublicRouteProps {
    children: React.ReactNode;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
    const authState = useSelector((state: RootState) => (state as any).auth || (state as any).authReducer);
    const token = authState?.token;
    const localToken = localStorage.getItem("loto90_token");

    // Si l'utilisateur a un token, on le redirige directement vers l'accueil
    if (token || localToken) {
        return <Navigate to="/accueil" replace />;
    }

    return <>{children}</>;
};