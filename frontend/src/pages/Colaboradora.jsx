import { useState, useEffect } from 'react';
import { 
  Wallet, 
  Image as ImageIcon, 
  Clock, 
  Inbox, 
  ImageOff, 
  Users, 
  UserPlus, 
  Scissors, 
  CheckCircle, 
  AlertCircle, 
  Phone, 
  Search,
  Plus,
  X,
  Loader2,
  Calendar,
  Sparkles,
  TrendingUp,
  FileText
} from 'lucide-react';

export default function Colaboradora() {
  const [activeTab, setActiveTab] = useState('servicios'); // 'servicios' | 'mis-clientes'

  const [transactions, setTransactions] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [totalHoy, setTotalHoy] = useState(0);

  // Estados para Mis Clientes (HU-12)
  const [myClients, setMyClients] = useState([]);
  const [isLoadingMyClients, setIsLoadingMyClients] = useState(false);
  const [myClientForm, setMyClientForm] = useState({ name: '', phone: '', notes: '' });
  const [isSavingClient, setIsSavingClient] = useState(false);
  const [clientMessage, setClientMessage] = useState({ type: '', text: '' });
  const [myClientSearch, setMyClientSearch] = useState('');
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);

  // Estados para Catalogo / Galeria
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    duration: '',
    price: ''
  });
  const [isAddingDesign, setIsAddingDesign] = useState(false);
  const [isLoadingDesign, setIsLoadingDesign] = useState(false);

  // Estados para Registro de Servicio
  const [collaboratorId, setCollaboratorId] = useState(null);
  const [txFormData, setTxFormData] = useState({
    amount: '',
    clientCategory: 'NUEVO',
    description: '',
    clientName: '',
    seasonTag: 'Ninguna'
  });
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);
  const [txMessage, setTxMessage] = useState({ type: '', text: '' });

  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMyClients = myClients.filter(c => 
    c.name.toLowerCase().includes(myClientSearch.toLowerCase()) ||
    (c.phone && c.phone.includes(myClientSearch))
  );

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const fetchData = async () => {
    try {
      const resTx = await fetch('https://davesapp.onrender.com/api/transactions/collaborator');
      const dataTx = await resTx.json();
      if (dataTx.success) {
        setTransactions(dataTx.data);
        const total = dataTx.data.reduce((sum, tx) => sum + Number(tx.amount), 0);
        setTotalHoy(total);
        setCollaboratorId(dataTx.collaboratorId);
      }

      const resGal = await fetch('https://davesapp.onrender.com/api/gallery');
      const dataGal = await resGal.json();
      if (dataGal.success) {
        setGallery(dataGal.data);
      }

      const resClients = await fetch('https://davesapp.onrender.com/api/clients');
      const dataClients = await resClients.json();
      if (dataClients.success) {
        setClients(dataClients.data);
      }
    } catch (error) {
      console.error('Error fetching collaborator data:', error);
    }
  };

  const fetchMyClients = async () => {
    setIsLoadingMyClients(true);
    try {
      const token = localStorage.getItem('salon_token');
      const res = await fetch('https://davesapp.onrender.com/api/collaborator/clients', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setMyClients(data.data);
      }
    } catch (error) {
      console.error('Error fetching my clients:', error);
    } finally {
      setIsLoadingMyClients(false);
    }
  };

  const handleSaveMyClient = async (e) => {
    e.preventDefault();
    setIsSavingClient(true);
    setClientMessage({ type: '', text: '' });
    try {
      const token = localStorage.getItem('salon_token');
      const res = await fetch('https://davesapp.onrender.com/api/collaborator/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(myClientForm)
      });
      const data = await res.json();
      if (data.success) {
        setClientMessage({ type: 'success', text: 'Cliente guardado exitosamente en tu cartera personal' });
        setMyClients(prev => [data.data, ...prev]);
        setMyClientForm({ name: '', phone: '', notes: '' });
        setIsNewClientOpen(false);
        setTimeout(() => setClientMessage({ type: '', text: '' }), 4000);
      } else {
        setClientMessage({ type: 'error', text: data.message || 'Error al guardar cliente' });
      }
    } catch (error) {
      setClientMessage({ type: 'error', text: 'Error de conexion con el servidor' });
    } finally {
      setIsSavingClient(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchMyClients();
  }, []);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    setIsSubmittingTx(true);
    setTxMessage({ type: '', text: '' });
    try {
      const payload = {
        ...txFormData,
        type: 'TRENZA_PEINADO',
        performedById: collaboratorId
      };
      
      const res = await fetch('https://davesapp.onrender.com/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      
      if (result.success) {
        setTransactions([result.data, ...transactions]);
        setTotalHoy(prev => prev + Number(result.data.amount));
        setTxFormData({ amount: '', clientCategory: 'NUEVO', description: '', clientName: '', seasonTag: 'Ninguna' });
        setTxMessage({ type: 'success', text: 'Servicio registrado correctamente en tu liquidacion de hoy' });
        setTimeout(() => setTxMessage({ type: '', text: '' }), 4000);
      } else {
        setTxMessage({ type: 'error', text: result.message || 'Error al guardar servicio' });
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
      setTxMessage({ type: 'error', text: 'Error de comunicacion con el servidor' });
    } finally {
      setIsSubmittingTx(false);
    }
  };

  const handleAddGalleryItem = async (e) => {
    e.preventDefault();
    setIsLoadingDesign(true);
    try {
      const res = await fetch('https://davesapp.onrender.com/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await res.json();
      if (result.success) {
        setGallery([result.data, ...gallery]);
        setFormData({ title: '', imageUrl: '', duration: '', price: '' });
        setIsAddingDesign(false);
      }
    } catch (error) {
      console.error('Error adding gallery item:', error);
    } finally {
      setIsLoadingDesign(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* HEADER PRINCIPAL */}
      <header className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
            <Scissors className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Panel de la Colaboradora
            </h1>
            <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
              Servicios realizados, catálogo de estilos y cartera de clientes
            </p>
          </div>
        </div>

        {/* SELECTOR SEGMENTADO DE PESTAÑAS */}
        <div className="w-full sm:w-auto bg-[#1A120D] p-1 rounded-xl border border-[#3A2A1E] flex items-center gap-1">
          <button
            onClick={() => setActiveTab('servicios')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'servicios'
                ? 'bg-[#E29547] text-white shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>Servicios y Catálogo</span>
          </button>
          <button
            onClick={() => setActiveTab('mis-clientes')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'mis-clientes'
                ? 'bg-[#E29547] text-white shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Mis Clientes</span>
            <span className="bg-[#2C1E16] text-[10px] px-1.5 py-0.5 rounded-full border border-[#3A2A1E]">
              {myClients.length}
            </span>
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* PESTAÑA 1: SERVICIOS Y CATÁLOGO */}
      {/* ======================================================== */}
      {activeTab === 'servicios' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* TARJETA HERO: CIERRE DE CAJA PERSONAL HOY */}
          <div className="bg-[#2C1E16] p-5 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-2 text-[#E29547] mb-1">
                <Wallet className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Cierre de Caja Personal</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Ingreso Neto Acumulado Hoy
              </h2>
              <p className="text-xs text-stone-400 mt-1 max-w-md">
                Cálculo directo de tus servicios de trenzas y peinados realizados durante el turno.
              </p>
            </div>

            <div className="w-full md:w-auto bg-[#1A120D] p-4 sm:p-5 rounded-2xl border border-[#3A2A1E] flex flex-row md:flex-col justify-between items-center md:items-end gap-3 min-w-[240px]">
              <div>
                <p className="text-[10px] text-stone-400 uppercase tracking-wider font-bold text-right">
                  Total Recaudado
                </p>
                <p className="text-2xl sm:text-3xl font-black text-[#E29547] tracking-tight">
                  {formatCOP(totalHoy)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#2C1E16] px-3 py-1 rounded-full border border-[#3A2A1E] text-xs font-semibold text-stone-300">
                <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{transactions.length} servicio(s) hoy</span>
              </div>
            </div>
          </div>

          {/* MENSAJES DE ESTADO */}
          {txMessage.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md animate-fade-in ${
              txMessage.type === 'error'
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {txMessage.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span className="text-xs sm:text-sm font-semibold">{txMessage.text}</span>
            </div>
          )}

          {/* GRID FORMULARIO + HISTORIAL DEL DIA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Formulario Registrar Servicio (7 cols) */}
            <div className="lg:col-span-7 bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#3A2A1E]">
                <Scissors className="w-5 h-5 text-[#E29547] shrink-0" />
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Registrar Servicio Realizado
                </h3>
              </div>

              <form onSubmit={handleAddTransaction} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                      Monto Cobrado (COP)
                    </label>
                    <input 
                      type="number" 
                      required 
                      value={txFormData.amount} 
                      onChange={e => setTxFormData({...txFormData, amount: e.target.value})} 
                      className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none transition-all" 
                      placeholder="Ej. 35000" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                      Categoría del Cliente
                    </label>
                    <select 
                      value={txFormData.clientCategory} 
                      onChange={e => setTxFormData({...txFormData, clientCategory: e.target.value})} 
                      className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm outline-none transition-all"
                    >
                      <option value="NUEVO">Cliente Nuevo</option>
                      <option value="HABITUAL">Cliente Habitual</option>
                    </select>
                  </div>
                </div>

                {/* Si es Cliente NUEVO */}
                {txFormData.clientCategory === 'NUEVO' && (
                  <div className="bg-[#1A120D] p-3.5 rounded-xl border border-[#3A2A1E] space-y-3 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                          Nombre del Cliente (Opcional)
                        </label>
                        <input 
                          type="text" 
                          value={txFormData.clientName} 
                          onChange={e => setTxFormData({...txFormData, clientName: e.target.value})} 
                          className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 text-sm placeholder:text-stone-600 outline-none" 
                          placeholder="Ej. Laura Restrepo" 
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                          Temporada
                        </label>
                        <select 
                          value={txFormData.seasonTag || 'Ninguna'}
                          onChange={e => setTxFormData({ ...txFormData, seasonTag: e.target.value })}
                          className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 text-sm outline-none"
                        >
                          <option value="Ninguna">Ninguna</option>
                          <option value="Amor y Amistad">Amor y Amistad</option>
                          <option value="Maratón Diciembre">Maratón Diciembre</option>
                          <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                          <option value="Día de la Madre">Día de la Madre</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Si es Cliente HABITUAL */}
                {txFormData.clientCategory === 'HABITUAL' && (
                  <div className="bg-[#1A120D] p-3.5 rounded-xl border border-[#3A2A1E] space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                        Buscar en Directorio
                      </label>
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Filtrar por nombre..."
                        className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 text-sm placeholder:text-stone-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                        Seleccionar Cliente
                      </label>
                      <select 
                        required
                        value={txFormData.clientId || ''}
                        onChange={e => setTxFormData({ ...txFormData, clientId: e.target.value })}
                        className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-2.5 text-sm outline-none"
                      >
                        <option value="">Selecciona de la lista...</option>
                        {filteredClients.map(client => (
                          <option key={client.id} value={client.id}>
                            {client.name} ({client.visitCount || 1} visitas)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                    Descripción del Servicio
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={txFormData.description} 
                    onChange={e => setTxFormData({...txFormData, description: e.target.value})} 
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none transition-all" 
                    placeholder="Ej. Trenzas pegadas con kanekalon y peinado" 
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmittingTx}
                  className="w-full flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-lg shadow-[#E29547]/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSubmittingTx ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Registrando servicio...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Registrar Servicio Finalizado</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Historial de Atenciones de Hoy (5 cols) */}
            <div className="lg:col-span-5 bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#E29547] shrink-0" />
                  Atenciones de Hoy
                </h3>
                <span className="text-xs bg-[#1A120D] px-2.5 py-1 rounded-full text-stone-400 border border-[#3A2A1E]">
                  {transactions.length} registros
                </span>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[380px] custom-scrollbar pr-1 space-y-2.5">
                {transactions.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-[#3A2A1E] rounded-xl bg-[#1A120D]/40">
                    <Inbox className="w-8 h-8 text-stone-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-stone-400">Sin atenciones registradas hoy</p>
                  </div>
                ) : (
                  transactions.map(tx => (
                    <div 
                      key={tx.id} 
                      className="bg-[#1A120D] p-3.5 rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-3 hover:border-[#E29547]/40 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white truncate">
                          {tx.description}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-stone-400 mt-0.5">
                          <Clock className="w-3 h-3 text-stone-500" />
                          <span>
                            {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <span className="text-xs sm:text-sm font-black text-emerald-400 shrink-0">
                        +{formatCOP(Number(tx.amount))}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* CATALOGO DE DISENOS (GALERIA) */}
          <div className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-[#3A2A1E]">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Catálogo de Diseños</h3>
                  <p className="text-xs text-stone-400">Portafolio fotográfico con tiempos y precios sugeridos</p>
                </div>
              </div>

              <button 
                onClick={() => setIsAddingDesign(!isAddingDesign)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
              >
                {isAddingDesign ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{isAddingDesign ? 'Cerrar' : 'Agregar Diseño'}</span>
              </button>
            </div>

            {/* Formulario Desplegable */}
            {isAddingDesign && (
              <div className="bg-[#1A120D] p-5 rounded-xl border border-[#E29547]/40 mb-6 animate-fade-in">
                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#E29547]" />
                  Nuevo Diseño para el Catálogo
                </h4>

                <form onSubmit={handleAddGalleryItem} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                      Título del Diseño
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none" 
                      placeholder="Ej. Trenzas Africanas con Kanekalon" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                      URL de la Fotografía
                    </label>
                    <input 
                      type="url" 
                      required 
                      value={formData.imageUrl} 
                      onChange={e => setFormData({...formData, imageUrl: e.target.value})} 
                      className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none" 
                      placeholder="https://ejemplo.com/trenzas.jpg" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                      Duración Estimada
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={formData.duration} 
                      onChange={e => setFormData({...formData, duration: e.target.value})} 
                      className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none" 
                      placeholder="Ej. 2 horas aprox" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                      Precio Sugerido (COP)
                    </label>
                    <input 
                      type="number" 
                      required 
                      value={formData.price} 
                      onChange={e => setFormData({...formData, price: e.target.value})} 
                      className="w-full bg-[#2C1E16] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none" 
                      placeholder="Ej. 45000" 
                    />
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingDesign(false)}
                      className="px-4 py-2 rounded-xl border border-[#3A2A1E] text-stone-400 hover:text-white text-xs font-bold"
                    >
                      Descartar
                    </button>
                    <button 
                      type="submit" 
                      disabled={isLoadingDesign} 
                      className="bg-[#E29547] hover:bg-[#F2A65A] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                    >
                      {isLoadingDesign && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{isLoadingDesign ? 'Guardando...' : 'Publicar en Catálogo'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Grid de Diseños */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.length === 0 ? (
                <div className="col-span-full py-12 text-center border border-dashed border-[#3A2A1E] rounded-xl bg-[#1A120D]/40">
                  <ImageOff className="w-10 h-10 text-stone-600 mx-auto mb-2" />
                  <p className="text-xs text-stone-400 font-semibold">Sin diseños cargados en el catálogo</p>
                </div>
              ) : (
                gallery.map(item => (
                  <div 
                    key={item.id} 
                    className="bg-[#1A120D] rounded-xl overflow-hidden border border-[#3A2A1E] hover:border-[#E29547]/60 transition-all duration-300 shadow-md flex flex-col group"
                  >
                    <div className="w-full aspect-square bg-[#2C1E16] overflow-hidden relative">
                      <img 
                        src={item.imageUrl} 
                        alt={item.title} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x400?text=Estilo' }}
                      />
                      <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3 text-[#E29547]" />
                        <span>{item.duration}</span>
                      </div>
                    </div>

                    <div className="p-3 flex flex-col flex-1 justify-between">
                      <h4 className="font-bold text-white text-xs line-clamp-2 leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[#E29547] font-black text-sm mt-1.5">
                        {formatCOP(item.price)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* PESTANA 2: MIS CLIENTES (HU-12) */}
      {/* ======================================================== */}
      {activeTab === 'mis-clientes' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Mensajes */}
          {clientMessage.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md animate-fade-in ${
              clientMessage.type === 'error'
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {clientMessage.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span className="text-xs sm:text-sm font-semibold">{clientMessage.text}</span>
            </div>
          )}

          {/* Cabecera de Cartera Personal */}
          <div className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#E29547]" />
                Cartera Personal de Clientes
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Datos de contacto y especificaciones de peinados de tus clientes recurrentes
              </p>
            </div>

            <button
              onClick={() => setIsNewClientOpen(!isNewClientOpen)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              {isNewClientOpen ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              <span>{isNewClientOpen ? 'Cerrar Formulario' : 'Nuevo Cliente Propio'}</span>
            </button>
          </div>

          {/* Formulario Desplegable */}
          {isNewClientOpen && (
            <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#E29547]/40 shadow-2xl animate-fade-in">
              <h3 className="text-base font-bold text-white mb-4 pb-2 border-b border-[#3A2A1E] flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#E29547]" />
                Registrar Cliente a Mi Cartera
              </h3>

              <form onSubmit={handleSaveMyClient} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={myClientForm.name}
                      onChange={e => setMyClientForm({ ...myClientForm, name: e.target.value })}
                      placeholder="Ej. Maria Camila Gomez"
                      className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                      Número Telefónico
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                      <input
                        type="tel"
                        value={myClientForm.phone}
                        onChange={e => setMyClientForm({ ...myClientForm, phone: e.target.value })}
                        placeholder="Ej. 310 456 7890"
                        className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                    Notas Específicas del Peinado o Tratamiento
                  </label>
                  <textarea
                    rows="3"
                    value={myClientForm.notes}
                    onChange={e => setMyClientForm({ ...myClientForm, notes: e.target.value })}
                    placeholder="Ej. Trenzas pegadas con kanekalon tono 27. Cuero cabelludo sensible."
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none resize-y"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsNewClientOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#3A2A1E] text-stone-400 hover:text-white text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingClient}
                    className="flex items-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all disabled:opacity-50"
                  >
                    {isSavingClient && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{isSavingClient ? 'Guardando...' : 'Guardar en Mi Cartera'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Buscador */}
          <div className="bg-[#2C1E16] p-4 rounded-2xl border border-[#3A2A1E] flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Buscar por nombre o teléfono..."
                value={myClientSearch}
                onChange={e => setMyClientSearch(e.target.value)}
                className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-stone-600 outline-none"
              />
            </div>

            <div className="text-xs text-stone-400 self-end sm:self-center">
              Mostrando <span className="font-bold text-white">{filteredMyClients.length}</span> de {myClients.length}
            </div>
          </div>

          {/* Lista de Tarjetas */}
          <div className="space-y-3">
            {isLoadingMyClients ? (
              <div className="bg-[#2C1E16] p-12 rounded-2xl border border-[#3A2A1E] text-center">
                <Loader2 className="w-8 h-8 text-[#E29547] animate-spin mx-auto mb-2" />
                <p className="text-xs text-stone-400">Cargando tu cartera personal...</p>
              </div>
            ) : filteredMyClients.length === 0 ? (
              <div className="bg-[#2C1E16] p-10 rounded-2xl border border-dashed border-[#3A2A1E] text-center">
                <Users className="w-10 h-10 text-stone-600 mx-auto mb-2" />
                <p className="text-xs text-stone-400 font-medium">
                  {myClients.length === 0 ? 'Sin clientas en tu cartera personal.' : 'No hay coincidencias.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMyClients.map(client => (
                  <div 
                    key={client.id}
                    className="bg-[#2C1E16] p-5 rounded-2xl border border-[#3A2A1E] hover:border-[#E29547]/50 transition-all shadow-md flex flex-col justify-between gap-4"
                  >
                    <div>
                      {/* Cabecera */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#E29547]/20 border border-[#E29547]/30 text-[#E29547] flex items-center justify-center font-bold text-base shrink-0">
                            {client.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-base leading-tight">
                              {client.name}
                            </h4>
                            <p className="text-xs text-stone-400 mt-0.5">
                              Registrado el {new Date(client.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <span className="bg-[#1A120D] text-[#E29547] text-xs font-bold px-2.5 py-1 rounded-full border border-[#3A2A1E] shrink-0">
                          {client.visitCount || 1} visita(s)
                        </span>
                      </div>

                      {/* Telefono con boton de llamada */}
                      <div className="bg-[#1A120D] p-3 rounded-xl border border-[#3A2A1E] flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 text-xs text-stone-300">
                          <Phone className="w-4 h-4 text-[#E29547] shrink-0" />
                          <span>{client.phone || 'Sin teléfono registrado'}</span>
                        </div>
                        {client.phone && (
                          <a
                            href={`tel:${client.phone}`}
                            className="bg-[#E29547]/20 hover:bg-[#E29547] text-[#E29547] hover:text-white px-2.5 py-1 rounded-lg text-xs font-bold transition-all"
                          >
                            Llamar
                          </a>
                        )}
                      </div>

                      {/* Notas de peinado */}
                      {client.notes ? (
                        <div className="bg-[#1A120D]/80 p-3.5 rounded-xl border border-[#3A2A1E]">
                          <p className="text-[10px] font-bold text-[#E29547] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <FileText className="w-3 h-3" />
                            Notas del Peinado / Estilo:
                          </p>
                          <p className="text-xs text-stone-200 whitespace-pre-wrap leading-relaxed">
                            {client.notes}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-stone-600 italic">
                          Sin notas registradas.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
