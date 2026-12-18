import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { approveDriverDisconnect, rejectDriverDisconnect } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { ADMIN_MENU_ITEMS } from '../config/menuItems';
import { userHasPermission } from '../utils/permissions';
import { ULEAM_HORIZONTAL_LOGO, ULEAM_LOGO_ALT_TEXT } from '../assets/branding/brandingAssets';

const MANAGE_DISCONNECTS_PERMISSION = 'manage_disconnects';
const ADMIN_NOTIFICATIONS_CHANNEL = 'admin.notifications';
const DISCONNECT_REQUESTED_EVENT = '.driver.disconnect.requested';
const DISCONNECT_TOAST_LIFE_MS = 15000;

export default function AdminLayout() {
  const { user, echo, logout } = useAuth();
  const navigate = useNavigate();
  const [isManagementOpen, setIsManagementOpen] = useState(true);
  const toast = useRef(null);

  async function handleApproveDisconnect(driverId) {
    try {
      await approveDriverDisconnect(driverId);
      window.dispatchEvent(new CustomEvent('disconnect-request-updated', {
        detail: { driverId, status: 'approved' },
      }));
      toast.current?.clear();
      toast.current?.show({ severity: 'success', summary: 'Aprobado', detail: 'Conductor desconectado exitosamente.', life: 3000 });
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'No se pudo aprobar la desconexión.', life: 3000 });
    }
  }

  async function handleRejectDisconnect(driverId) {
    try {
      await rejectDriverDisconnect(driverId);
      window.dispatchEvent(new CustomEvent('disconnect-request-updated', {
        detail: { driverId, status: 'rejected' },
      }));
      toast.current?.clear();
      toast.current?.show({ severity: 'info', summary: 'Rechazado', detail: 'Desconexión rechazada.', life: 3000 });
    } catch (err) {
      console.error(err);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'No se pudo rechazar la desconexión.', life: 3000 });
    }
  }

  useEffect(() => {
    if (!echo || !userHasPermission(user, MANAGE_DISCONNECTS_PERMISSION)) return undefined;

    const channel = echo.private(ADMIN_NOTIFICATIONS_CHANNEL);
    const handleDisconnectRequested = (data) => {
      // data: { driverId, driverName, reason }
      toast.current?.show({
        severity: 'warn',
        summary: `Desconexión Solicitada`,
        detail: (
          <div>
            <p><strong>{data.driverName}</strong> ha solicitado desconectarse.</p>
            <p>Motivo: {data.reason}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Button size="small" label="Aprobar" severity="success" onClick={() => handleApproveDisconnect(data.driverId)} />
              <Button size="small" label="Rechazar" severity="danger" outlined onClick={() => handleRejectDisconnect(data.driverId)} />
            </div>
          </div>
        ),
        life: DISCONNECT_TOAST_LIFE_MS,
      });
    };
    channel.listen(DISCONNECT_REQUESTED_EVENT, handleDisconnectRequested);

    // The channel is shared with the dashboard page, so only this listener is removed.
    return () => channel.stopListening(DISCONNECT_REQUESTED_EVENT, handleDisconnectRequested);
  }, [echo, user]);

  useEffect(() => {
    const clearDisconnectNotification = () => {
      toast.current?.clear();
    };

    window.addEventListener(
      'disconnect-notification-dismissed',
      clearDisconnectNotification,
    );

    return () => {
      window.removeEventListener(
        'disconnect-notification-dismissed',
        clearDisconnectNotification,
      );
    };
  }, []);

  const onLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const hasPermission = (permissionName) => userHasPermission(user, permissionName);

  return (
    <div className="admin-shell">
      <Toast ref={toast} position="top-right" />
      <aside className="sidebar">
        <Link to="/" className="brand">
          <img src={ULEAM_HORIZONTAL_LOGO} alt={ULEAM_LOGO_ALT_TEXT} className="sidebar-institution-logo" />
        </Link>

        <nav className="menu">
          {ADMIN_MENU_ITEMS.map((item, idx) => {
            if (item.permission && !hasPermission(item.permission)) {
              return null;
            }

            if (item.section) {
              const isCollapsible = item.collapsible;
              if (isCollapsible) {
                return (
                  <div 
                    key={`sec-${idx}`} 
                    onClick={() => setIsManagementOpen(!isManagementOpen)}
                    style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: 800, 
                      color: 'var(--primary-main)', 
                      letterSpacing: '1.2px', 
                      textTransform: 'uppercase',
                      marginTop: '0.6rem',
                      marginBottom: '0.2rem',
                      paddingLeft: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    <span>{item.section}</span>
                    <i className={isManagementOpen ? "pi pi-chevron-down" : "pi pi-chevron-right"} style={{ fontSize: '0.7rem', color: 'var(--primary-light)' }} />
                  </div>
                );
              }

              return (
                <div 
                  key={`sec-${idx}`} 
                  style={{ 
                    fontSize: '0.7rem', 
                    fontWeight: 800, 
                    color: 'var(--text-tertiary)', 
                    letterSpacing: '1.2px', 
                    textTransform: 'uppercase',
                    marginTop: idx > 0 ? '0.6rem' : '0',
                    marginBottom: '0.2rem',
                    paddingLeft: '0.85rem'
                  }}
                >
                  {item.section}
                </div>
              );
            }

            if (item.nested && !isManagementOpen) {
              return null;
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `menu-item ${isActive ? 'active' : ''} ${item.nested ? 'nested' : ''}`}
              >
                <i className={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="content-area">
        <header className="topbar">
          <div className="top-actions">
            <Avatar label={(user?.name || 'A').slice(0, 1).toUpperCase()} shape="circle" />
            <Button label="Salir" icon="pi pi-sign-out" severity="danger" text onClick={onLogout} />
          </div>
        </header>

        <section className="page-slot">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
