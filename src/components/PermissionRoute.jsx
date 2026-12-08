import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import { userHasPermission, findFirstAllowedRoute, DASHBOARD_ROUTE } from '../utils/permissions';

export default function PermissionRoute({ permission, children }) {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return null; 
  }

  if (!userHasPermission(user, permission)) {
    // Sin acceso al dashboard, "/" lleva a la primera pantalla que el usuario sí puede ver.
    if (location.pathname === DASHBOARD_ROUTE) {
      const firstAllowedRoute = findFirstAllowedRoute(user);
      if (firstAllowedRoute) return <Navigate to={firstAllowedRoute} replace />;
    }

    const isStuckAtRoot = location.pathname === DASHBOARD_ROUTE;
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Card style={{ width: '400px', textAlign: 'center', borderRadius: '1rem', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <i className="pi pi-lock" style={{ fontSize: '3rem', color: 'var(--text-tertiary)', marginBottom: '1rem' }}></i>
          <h2 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)' }}>Acceso Denegado</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            No tienes los permisos necesarios para visualizar este módulo.
          </p>
          {isStuckAtRoot ? (
            <Button label="Cerrar sesión" icon="pi pi-sign-out" onClick={logout} />
          ) : (
            <Button label="Regresar" icon="pi pi-arrow-left" onClick={() => navigate(-1)} />
          )}
        </Card>
      </div>
    );
  }

  return children;
}
