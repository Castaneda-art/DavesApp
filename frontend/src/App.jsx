import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Layout from './components/Layout';

// Carga diferida (Code Splitting / Lazy Loading) para optimización de bundle
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Caja = lazy(() => import('./pages/Caja'));
const Clientes = lazy(() => import('./pages/Clientes'));
const Colaboradora = lazy(() => import('./pages/Colaboradora'));
const Vitrina = lazy(() => import('./pages/Vitrina'));
const Agenda = lazy(() => import('./pages/Agenda'));
const Login = lazy(() => import('./pages/Login'));
const VistaCliente = lazy(() => import('./pages/VistaCliente'));
const ColaboradorasAdmin = lazy(() => import('./pages/ColaboradorasAdmin'));

const PageLoader = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3">
    <Loader2 className="w-8 h-8 text-[#E29547] animate-spin" />
    <span className="text-xs text-stone-400 font-medium tracking-wide">Cargando módulo...</span>
  </div>
);

// Componente para proteger las rutas administrativas
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('salon_token');
  const role = localStorage.getItem('salon_role');
  
  if (!token) {
    // Si no hay token en LocalStorage, redirigimos a la pantalla de login
    return <Navigate to="/login" replace />;
  }

  // Si hay roles permitidos y el rol actual no está en la lista
  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'COLABORADORA') {
      return <Navigate to="/colaboradora" replace />;
    }
    return <Navigate to="/" replace />;
  }
  
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/publico" element={<VistaCliente />} />
          <Route path="/cliente" element={<VistaCliente />} />
          
          {/* Rutas Protegidas (Requieren autenticación) */}
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><Dashboard /></ProtectedRoute>} />
            <Route path="caja" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><Caja /></ProtectedRoute>} />
            <Route path="clientes" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><Clientes /></ProtectedRoute>} />
            <Route path="colaboradoras-admin" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><ColaboradorasAdmin /></ProtectedRoute>} />
            <Route path="colaboradora" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA', 'COLABORADORA']}><Colaboradora /></ProtectedRoute>} />
            <Route path="vitrina" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><Vitrina /></ProtectedRoute>} />
            <Route path="agenda" element={<ProtectedRoute allowedRoles={['ADMINISTRADORA']}><Agenda /></ProtectedRoute>} />
          </Route>

          {/* Catch-all para redirigir a una ruta válida */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
