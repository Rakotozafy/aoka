import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from './Redux/store';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const authState = useSelector((state: RootState) => (state as any).auth || (state as any).authReducer);
    const token = authState?.token;
    const localToken = localStorage.getItem("loto90_token");

    if (!token && !localToken) {
        return <Navigate to="/connexion" replace />;
    }

    return <>{children}</>;
};