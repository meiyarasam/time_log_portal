import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div>Loading...</div>; // TODO: Spinner
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check if shift is selected (if user is logged in but hasn't selected shift, maybe redirect?)
    // But for now, we just ensure they are logged in.
    // If we want to force shift selection, we can modify this.
    // E.g.
    /*
    if (!user.shift && location.pathname !== '/shift-selection') {
         return <Navigate to="/shift-selection" replace />;
    }
    */

    return children;
};

export default ProtectedRoute;
