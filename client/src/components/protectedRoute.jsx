import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getLoggedUser } from './../apiCalls/users';
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";

function ProtectedRoute({ children }) {
    const dispatch = useDispatch();
    const [isAuthenticated, setIsAuthenticated] = useState(() =>
        localStorage.getItem('token') ? null : false
    );

    useEffect(() => {
        let isActive = true;

        const verifySession = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setIsAuthenticated(false);
                return;
            }

            try {
                const profile = await getLoggedUser();
                if (!profile?.user) {
                    throw new Error('Session is not valid');
                }

                if (!isActive) return;

                dispatch(setUser(profile.user));
                setIsAuthenticated(true);
            } catch (error) {
                if (!isActive) return;
                if (error.response?.status === 401) {
                    localStorage.removeItem('token');
                }
                dispatch(setUser(null));
                setIsAuthenticated(false);
            }
        };

        verifySession();
        return () => {
            isActive = false;
        };
    }, [dispatch]);

    if (isAuthenticated === null) {
        return null;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default ProtectedRoute;