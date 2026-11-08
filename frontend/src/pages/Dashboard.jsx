import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  X, 
  Scissors, 
  ShoppingBag, 
  Calendar, 
  Clock, 
  CalendarX, 
  BarChart3, 
  PieChart as PieChartIcon,
  TrendingUp,
  Users,
  Sparkles,
  ArrowRight,
  Phone,
  Check
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export default function Dashboard() {
  const navigate = useNavigate();
  const [localStatus, setLocalStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const [ingresosHoy, setIngresosHoy] = useState(0);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [clientesAtendidos, setClientesAtendidos] = useState(0);
  const [ingresosServicios, setIngresosServicios] = useState(0);
  const [ingresosProductos, setIngresosProductos] = useState(0);
  const [clientWaiting, setClientWaiting] = useState(false);

  // Estados para graficas de Recharts (HU-13 / Requisito 4)
  const [statsData, setStatsData] = useState({ weeklyComparison: [], clientProportion: [] });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Meta Diaria Constante
  const META_DIARIA = 150000;

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const fetchStatus = async () => {
    try {
      const response = await fetch('https://davesapp.onrender.com/api/status');
      const result = await response.json();
      if (result.success && result.data && result.data.length > 0) {
        setLocalStatus(result.data[0]);
        setClientWaiting(result.data[0].clientWaiting ?? false);
      }
    } catch (error) {
      console.error('Error fetching local status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('https://davesapp.onrender.com/api/transactions');
      const result = await response.json();
      
      if (result.success && result.data) {
        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
        
        let totalHoy = 0;
        
        result.data.forEach(tx => {
          const txDate = new Date(tx.createdAt).getTime();
          const isAdmin = tx.performedBy && tx.performedBy.role === 'ADMINISTRADORA';
          
          if (txDate >= startOfToday && isAdmin) {
            if (tx.type === 'GASTO_LOCAL') {
              totalHoy -= Number(tx.amount);
            } else {
              totalHoy += Number(tx.amount);
            }
          }
        });
        
        setIngresosHoy(totalHoy);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const fetchDashboard = async () => {
    try {
      const response = await fetch('https://davesapp.onrender.com/api/dashboard');
      const result = await response.json();
      if (result.success) {
        setClientesAtendidos(result.clientesAtendidos);
        setIngresosServicios(result.ingresosServicios);
        setIngresosProductos(result.ingresosProductos);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const [isQuickCutting, setIsQuickCutting] = useState(false);
  const [isQuickSelling, setIsQuickSelling] = useState(false);
  
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [quickClientId, setQuickClientId] = useState('');
  const [quickProductId, setQuickProductId] = useState('');

  const fetchClients = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/clients');
      const result = await res.json();
      if (result.success) setClients(result.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/inventory');
      const result = await res.json();
      if (result.success) setProducts(result.data.filter(p => p.stock > 0));
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/appointments');
      const result = await res.json();
      if (result.success) {
        setAppointments(result.data.filter(a => a.status === 'PENDIENTE'));
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchStats = async () => {
    setIsLoadingStats(true);
    try {
      const res = await fetch('https://davesapp.onrender.com/api/dashboard/stats');
      const result = await res.json();
      if (result.success && result.data) {
        setStatsData(result.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchTransactions();
    fetchDashboard();
    fetchClients();
    fetchInventory();
    fetchAppointments();
    fetchStats();

    const pollingInterval = setInterval(() => {
      fetchStatus();
      fetchAppointments();
    }, 15000);
    return () => clearInterval(pollingInterval);
  }, []);

  const handleQuickCut = async () => {
    setIsQuickCutting(true);
    let payload = {};
    if (quickClientId) {
      payload = {
        type: 'CORTE',
        amount: 15000,
        clientCategory: 'HABITUAL',
        clientId: quickClientId,
        description: 'Corte rapido',
      };
    } else {
      payload = { 
        type: 'CORTE', 
        amount: 15000, 
        clientCategory: 'NUEVO', 
        clientName: 'Cliente de Paso', 
        description: 'Corte rapido', 
        seasonTag: 'Ninguna' 
      };
    }
    
    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      
      if (result.success) {
        await fetchTransactions();
        await fetchDashboard();
        await fetchStats();
        setQuickClientId('');
      }
    } catch (error) {
      console.error('Error in Quick Cut:', error);
    } finally {
      setIsQuickCutting(false);
    }
  };

  const handleQuickSale = async () => {
    if (!quickProductId) return;
    setIsQuickSelling(true);
    
    const product = products.find(p => p.id === quickProductId);
    if (!product) {
      setIsQuickSelling(false);
      return;
    }

    const payload = {
      type: 'VITRINA',
      amount: product.salePrice,
      clientCategory: 'NUEVO',
      clientName: 'Cliente de Paso',
      description: `Venta rapida de vitrina: ${product.name}`,
      productId: product.id
    };

    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      
      if (result.success) {
        await fetchTransactions();
        await fetchDashboard();
        await fetchInventory();
        await fetchStats();
        setQuickProductId('');
      }
    } catch (error) {
      console.error('Error in Quick Sale:', error);
    } finally {
      setIsQuickSelling(false);
    }
  };

  const handleClearAlert = async () => {
    try {
      const response = await fetch('https://davesapp.onrender.com/api/status/clear', { method: 'PUT' });
      const result = await response.json();
      if (result.success) {
        setClientWaiting(false);
      }
    } catch (error) {
      console.error('Error clearing alert:', error);
    }
  };

  const updateStatus = async (newStatus) => {
    if (!localStatus || !localStatus.id || isUpdating) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`https://davesapp.onrender.com/api/status/${localStatus.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setLocalStatus(result.data);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (statusStr) => {
    switch (statusStr?.toUpperCase()) {
      case 'LIBRE':
        return {
          bg: 'bg-green-500/15 border-green-500/30 text-green-400',
          dot: 'bg-green-400',
          label: 'Libre para corte'
        };
      case 'OCUPADO':
        return {
          bg: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400',
          dot: 'bg-yellow-400',
          label: 'Cliente en silla'
        };
      case 'ALMUERZO':
        return {
          bg: 'bg-red-500/15 border-red-500/30 text-red-400',
          dot: 'bg-red-400',
          label: 'En almuerzo'
        };
      default:
        return {
          bg: 'bg-gray-500/15 border-gray-500/30 text-gray-400',
          dot: 'bg-gray-400',
          label: 'Sin estado'
        };
    }
  };

  const statusBadge = getStatusBadge(localStatus?.status);
  const progressPercentage = Math.min(Math.max((ingresosHoy / META_DIARIA) * 100, 0), 100);

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* BANNER DE TIMBRE VIRTUAL (ALERTA PRIORITARIA) */}
      {clientWaiting && (
        <div className="bg-gradient-to-r from-[#E29547]/25 via-[#2C1E16] to-[#E29547]/20 border-2 border-[#E29547] rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-pulse">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#E29547] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#E29547]/40">
              <Bell className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <p className="font-bold text-white text-base sm:text-lg leading-tight">
                Cliente tocando el timbre
              </p>
              <p className="text-[#E29547] text-xs sm:text-sm mt-0.5 font-medium">
                Hay alguien esperando ser atendido en la entrada.
              </p>
            </div>
          </div>
          <button
            onClick={handleClearAlert}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-5 py-3 rounded-xl text-sm font-bold transition-all shadow-md active:scale-95 shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Atender / Descartar</span>
          </button>
        </div>
      )}

      {/* ENCABEZADO PRINCIPAL Y ESTADO DEL LOCAL */}
      <section className="bg-[#2C1E16] rounded-2xl border border-[#3A2A1E] p-4 sm:p-6 shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Panel de Administracion
            </span>
            <span className="text-white/30 text-xs">|</span>
            <span className="text-white/50 text-xs">
              {new Date().toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Resumen Operativo
          </h2>
          <p className="text-white/60 text-xs sm:text-sm mt-0.5">
            Control de caja, cortes de paso y disponibilidad del salon.
          </p>
        </div>

        {/* SEMAFORO Y SELECTOR DE ESTADO MOVIL / ESCRITORIO */}
        <div className="w-full lg:w-auto bg-[#1A120D] p-3 sm:p-3.5 rounded-xl border border-[#3A2A1E] flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
              Disponibilidad:
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${statusBadge.bg}`}>
              <span className={`w-2 h-2 rounded-full ${statusBadge.dot} animate-ping`} />
              <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
              <span className="uppercase">{localStatus?.status || 'Conectando'}</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-full">
            <button
              onClick={() => updateStatus('LIBRE')}
              disabled={isUpdating || !localStatus}
              className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${
                localStatus?.status === 'LIBRE'
                  ? 'bg-green-500 text-white border-green-400 shadow-md shadow-green-500/20'
                  : 'bg-[#2C1E16] text-green-400/80 border-green-500/20 hover:bg-green-500/10'
              }`}
            >
              Libre
            </button>
            <button
              onClick={() => updateStatus('OCUPADO')}
              disabled={isUpdating || !localStatus}
              className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${
                localStatus?.status === 'OCUPADO'
                  ? 'bg-yellow-500 text-black border-yellow-400 shadow-md shadow-yellow-500/20'
                  : 'bg-[#2C1E16] text-yellow-400/80 border-yellow-500/20 hover:bg-yellow-500/10'
              }`}
            >
              Ocupado
            </button>
            <button
              onClick={() => updateStatus('ALMUERZO')}
              disabled={isUpdating || !localStatus}
              className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all active:scale-95 ${
                localStatus?.status === 'ALMUERZO'
                  ? 'bg-red-500 text-white border-red-400 shadow-md shadow-red-500/20'
                  : 'bg-[#2C1E16] text-red-400/80 border-red-500/20 hover:bg-red-500/10'
              }`}
            >
              Almuerzo
            </button>
          </div>
        </div>
      </section>

      {/* ACCIONES RAPIDAS (CORTE 1-TAP Y VENTA VITRINA) - MAXIMA PRIORIDAD MOVIL */}
      <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 transition-colors hover:border-[#E29547]/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 flex items-center justify-center text-[#E29547]">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Acciones Rapidas 1-Tap</h3>
              <p className="text-xs text-white/50">Cobro de corte al instante y venta directa de mostrador</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Bloque 1: Corte Rapido ($15.000) */}
          <div className="bg-[#1A120D] p-4 rounded-xl border border-[#3A2A1E] flex flex-col justify-between gap-3">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-semibold text-white/80">Corte Tradicional</span>
                <span className="text-xs font-bold text-[#E29547] bg-[#E29547]/15 px-2 py-0.5 rounded">
                  $15.000 COP
                </span>
              </div>
              <select
                value={quickClientId}
                onChange={(e) => setQuickClientId(e.target.value)}
                className="bg-[#2C1E16] text-white text-xs sm:text-sm p-3 rounded-lg w-full border border-[#3A2A1E] focus:outline-none focus:ring-2 focus:ring-[#E29547]/70"
              >
                <option value="">Cliente de Paso (Anonimo)</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.visitCount || 1} visitas)</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleQuickCut}
              disabled={isQuickCutting}
              className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all shadow-md shadow-[#E29547]/20 active:scale-95 disabled:opacity-50 text-sm sm:text-base"
            >
              <Scissors className="w-5 h-5 shrink-0" />
              <span>{isQuickCutting ? 'Registrando cobro...' : 'Cobrar Corte Rapido ($15.000)'}</span>
            </button>
          </div>

          {/* Bloque 2: Venta Rapida de Vitrina */}
          <div className="bg-[#1A120D] p-4 rounded-xl border border-[#3A2A1E] flex flex-col justify-between gap-3">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-semibold text-white/80">Venta de Mostrador</span>
                <span className="text-xs text-white/50">{products.length} productos con stock</span>
              </div>
              <select
                value={quickProductId}
                onChange={(e) => setQuickProductId(e.target.value)}
                className="bg-[#2C1E16] text-white text-xs sm:text-sm p-3 rounded-lg w-full border border-[#3A2A1E] focus:outline-none focus:ring-2 focus:ring-[#E29547]/70"
              >
                <option value="">Seleccionar articulo de vitrina...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {formatCOP(p.salePrice)} (Disp: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleQuickSale}
              disabled={!quickProductId || isQuickSelling}
              className="w-full bg-[#3A2A1E] hover:bg-[#4A3728] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all border border-[#E29547]/30 shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              <ShoppingBag className="w-5 h-5 text-[#E29547] shrink-0" />
              <span>{isQuickSelling ? 'Procesando salida...' : 'Confirmar Venta de Producto'}</span>
            </button>
          </div>

        </div>
      </section>

      {/* METRICAS PRINCIPALES (TARJETAS KPI) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Tarjeta 1: Ingresos de Hoy */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-[#E29547]/50">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Ingresos de Hoy
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            {isLoadingTransactions ? (
              <p className="text-2xl font-bold text-white/40 my-3">Cargando...</p>
            ) : (
              <>
                <p className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${ingresosHoy < 0 ? 'text-red-400' : 'text-[#E29547]'}`}>
                  {formatCOP(ingresosHoy)}
                </p>

                <div className="flex items-center gap-2 text-xs text-white/60 mt-2">
                  <span>Cortes: <strong className="text-white/80">{formatCOP(ingresosServicios)}</strong></span>
                  <span className="text-[#3A2A1E]">|</span>
                  <span>Vitrina: <strong className="text-white/80">{formatCOP(ingresosProductos)}</strong></span>
                </div>

                {/* Barra de progreso de la meta */}
                <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E]">
                  <div className="flex justify-between items-center text-xs font-medium text-white/80 mb-1.5">
                    <span>Meta diaria ({formatCOP(META_DIARIA)})</span>
                    <span className="text-[#E29547] font-bold">{progressPercentage.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-[#2C1E16] rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[#E29547] to-[#F2A65A] h-2 rounded-full transition-all duration-1000 ease-out" 
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <button 
            onClick={() => navigate('/caja')}
            className="mt-4 w-full bg-[#1A120D] hover:bg-[#3A2A1E] text-white py-2.5 rounded-lg text-xs font-bold transition-all border border-[#3A2A1E] flex items-center justify-center gap-1.5"
          >
            <span>Ver Arqueo en Caja</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E29547]" />
          </button>
        </div>

        {/* Tarjeta 2: Clientes Atendidos */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-[#E29547]/50">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Clientes Atendidos
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <p className="text-4xl font-extrabold text-white mt-1">
              {clientesAtendidos}
            </p>
            <p className="text-xs text-white/50 mt-1">
              Servicios culminados durante la jornada de hoy.
            </p>

            <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E] flex items-center justify-between">
              <span className="text-xs text-white/70">Total en Directorio:</span>
              <span className="text-sm font-bold text-[#E29547]">{clients.length} clientes</span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/clientes')}
            className="mt-4 w-full bg-[#1A120D] hover:bg-[#3A2A1E] text-white py-2.5 rounded-lg text-xs font-bold transition-all border border-[#3A2A1E] flex items-center justify-center gap-1.5"
          >
            <span>Gestionar Directorio</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E29547]" />
          </button>
        </div>

        {/* Tarjeta 3: Citas Pendientes para Hoy */}
        <div className="sm:col-span-2 lg:col-span-1 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-[#E29547]/50">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                Citas Pendientes (Hoy)
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>

            <p className="text-4xl font-extrabold text-[#E29547] mt-1">
              {appointments.length}
            </p>
            <p className="text-xs text-white/50 mt-1">
              Reservas agendadas en cola de atencion.
            </p>

            <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E] flex items-center justify-between">
              <span className="text-xs text-white/70">Proxima llegada:</span>
              <span className="text-xs font-bold text-white">
                {appointments[0] ? `${appointments[0].expectedTime} - ${appointments[0].clientName}` : 'Sin citas en cola'}
              </span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/agenda')}
            className="mt-4 w-full bg-[#E29547] hover:bg-[#F2A65A] text-white py-2.5 rounded-lg text-xs font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
          >
            <span>Ver Agenda Completa</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </section>

      {/* PROXIMAS CITAS LISTADO RAPIDO */}
      {appointments.length > 0 && (
        <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E29547]" />
              Proximas Llegadas Agendadas
            </h3>
            <span className="text-xs bg-[#E29547]/20 text-[#E29547] font-semibold px-2 py-0.5 rounded-full">
              {appointments.length} pendientes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {appointments.slice(0, 3).map(appt => (
              <div 
                key={appt.id} 
                className="bg-[#1A120D] p-3.5 rounded-xl border border-[#3A2A1E] flex flex-col justify-between hover:border-[#E29547]/50 transition-colors"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-bold text-white text-sm truncate">{appt.clientName}</h4>
                    <span className="text-xs font-bold text-[#E29547] bg-[#E29547]/15 px-2 py-0.5 rounded shrink-0">
                      {appt.expectedTime}
                    </span>
                  </div>
                  {appt.phone && (
                    <a 
                      href={`tel:${appt.phone}`}
                      className="text-xs text-white/60 hover:text-[#E29547] flex items-center gap-1 mt-1.5 transition-colors"
                    >
                      <Phone className="w-3 h-3 text-[#E29547]" />
                      <span>{appt.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECCION DE GRAFICAS DE RENDIMIENTO (RECHARTS MOBILE-FIRST) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Grafica A: Ingresos Totales vs Gastos Operativos */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#E29547]" />
                Ingresos vs Gastos
              </h3>
              <span className="text-xs text-white/50">Ultimos 7 dias</span>
            </div>
            <p className="text-xs text-white/60 mt-0.5">
              Comparativa de facturacion neta vs salidas del negocio
            </p>
          </div>

          <div className="h-60 sm:h-72 w-full flex items-center justify-center">
            {isLoadingStats ? (
              <p className="text-white/40 text-xs">Cargando metricas semanales...</p>
            ) : !statsData.weeklyComparison || statsData.weeklyComparison.length === 0 || !statsData.weeklyComparison.some(d => d.ingresos > 0 || d.gastos > 0) ? (
              <div className="flex flex-col items-center justify-center p-6 text-center opacity-60 border border-dashed border-[#3A2A1E] rounded-xl w-full h-full">
                <BarChart3 className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-gray-400 text-xs">Sin movimientos en la ultima semana.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData.weeklyComparison} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3A2A1E" vertical={false} />
                  <XAxis dataKey="day" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 10 }} />
                  <YAxis 
                    stroke="#9CA3AF" 
                    tick={{ fill: '#9CA3AF', fontSize: 10 }} 
                    tickFormatter={(val) => `$${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A120D', borderColor: '#3A2A1E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                    itemStyle={{ color: '#FAFAFA' }}
                    formatter={(value) => [formatCOP(value), '']}
                  />
                  <Legend wrapperStyle={{ paddingTop: '8px', fontSize: '11px' }} />
                  <Bar dataKey="ingresos" name="Ingresos" fill="#E29547" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gastos" name="Gastos" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Grafica B: Proporcion Clientes Habituales vs Nuevos */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-[#E29547]" />
                Fidelizacion de Clientes
              </h3>
              <span className="text-xs text-white/50">Habituales vs Nuevos</span>
            </div>
            <p className="text-xs text-white/60 mt-0.5">
              Proporcion de retencion y captacion de clientes
            </p>
          </div>

          <div className="h-60 sm:h-72 w-full flex items-center justify-center">
            {isLoadingStats ? (
              <p className="text-white/40 text-xs">Cargando proporcion...</p>
            ) : !statsData.clientProportion || !statsData.clientProportion.some(d => d.value > 0) ? (
              <div className="flex flex-col items-center justify-center p-6 text-center opacity-60 border border-dashed border-[#3A2A1E] rounded-xl w-full h-full">
                <PieChartIcon className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-gray-400 text-xs">Sin registros de clientes para graficar.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statsData.clientProportion}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {statsData.clientProportion.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#E29547' : '#3B82F6'} stroke="#2C1E16" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A120D', borderColor: '#3A2A1E', borderRadius: '12px', color: '#fff', fontSize: '12px' }} 
                    itemStyle={{ color: '#FAFAFA' }}
                    formatter={(value, name) => [`${value} cliente(s)`, name]}
                  />
                  <Legend wrapperStyle={{ paddingTop: '8px', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </section>

    </div>
  );
}
