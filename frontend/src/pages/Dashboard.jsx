import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  X, 
  Scissors, 
  ShoppingBag, 
  Calendar, 
  Clock, 
  BarChart3, 
  PieChart as PieChartIcon,
  TrendingUp,
  Users,
  Sparkles,
  ArrowRight,
  Phone,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Loader2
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
  const [allTransactions, setAllTransactions] = useState([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [clientesAtendidos, setClientesAtendidos] = useState(0);
  const [ingresosServicios, setIngresosServicios] = useState(0);
  const [ingresosProductos, setIngresosProductos] = useState(0);
  const [clientWaiting, setClientWaiting] = useState(false);

  const getLocalDateKey = (dateInput = new Date()) => {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayDateKey = getLocalDateKey(new Date());
  const [selectedLoyaltyDate, setSelectedLoyaltyDate] = useState(todayDateKey);

  // Estados para gráficas de Recharts (HU-13)
  const [statsData, setStatsData] = useState({ weeklyComparison: [], clientProportion: [] });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // Meta Diaria Constante
  const META_DIARIA = 150000;

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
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
        setAllTransactions(result.data);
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
        setClientesAtendidos(result.clientesAtendidos || 0);
        setIngresosServicios(result.ingresosServicios || 0);
        setIngresosProductos(result.ingresosProductos || 0);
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
      if (result.success) setClients(result.data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/inventory');
      const result = await res.json();
      if (result.success && result.data) {
        setProducts(result.data.filter(p => p.stock > 0));
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/appointments');
      const result = await res.json();
      if (result.success && result.data) {
        setAppointments(result.data.filter(a => a.status === 'PENDIENTE'));
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchStats = async () => {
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

    // Fallbacks para asegurar que los estados de carga nunca se queden pegados
    const timer = setTimeout(() => {
      setIsLoading(false);
      setIsLoadingTransactions(false);
      setIsLoadingStats(false);
    }, 4000);

    const pollingInterval = setInterval(() => {
      fetchStatus();
      fetchAppointments();
    }, 15000);

    return () => {
      clearTimeout(timer);
      clearInterval(pollingInterval);
    };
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
        description: 'Corte tradicional',
      };
    } else {
      payload = { 
        type: 'CORTE', 
        amount: 15000, 
        clientCategory: 'NUEVO', 
        clientName: 'Cliente de Paso', 
        description: 'Corte tradicional', 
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
      description: `Venta vitrina: ${product.name}`,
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
          bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
          dot: 'bg-emerald-400',
          label: 'Libre para corte'
        };
      case 'OCUPADO':
        return {
          bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
          dot: 'bg-amber-400',
          label: 'Silla ocupada'
        };
      case 'ALMUERZO':
        return {
          bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
          dot: 'bg-rose-400',
          label: 'En almuerzo'
        };
      default:
        return {
          bg: 'bg-stone-500/15 border-stone-500/30 text-stone-400',
          dot: 'bg-stone-400',
          label: 'Conectando'
        };
    }
  };

  const statusBadge = getStatusBadge(localStatus?.status);
  const progressPercentage = Math.min(Math.max((ingresosHoy / META_DIARIA) * 100, 0), 100);

  // Cálculo diario de Fidelización (Nuevos vs. Recurrentes) por fecha local YYYY-MM-DD sin duplicar clientes
  const dailyLoyalty = useMemo(() => {
    const extractClientInfo = (tx) => {
      const desc = tx?.description || '';
      const match = desc.match(/\(Atenci[oó]n a:\s*([^)]+)\)/i);
      const rawName = match?.[1]?.trim();
      const normalized = rawName ? rawName.toLowerCase() : '';
      const isGeneric =
        !normalized ||
        normalized === 'cliente de paso' ||
        normalized === 'anónimo' ||
        normalized === 'anonimo';

      if (!isGeneric) {
        return { key: `name:${normalized}`, isNamed: true, normalizedName: normalized };
      }
      return { key: `tx:${tx.id}`, isNamed: false, normalizedName: null };
    };

    const priorNamedClients = new Set();

    // Clientes registrados en directorio antes de la fecha seleccionada
    clients.forEach((c) => {
      const name = c?.name?.trim().toLowerCase();
      if (!name || name === 'cliente de paso') return;
      const createdKey = getLocalDateKey(c.createdAt);
      if (createdKey && createdKey < selectedLoyaltyDate) {
        priorNamedClients.add(name);
      }
    });

    // Clientes con transacciones previas a la fecha seleccionada
    allTransactions.forEach((tx) => {
      if (tx?.type === 'GASTO_LOCAL') return;
      const txKey = getLocalDateKey(tx.createdAt);
      if (txKey && txKey < selectedLoyaltyDate) {
        const info = extractClientInfo(tx);
        if (info.isNamed) priorNamedClients.add(info.normalizedName);
      }
    });

    // Atenciones de la fecha seleccionada (deduplicadas por cliente)
    const dayClientMap = new Map();
    allTransactions.forEach((tx) => {
      if (tx?.type === 'GASTO_LOCAL') return;
      if (getLocalDateKey(tx.createdAt) !== selectedLoyaltyDate) return;

      const info = extractClientInfo(tx);
      const isRecurrente =
        tx.clientCategory === 'HABITUAL' ||
        (info.isNamed && priorNamedClients.has(info.normalizedName));

      const prev = dayClientMap.get(info.key);
      if (!prev) {
        dayClientMap.set(info.key, isRecurrente ? 'RECURRENTE' : 'NUEVO');
      } else if (isRecurrente) {
        dayClientMap.set(info.key, 'RECURRENTE');
      }
    });

    let nuevos = 0;
    let recurrentes = 0;
    dayClientMap.forEach((classification) => {
      if (classification === 'RECURRENTE') recurrentes += 1;
      else nuevos += 1;
    });

    return {
      nuevos,
      recurrentes,
      total: nuevos + recurrentes,
      chartData: [
        { name: 'Recurrentes', value: recurrentes },
        { name: 'Nuevos', value: nuevos },
      ],
    };
  }, [allTransactions, clients, selectedLoyaltyDate]);

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* ALERTA DE TIMBRE VIRTUAL */}
      {clientWaiting && (
        <div className="bg-[#2C1E16] border-2 border-[#E29547] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#E29547] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#E29547]/30">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <p className="font-bold text-white text-sm sm:text-base">
                  Cliente en espera en la entrada
                </p>
              </div>
              <p className="text-stone-400 text-xs mt-0.5">
                Han tocado el timbre virtual desde la Vista Cliente.
              </p>
            </div>
          </div>
          <button
            onClick={handleClearAlert}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md active:scale-95 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Atendido / Descartar</span>
          </button>
        </div>
      )}

      {/* HEADER PRINCIPAL + CONTROL DE DISPONIBILIDAD */}
      <section className="bg-[#2C1E16] rounded-2xl border border-[#3A2A1E] p-4 sm:p-6 shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              Panel de Administración
            </span>
            <span className="text-stone-600 text-xs">|</span>
            <span className="text-stone-400 text-xs capitalize">
              {new Date().toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Resumen Operativo
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
            Punto de control diario de atención y caja
          </p>
        </div>

        {/* SELECTOR SEGMENTADO DE DISPONIBILIDAD */}
        <div className="w-full lg:w-auto bg-[#1A120D] p-1.5 rounded-xl border border-[#3A2A1E] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-2 px-2.5 py-1">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              Estado:
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
              <span className="uppercase">{localStatus?.status || 'Libre'}</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => updateStatus('LIBRE')}
              disabled={isUpdating}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                localStatus?.status === 'LIBRE'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-[#2C1E16] text-stone-400 hover:text-white hover:bg-[#3A2A1E]'
              }`}
            >
              Libre
            </button>
            <button
              onClick={() => updateStatus('OCUPADO')}
              disabled={isUpdating}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                localStatus?.status === 'OCUPADO'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-[#2C1E16] text-stone-400 hover:text-white hover:bg-[#3A2A1E]'
              }`}
            >
              Ocupado
            </button>
            <button
              onClick={() => updateStatus('ALMUERZO')}
              disabled={isUpdating}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                localStatus?.status === 'ALMUERZO'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-[#2C1E16] text-stone-400 hover:text-white hover:bg-[#3A2A1E]'
              }`}
            >
              Almuerzo
            </button>
          </div>
        </div>
      </section>

      {/* ACCIONES RÁPIDAS (1-TAP POS HERRAMIENTA OPERATIVA HERO) */}
      <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Cobro Rápido 1-Tap
              </h2>
              <p className="text-xs text-stone-400">
                Registra la venta sin salir al módulo de caja
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-stone-400 bg-[#1A120D] px-2.5 py-1 rounded-full border border-[#3A2A1E]">
            Atención Express
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Tarjeta 1: Corte Rápido ($15.000 COP) */}
          <div className="bg-[#1A120D] p-4 sm:p-5 rounded-xl border border-[#3A2A1E] flex flex-col justify-between gap-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                  Corte Tradicional
                </span>
                <span className="text-xs font-black text-[#E29547] bg-[#E29547]/15 border border-[#E29547]/30 px-2.5 py-0.5 rounded-md">
                  $15.000 COP
                </span>
              </div>
              
              <label className="block text-[11px] text-stone-400 mb-1">
                Asignar a Cliente (Opcional)
              </label>
              <select
                value={quickClientId}
                onChange={(e) => setQuickClientId(e.target.value)}
                className="w-full bg-[#2C1E16] text-white text-xs sm:text-sm p-3 rounded-xl border border-[#3A2A1E] focus:border-[#E29547] outline-none transition-all"
              >
                <option value="">Cliente de Paso (Anónimo)</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.visitCount || 1} visitas)
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleQuickCut}
              disabled={isQuickCutting}
              className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-[#E29547]/20 active:scale-95 disabled:opacity-50 text-sm"
            >
              {isQuickCutting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registrando cobro...</span>
                </>
              ) : (
                <>
                  <Scissors className="w-4 h-4" />
                  <span>Cobrar Corte ($15.000)</span>
                </>
              )}
            </button>
          </div>

          {/* Tarjeta 2: Venta Rápida de Mostrador (Vitrina) */}
          <div className="bg-[#1A120D] p-4 sm:p-5 rounded-xl border border-[#3A2A1E] flex flex-col justify-between gap-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                  Artículo de Vitrina
                </span>
                <span className="text-xs text-stone-400">
                  {products.length} productos disponibles
                </span>
              </div>

              <label className="block text-[11px] text-stone-400 mb-1">
                Seleccionar Producto
              </label>
              <select
                value={quickProductId}
                onChange={(e) => setQuickProductId(e.target.value)}
                className="w-full bg-[#2C1E16] text-white text-xs sm:text-sm p-3 rounded-xl border border-[#3A2A1E] focus:border-[#E29547] outline-none transition-all"
              >
                <option value="">Selecciona producto a vender...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {formatCOP(p.salePrice)} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleQuickSale}
              disabled={!quickProductId || isQuickSelling}
              className="w-full bg-[#3A2A1E] hover:bg-[#4A3728] text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-[#E29547]/30 shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              {isQuickSelling ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando venta...</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#E29547]" />
                  <span>Confirmar Venta</span>
                </>
              )}
            </button>
          </div>

        </div>
      </section>

      {/* MÉTRICAS PRINCIPALES (TARJETAS KPI - CALMAS Y JERÁRQUICAS) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* KPI 1: Ingresos de Hoy */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                Ingresos de Hoy
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            {isLoadingTransactions ? (
              <p className="text-3xl font-black text-stone-500 my-2">{formatCOP(ingresosHoy)}</p>
            ) : (
              <>
                <p className={`text-3xl font-black tracking-tight ${ingresosHoy < 0 ? 'text-rose-400' : 'text-white'}`}>
                  {formatCOP(ingresosHoy)}
                </p>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-400 mt-1.5">
                  <span>Cortes: <strong className="text-stone-200">{formatCOP(ingresosServicios)}</strong></span>
                  <span className="text-stone-600">|</span>
                  <span>Vitrina: <strong className="text-stone-200">{formatCOP(ingresosProductos)}</strong></span>
                </div>

                {/* Barra de progreso de la meta */}
                <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E]">
                  <div className="flex justify-between items-center text-xs text-stone-300 mb-1.5 font-medium">
                    <span>Meta diaria ({formatCOP(META_DIARIA)})</span>
                    <span className="text-[#E29547] font-bold">{progressPercentage.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-[#2C1E16] rounded-full h-2 overflow-hidden border border-[#3A2A1E]/50">
                    <div 
                      className="bg-[#E29547] h-2 rounded-full transition-all duration-700 ease-out" 
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <button 
            onClick={() => navigate('/caja')}
            className="mt-4 w-full bg-[#1A120D] hover:bg-[#3A2A1E] text-stone-300 hover:text-white py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 border border-[#3A2A1E] flex items-center justify-center gap-1.5"
          >
            <span>Ver Arqueo en Caja</span>
            <ArrowRight className="w-4 h-4 text-[#E29547] shrink-0" />
          </button>
        </div>

        {/* KPI 2: Clientes Atendidos */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                Clientes Atendidos
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <p className="text-3xl font-black text-white mt-1">
              {clientesAtendidos}
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Servicios culminados durante el día
            </p>

            <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-2">
              <span className="text-xs text-stone-400">Total en Directorio:</span>
              <span className="text-xs font-bold text-[#E29547] shrink-0">{clients.length} clientes</span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/clientes')}
            className="mt-4 w-full bg-[#1A120D] hover:bg-[#3A2A1E] text-stone-300 hover:text-white py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 border border-[#3A2A1E] flex items-center justify-center gap-1.5"
          >
            <span>Gestionar Directorio</span>
            <ArrowRight className="w-4 h-4 text-[#E29547] shrink-0" />
          </button>
        </div>

        {/* KPI 3: Citas Pendientes para Hoy */}
        <div className="sm:col-span-2 lg:col-span-1 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-stone-300 uppercase tracking-wider">
                Citas Pendientes (Hoy)
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <p className="text-3xl font-black text-[#E29547] mt-1">
              {appointments.length}
            </p>
            <p className="text-xs text-stone-400 mt-1">
              Reservas agendadas en cola de atención
            </p>

            <div className="mt-4 p-3 bg-[#1A120D] rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-2">
              <span className="text-xs text-stone-400 shrink-0">Próxima llegada:</span>
              <span className="text-xs font-bold text-white truncate min-w-0">
                {appointments[0] ? `${appointments[0].expectedTime} - ${appointments[0].clientName}` : 'Sin citas en cola'}
              </span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/agenda')}
            className="mt-4 w-full bg-[#E29547] hover:bg-[#F2A65A] text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
          >
            <span>Ver Agenda Completa</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

      </section>

      {/* PRÓXIMAS CITAS (TIMELINE COMPACTO) */}
      {appointments.length > 0 && (
        <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E29547]" />
              <h3 className="text-sm sm:text-base font-bold text-white">
                Próximas Llegadas del Día
              </h3>
            </div>
            <span className="text-xs bg-[#E29547]/15 text-[#E29547] border border-[#E29547]/30 font-bold px-2.5 py-0.5 rounded-full">
              {appointments.length} en espera
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {appointments.slice(0, 3).map((appt, idx) => (
              <div 
                key={appt.id} 
                className={`bg-[#1A120D] p-3.5 rounded-xl border flex flex-col justify-between transition-colors ${
                  idx === 0 
                    ? 'border-[#E29547]/60' 
                    : 'border-[#3A2A1E]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {idx === 0 && (
                          <span className="bg-[#E29547] text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase shrink-0">
                            Siguiente
                          </span>
                        )}
                        <h4 className="font-bold text-white text-sm truncate">
                          {appt.clientName}
                        </h4>
                      </div>
                      {appt.phone ? (
                        <a 
                          href={`tel:${appt.phone}`}
                          className="text-xs text-stone-400 hover:text-[#E29547] flex items-center gap-1.5 mt-1 transition-colors"
                        >
                          <Phone className="w-4 h-4 text-[#E29547] shrink-0" />
                          <span>{appt.phone}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-stone-600 italic block mt-1">Sin teléfono</span>
                      )}
                    </div>

                    <span className="text-xs font-bold text-[#E29547] bg-[#E29547]/15 border border-[#E29547]/30 px-2 py-0.5 rounded shrink-0">
                      {appt.expectedTime}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* GRÁFICAS DE RENDIMIENTO (RECHARTS RESPONSIVE) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfica 1: Ingresos Totales vs Gastos */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#E29547] shrink-0" />
                <span>Ingresos vs. Gastos</span>
              </h3>
              <span className="text-xs text-stone-400 shrink-0">Últimos 7 días</span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Comparativa de facturación neta vs. salidas operativas
            </p>
          </div>

          <div className="h-60 sm:h-72 w-full flex items-center justify-center">
            {isLoadingStats ? (
              <p className="text-stone-500 text-xs">Cargando métricas...</p>
            ) : !statsData.weeklyComparison || statsData.weeklyComparison.length === 0 || !statsData.weeklyComparison.some(d => d.ingresos > 0 || d.gastos > 0) ? (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-[#3A2A1E] rounded-xl w-full h-full">
                <BarChart3 className="w-8 h-8 text-stone-600 mb-2" />
                <p className="text-stone-400 text-xs">Sin movimientos en la última semana.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData.weeklyComparison} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3A2A1E" vertical={false} />
                  <XAxis dataKey="day" stroke="#78716C" tick={{ fill: '#A8A29E', fontSize: 10 }} />
                  <YAxis 
                    stroke="#78716C" 
                    tick={{ fill: '#A8A29E', fontSize: 10 }} 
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

        {/* Gráfica 2: Proporción Clientes Recurrentes vs Nuevos (Por Día) */}
        <div className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 flex flex-col justify-between">
          <div className="mb-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-[#E29547] shrink-0" />
                  <span>Fidelización de Clientes</span>
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Clientes nuevos vs. recurrentes atendidos por día
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-auto">
                <input
                  type="date"
                  value={selectedLoyaltyDate}
                  max={todayDateKey}
                  onChange={(e) => setSelectedLoyaltyDate(e.target.value || todayDateKey)}
                  aria-label="Fecha de fidelización"
                  className="bg-[#1A120D] text-white text-xs font-semibold border border-[#3A2A1E] focus:border-[#E29547] rounded-lg px-2.5 py-1.5 outline-none transition-colors"
                />
                {selectedLoyaltyDate !== todayDateKey && (
                  <button
                    type="button"
                    onClick={() => setSelectedLoyaltyDate(todayDateKey)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#E29547]/15 hover:bg-[#E29547]/25 text-[#E29547] border border-[#E29547]/30 text-xs font-bold transition-colors active:scale-95"
                  >
                    Hoy
                  </button>
                )}
              </div>
            </div>

            {/* Indicadores diarios compactos */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#1A120D] px-3 py-2 rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-2">
                <span className="text-xs text-stone-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#3B82F6] shrink-0" />
                  Nuevos
                </span>
                <span className="text-sm font-black text-white">{dailyLoyalty.nuevos}</span>
              </div>
              <div className="bg-[#1A120D] px-3 py-2 rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-2">
                <span className="text-xs text-stone-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E29547] shrink-0" />
                  Recurrentes
                </span>
                <span className="text-sm font-black text-[#E29547]">{dailyLoyalty.recurrentes}</span>
              </div>
            </div>
          </div>

          <div className="h-56 sm:h-64 w-full flex items-center justify-center">
            {isLoadingTransactions ? (
              <p className="text-stone-400 text-xs">Cargando fidelización...</p>
            ) : dailyLoyalty.total === 0 ? (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-[#3A2A1E] rounded-xl w-full h-full">
                <PieChartIcon className="w-8 h-8 text-stone-600 mb-2" />
                <p className="text-stone-300 text-xs font-bold">0 nuevos / 0 recurrentes</p>
                <p className="text-stone-500 text-xs mt-1">
                  Sin atenciones registradas para {selectedLoyaltyDate}.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dailyLoyalty.chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={4}
                  >
                    {dailyLoyalty.chartData.map((entry, index) => (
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
