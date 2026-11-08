import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Inbox, 
  Scissors, 
  ShoppingBag, 
  Sparkles, 
  ArrowDownRight, 
  ArrowUpRight,
  Calculator,
  Search,
  CheckCircle,
  Plus
} from 'lucide-react';

export default function Caja() {
  const [activeMobileView, setActiveMobileView] = useState('form'); // 'form' | 'history'
  const [transactions, setTransactions] = useState([]);
  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    type: 'CORTE',
    amount: '',
    clientCategory: 'NUEVO',
    description: '',
    clientId: '',
    clientName: '',
    seasonTag: 'Ninguna'
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [cashReceived, setCashReceived] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions');
      const result = await res.json();
      if (result.success) {
        setTransactions(result.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/clients');
      const result = await res.json();
      if (result.success) {
        setClients(result.data);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    let submitData = { ...formData };
    if (formData.clientCategory === 'HABITUAL' && formData.clientId) {
      const selectedClient = clients.find(c => c.id === formData.clientId);
      if (selectedClient) submitData.clientName = selectedClient.name;
    }

    try {
      const res = await fetch('https://davesapp.onrender.com/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });
      const result = await res.json();
      
      if (result.success) {
        setTransactions([result.data, ...transactions]);
        setFormData({
          type: 'CORTE',
          amount: '',
          clientCategory: 'NUEVO',
          description: '',
          clientId: '',
          clientName: '',
          seasonTag: 'Ninguna'
        });
        setCashReceived('');
        if (submitData.clientCategory === 'HABITUAL') {
          fetchClients();
        }
      }
    } catch (error) {
      console.error('Error posting transaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculos de totales rapidos del dia
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todaysTransactions = transactions.filter(tx => 
    new Date(tx.createdAt).getTime() >= todayStart.getTime()
  );

  const totalIngresosHoy = todaysTransactions
    .filter(tx => tx.type !== 'GASTO_LOCAL')
    .reduce((acc, tx) => acc + Number(tx.amount), 0);

  const totalGastosHoy = todaysTransactions
    .filter(tx => tx.type === 'GASTO_LOCAL')
    .reduce((acc, tx) => acc + Number(tx.amount), 0);

  const balanceNetoHoy = totalIngresosHoy - totalGastosHoy;

  // Logica de Vuelto
  const amountToPay = parseFloat(formData.amount) || 0;
  const amountGiven = parseFloat(cashReceived) || 0;
  const changeToReturn = amountGiven - amountToPay;

  const typeOptions = [
    { id: 'CORTE', label: 'Corte', icon: Scissors },
    { id: 'VITRINA', label: 'Vitrina', icon: ShoppingBag },
    { id: 'TRENZA_PEINADO', label: 'Peinado', icon: Sparkles },
    { id: 'GASTO_LOCAL', label: 'Gasto Salida', icon: ArrowDownRight },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Caja y Movimientos
          </h2>
          <p className="text-white/60 text-xs sm:text-sm mt-0.5">
            Registro diario de ingresos, cobros de servicios y gastos del local.
          </p>
        </div>

        {/* SELECTOR SEGMENTADO MOVIL */}
        <div className="flex lg:hidden w-full sm:w-auto p-1 bg-[#2C1E16] rounded-xl border border-[#3A2A1E]">
          <button
            onClick={() => setActiveMobileView('form')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeMobileView === 'form' 
                ? 'bg-[#E29547] text-white shadow' 
                : 'text-white/70 hover:text-white'
            }`}
          >
            Registrar Movimiento
          </button>
          <button
            onClick={() => setActiveMobileView('history')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeMobileView === 'history' 
                ? 'bg-[#E29547] text-white shadow' 
                : 'text-white/70 hover:text-white'
            }`}
          >
            Historial ({transactions.length})
          </button>
        </div>
      </header>

      {/* METRICAS FINANCIERAS RESUMEN */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block">
              Entradas de Hoy
            </span>
            <p className="text-2xl font-extrabold text-green-400 mt-0.5">
              +{formatCOP(totalIngresosHoy)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-green-500/15 text-green-400 flex items-center justify-center">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block">
              Salidas / Gastos Hoy
            </span>
            <p className="text-2xl font-extrabold text-red-400 mt-0.5">
              -{formatCOP(totalGastosHoy)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#2C1E16] p-4 rounded-xl border border-[#3A2A1E] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block">
              Balance Neto en Caja
            </span>
            <p className={`text-2xl font-extrabold mt-0.5 ${balanceNetoHoy >= 0 ? 'text-[#E29547]' : 'text-red-400'}`}>
              {formatCOP(balanceNetoHoy)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* CONTENEDOR SPLIT: FORMULARIO + HISTORIAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        
        {/* PANEL IZQUIERDO: FORMULARIO DE REGISTRO */}
        <div className={`lg:col-span-5 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 sm:p-8 h-fit ${
          activeMobileView === 'form' ? 'block' : 'hidden lg:block'
        }`}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">Nuevo Movimiento</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* TIPO DE MOVIMIENTO MEDIANTE BOTONES VISUALES */}
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wider">
                Tipo de Operacion
              </label>
              <div className="grid grid-cols-2 gap-2">
                {typeOptions.map(opt => {
                  const Icon = opt.icon;
                  const isSelected = formData.type === opt.id;
                  const isExpense = opt.id === 'GASTO_LOCAL';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, type: opt.id });
                        if (isExpense) setCashReceived('');
                      }}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all active:scale-95 ${
                        isSelected
                          ? isExpense
                            ? 'bg-red-500/20 border-red-500 text-red-300 shadow'
                            : 'bg-[#E29547] border-[#E29547] text-white shadow-md shadow-[#E29547]/20'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-white/70 hover:bg-[#2C1E16] hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MONTO */}
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
                Monto ($ COP)
              </label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                required
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                placeholder="Ej. 15000"
                className="bg-[#1A120D] text-white text-base sm:text-lg font-bold focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl p-3 w-full transition-all placeholder:text-white/20 placeholder:font-normal"
              />
            </div>

            {/* CALCULADORA DE VUELTO TACTIL (SOLO INGRESOS) */}
            {formData.type !== 'GASTO_LOCAL' && (
              <div className="p-3.5 sm:p-4 bg-[#1A120D] rounded-xl border border-[#3A2A1E] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-[#E29547]" />
                    Calculadora de Vuelto
                  </span>
                  {amountToPay > 0 && (
                    <button
                      type="button"
                      onClick={() => setCashReceived(String(amountToPay))}
                      className="text-[11px] font-bold text-[#E29547] hover:underline"
                    >
                      Pago exacto
                    </button>
                  )}
                </div>

                <input 
                  type="number" 
                  step="0.01"
                  min="0"
                  value={cashReceived}
                  onChange={e => setCashReceived(e.target.value)}
                  placeholder="Efectivo entregado por cliente (Ej. 50000)"
                  className="bg-[#2C1E16] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-lg p-2.5 w-full transition-all placeholder:text-white/30"
                />

                {/* BOTONES RAPIDOS DE DENOMINACION */}
                {amountToPay > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {[20000, 50000, 100000].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setCashReceived(String(val))}
                        className="text-[11px] bg-[#2C1E16] hover:bg-[#3A2A1E] text-white/80 border border-[#3A2A1E] px-2.5 py-1 rounded-md font-medium transition-colors"
                      >
                        ${val / 1000}k
                      </button>
                    ))}
                  </div>
                )}
                
                {cashReceived && amountGiven > 0 && (
                  <div className="p-3 bg-[#2C1E16] rounded-lg border border-[#E29547]/30 text-center animate-fade-in">
                    <p className="text-xs text-white/60 font-medium">Cambio a entregar</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#E29547] mt-0.5">
                      {formatCOP(Math.max(0, changeToReturn))}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* CATEGORIA Y ASIGNACION CLIENTE */}
            {formData.type !== 'GASTO_LOCAL' && (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
                    Fidelizacion del Cliente
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, clientCategory: 'NUEVO', clientId: '', clientName: '' })}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all ${
                        formData.clientCategory === 'NUEVO'
                          ? 'bg-[#E29547]/20 border-[#E29547] text-[#E29547]'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-white/60'
                      }`}
                    >
                      Cliente Nuevo
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, clientCategory: 'HABITUAL', clientName: '' })}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all ${
                        formData.clientCategory === 'HABITUAL'
                          ? 'bg-[#E29547]/20 border-[#E29547] text-[#E29547]'
                          : 'bg-[#1A120D] border-[#3A2A1E] text-white/60'
                      }`}
                    >
                      Cliente Habitual
                    </button>
                  </div>
                </div>

                {formData.clientCategory === 'NUEVO' && (
                  <div className="space-y-3 bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] animate-fade-in">
                    <div>
                      <label className="block text-xs text-white/80 mb-1">Nombre Completo</label>
                      <input 
                        type="text" 
                        required
                        value={formData.clientName}
                        onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                        placeholder="Ej. Maria Gomez"
                        className="bg-[#2C1E16] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-lg p-2.5 w-full placeholder:text-white/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/80 mb-1">Temporada</label>
                      <select 
                        value={formData.seasonTag || 'Ninguna'}
                        onChange={e => setFormData({ ...formData, seasonTag: e.target.value })}
                        className="bg-[#2C1E16] text-white text-sm border border-[#3A2A1E] rounded-lg p-2.5 w-full"
                      >
                        <option value="Ninguna">Ninguna</option>
                        <option value="Amor y Amistad">Amor y Amistad</option>
                        <option value="Maraton Diciembre">Maraton Diciembre</option>
                        <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                        <option value="Dia de la Madre">Dia de la Madre</option>
                      </select>
                    </div>
                  </div>
                )}

                {formData.clientCategory === 'HABITUAL' && (
                  <div className="space-y-2.5 bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] animate-fade-in">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-3" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Buscar cliente en directorio..."
                        className="bg-[#2C1E16] text-white text-xs pl-8 pr-3 py-2 rounded-lg border border-[#3A2A1E] w-full placeholder:text-white/30"
                      />
                    </div>
                    <select 
                      required
                      value={formData.clientId}
                      onChange={e => setFormData({ ...formData, clientId: e.target.value })}
                      className="bg-[#2C1E16] text-white text-xs sm:text-sm border border-[#3A2A1E] rounded-lg p-2.5 w-full"
                    >
                      <option value="">Seleccione un cliente registrado...</option>
                      {filteredClients.map(client => (
                        <option key={client.id} value={client.id}>
                          {client.name} ({client.visitCount || 1} visitas)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* DESCRIPCION */}
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
                Detalle o Descripcion
              </label>
              <input 
                type="text" 
                required
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ej. Corte degradado o Pago de insumos"
                className="bg-[#1A120D] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl p-3 w-full placeholder:text-white/30"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-2 bg-[#E29547] hover:bg-[#F2A65A] text-white py-3.5 rounded-xl font-bold text-sm sm:text-base transition-all shadow-lg shadow-[#E29547]/25 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? 'Registrando movimiento...' : 'Guardar en Caja'}
            </button>
          </form>
        </div>

        {/* PANEL DERECHO: HISTORIAL DE TRANSACCIONES */}
        <div className={`lg:col-span-7 bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 sm:p-8 flex flex-col max-h-[750px] ${
          activeMobileView === 'history' ? 'block' : 'hidden lg:block'
        }`}>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">Ultimos Movimientos</h3>
              <p className="text-xs text-white/50">Historial completo de entradas y salidas ordenadas por fecha</p>
            </div>
            <span className="text-xs font-semibold bg-[#1A120D] text-[#E29547] px-2.5 py-1 rounded-full border border-[#3A2A1E]">
              {transactions.length} registros
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-10 opacity-60 my-auto text-center">
                <Inbox className="w-12 h-12 text-gray-400 mb-3" />
                <p className="text-gray-400 text-sm">No hay transacciones registradas todavia.</p>
                <p className="text-gray-500 text-xs mt-1">Usa el formulario para asentar el primer movimiento del dia.</p>
              </div>
            ) : (
              transactions.map(tx => {
                const isExpense = tx.type === 'GASTO_LOCAL';
                return (
                  <div 
                    key={tx.id} 
                    className="flex justify-between items-center p-3.5 bg-[#1A120D] rounded-xl border border-[#3A2A1E] hover:border-[#E29547]/40 transition-colors shadow-sm"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-semibold text-white text-sm sm:text-base truncate">
                        {tx.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-white/50 mt-1">
                        <span className="text-[#E29547] font-semibold bg-[#E29547]/10 px-2 py-0.5 rounded text-[11px]">
                          {tx.type.replace('_', ' ')}
                        </span>
                        <span>|</span>
                        <span>
                          {new Date(tx.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })} {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    <div className={`text-base sm:text-lg font-extrabold shrink-0 ${isExpense ? 'text-red-400' : 'text-green-400'}`}>
                      {isExpense ? '-' : '+'}{formatCOP(Number(tx.amount))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
