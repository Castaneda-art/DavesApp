import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  DollarSign, 
  Users, 
  Scissors, 
  ShoppingBag, 
  LogOut, 
  Calendar, 
  UserPlus, 
  Menu, 
  X, 
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const role = localStorage.getItem('salon_role') || 'ADMINISTRADORA';
  const userName = localStorage.getItem('salon_name') || 'Usuario';

  // Cerrar menu movil cuando cambia la ruta
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems = [
    { name: 'Inicio', path: '/', icon: Home, roles: ['ADMINISTRADORA'], shortName: 'Inicio' },
    { name: 'Caja y Finanzas', path: '/caja', icon: DollarSign, roles: ['ADMINISTRADORA'], shortName: 'Caja' },
    { name: 'Directorio Clientes', path: '/clientes', icon: Users, roles: ['ADMINISTRADORA'], shortName: 'Clientes' },
    { name: 'Agenda del Día', path: '/agenda', icon: Calendar, roles: ['ADMINISTRADORA'], shortName: 'Agenda' },
    { name: 'Vitrina e Inventario', path: '/vitrina', icon: ShoppingBag, roles: ['ADMINISTRADORA'], shortName: 'Vitrina' },
    { name: 'Equipo Colaboradoras', path: '/colaboradoras-admin', icon: UserPlus, roles: ['ADMINISTRADORA'], shortName: 'Equipo' },
    { name: 'Panel Colaboradora', path: '/colaboradora', icon: Scissors, roles: ['ADMINISTRADORA', 'COLABORADORA'], shortName: 'Colab' },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(role));

  // Items prioritarios para la barra de navegacion inferior en movil (max 4 + menu)
  const mobileBottomItems = role === 'ADMINISTRADORA' 
    ? [
        { name: 'Inicio', path: '/', icon: Home },
        { name: 'Caja', path: '/caja', icon: DollarSign },
        { name: 'Agenda', path: '/agenda', icon: Calendar },
        { name: 'Clientes', path: '/clientes', icon: Users },
      ]
    : [
        { name: 'Mi Panel', path: '/colaboradora', icon: Scissors },
      ];

  const handleLogout = () => {
    localStorage.removeItem('salon_token');
    localStorage.removeItem('salon_role');
    localStorage.removeItem('salon_name');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#150E08] text-gray-100 flex flex-col md:flex-row antialiased">
      
      {/* HEADER SUPERIOR MOVIL (SOLO MOVIL) */}
      <header className="md:hidden sticky top-0 z-30 bg-[#150E08]/90 backdrop-blur-md border-b border-[#3A2A1E] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#E29547]/20 border border-[#E29547]/40 flex items-center justify-center text-[#E29547]">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide leading-tight">DavesApp</h1>
            <span className="text-[10px] font-semibold text-[#E29547] uppercase tracking-wider block">
              {role === 'ADMINISTRADORA' ? 'Administración' : 'Colaboradora'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/publico"
            target="_blank"
            className="text-xs bg-[#2C1E16] hover:bg-[#3A2A1E] text-white/80 border border-[#3A2A1E] px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors active:scale-95"
            title="Abrir portal de clientes"
          >
            <ExternalLink className="w-4 h-4 text-[#E29547] shrink-0" />
            <span className="hidden sm:inline">Kiosko</span>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-[#2C1E16] border border-[#3A2A1E] text-white hover:border-[#E29547]/50 active:scale-95 transition-all"
            aria-label="Menú principal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#E29547]" /> : <Menu className="w-5 h-5 text-white" />}
          </button>
        </div>
      </header>

      {/* OVERLAY DEL MENÚ LATERAL MÓVIL */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 md:hidden animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div 
            className="w-72 max-w-[85vw] bg-[#1A120D] border-r border-[#3A2A1E] h-full flex flex-col p-5 shadow-2xl overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header del drawer */}
            <div className="flex items-center justify-between pb-4 border-b border-[#3A2A1E]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E29547]/20 border border-[#E29547]/40 flex items-center justify-center text-[#E29547]">
                  <Scissors className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-tight">DavesApp</h2>
                  <p className="text-xs text-white/60">Menú de gestión</p>
                </div>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-white/60 hover:text-white rounded-lg hover:bg-[#2C1E16]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha usuario */}
            <div className="my-4 p-3 bg-[#2C1E16] rounded-xl border border-[#3A2A1E] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#E29547] text-white font-bold flex items-center justify-center text-sm shadow">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">{userName}</p>
                <span className="text-[10px] text-[#E29547] font-semibold uppercase tracking-wider block">
                  {role}
                </span>
              </div>
            </div>

            {/* Lista navegación móvil */}
            <nav className="flex-1 space-y-1.5">
              <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider px-2 mb-2">
                Navegación
              </p>
              {filteredNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                      isActive 
                        ? 'bg-[#E29547] text-white shadow-md shadow-[#E29547]/25 font-bold' 
                        : 'text-white/80 hover:bg-[#2C1E16] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#E29547]'}`} />
                      <span>{item.name}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 opacity-40 ${isActive ? 'opacity-90' : ''}`} />
                  </Link>
                );
              })}

              <div className="pt-4 mt-4 border-t border-[#3A2A1E]">
                <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider px-2 mb-2">
                  Accesos Públicos
                </p>
                <Link
                  to="/publico"
                  target="_blank"
                  className="flex items-center justify-between p-3 rounded-xl text-sm text-white/80 hover:bg-[#2C1E16] hover:text-white transition-all"
                >
                  <div className="flex items-center gap-3">
                    <ExternalLink className="w-4 h-4 text-[#E29547]" />
                    <span>Portal Cliente (Kiosko)</span>
                  </div>
                  <span className="text-[10px] bg-[#E29547]/20 text-[#E29547] px-2 py-0.5 rounded-full font-semibold">
                    Ver
                  </span>
                </Link>
              </div>
            </nav>

            {/* Logout botón */}
            <div className="pt-4 border-t border-[#3A2A1E]">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2.5 p-3 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all font-semibold text-sm active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR ESCRITORIO (md y superior) */}
      <aside className="hidden md:flex md:w-64 lg:w-72 bg-[#1A120D] border-r border-[#3A2A1E] flex-col shrink-0 h-screen sticky top-0 shadow-2xl">
        {/* Brand */}
        <div className="p-6 border-b border-[#3A2A1E]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E29547]/20 border border-[#E29547]/40 flex items-center justify-center text-[#E29547] shadow-inner">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide flex items-center gap-1.5">
                DavesApp
                <Sparkles className="w-4 h-4 text-[#E29547] shrink-0" />
              </h1>
              <p className="text-xs text-white/60 font-medium">Gestión de Peluquería</p>
            </div>
          </div>
        </div>

        {/* User Card */}
        <div className="px-5 py-4 border-b border-[#3A2A1E]/40">
          <div className="p-3 bg-[#2C1E16] rounded-xl border border-[#3A2A1E] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E29547] to-[#B36B24] text-white font-bold flex items-center justify-center text-sm shadow">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{userName}</p>
              <span className="text-[11px] text-[#E29547] font-semibold uppercase tracking-wider block">
                {role}
              </span>
            </div>
          </div>
        </div>
        
        {/* Navigation list */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-2">
            Menú Principal
          </p>
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            const IconComponent = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                  isActive 
                    ? 'bg-[#E29547] text-white shadow-lg shadow-[#E29547]/20 font-bold' 
                    : 'text-white/70 hover:bg-[#2C1E16] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-[#E29547]'}`} />
                  <span>{item.name}</span>
                </div>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#3A2A1E]">
            <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider px-3 mb-2">
              Kiosko Público
            </p>
            <Link
              to="/publico"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs text-white/70 hover:bg-[#2C1E16] hover:text-white transition-all border border-dashed border-[#3A2A1E]"
            >
              <div className="flex items-center gap-2.5">
                <ExternalLink className="w-4 h-4 text-[#E29547] shrink-0" />
                <span>Vista Cliente</span>
              </div>
              <span className="text-[10px] bg-[#E29547]/20 text-[#E29547] px-2 py-0.5 rounded font-semibold">
                Abrir
              </span>
            </Link>
          </div>
        </nav>

        {/* Footer logout */}
        <div className="p-4 border-t border-[#3A2A1E] bg-[#150E08]/50">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 p-3 rounded-xl text-red-400 bg-red-500/5 hover:bg-red-500/15 border border-red-500/20 transition-all duration-200 font-semibold text-sm active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 min-w-0 overflow-y-auto bg-[#150E08] text-gray-100 pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* BARRA DE NAVEGACIÓN INFERIOR MÓVIL (THUMB ZONE) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1A120D]/95 backdrop-blur-lg border-t border-[#3A2A1E] px-2 py-1.5 flex items-center justify-around shadow-[0_-8px_20px_rgba(0,0,0,0.5)]">
        {mobileBottomItems.map((item) => {
          const isActive = location.pathname === item.path;
          const IconComponent = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all ${
                isActive 
                  ? 'text-[#E29547] scale-105 font-bold' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-[#E29547]/15' : ''}`}>
                <IconComponent className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-0.5 font-medium leading-none">{item.name}</span>
            </Link>
          );
        })}

        {/* Botón "Más" para abrir drawer con todas las opciones */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all ${
            mobileMenuOpen ? 'text-[#E29547] scale-105' : 'text-white/60 hover:text-white'
          }`}
          aria-label="Más opciones"
        >
          <div className="p-1 rounded-lg">
            <Menu className="w-5 h-5" />
          </div>
          <span className="text-[10px] mt-0.5 font-medium leading-none">Más</span>
        </button>
      </nav>

    </div>
  );
}
