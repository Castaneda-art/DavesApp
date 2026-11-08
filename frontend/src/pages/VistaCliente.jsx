import { useState, useEffect } from 'react';
import { 
  Phone, 
  User as UserIcon, 
  Bell, 
  Star, 
  AlertCircle, 
  CheckCircle, 
  Image as ImageIcon, 
  ShoppingBag,
  Clock,
  Sparkles,
  LogOut,
  Calendar,
  Loader2,
  Check,
  ChevronRight,
  Shield
} from 'lucide-react';

export default function VistaCliente() {
  const [step, setStep] = useState('PHONE_INPUT'); // PHONE_INPUT | REGISTER | VALIDATED
  
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [seasonTag, setSeasonTag] = useState('Ninguna');
  
  const [clientData, setClientData] = useState(null);
  const [localStatus, setLocalStatus] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' }); // type: 'error' | 'success'

  const [expectedTime, setExpectedTime] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookMessage, setBookMessage] = useState({ type: '', text: '' });

  const formatCOP = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setIsBooking(true);
    setBookMessage({ type: '', text: '' });
    try {
      const res = await fetch('https://davesapp.onrender.com/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          clientName: clientData.name, 
          phone: clientData.phone || phone, 
          expectedTime 
        })
      });
      const result = await res.json();
      if (result.success) {
        setBookMessage({ type: 'success', text: 'Cita agendada correctamente. Te esperamos a las ' + expectedTime });
        setExpectedTime('');
        setTimeout(() => setBookMessage({ type: '', text: '' }), 6000);
      } else {
        setBookMessage({ type: 'error', text: result.message || 'Error al agendar la cita' });
      }
    } catch (e) {
      setBookMessage({ type: 'error', text: 'Error de conexion con el servidor' });
    } finally {
      setIsBooking(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statusRes, galleryRes, productsRes] = await Promise.all([
          fetch('https://davesapp.onrender.com/api/status'),
          fetch('https://davesapp.onrender.com/api/gallery'),
          fetch('https://davesapp.onrender.com/api/products/public').catch(() => fetch('https://davesapp.onrender.com/api/inventory'))
        ]);
        
        const statusData = await statusRes.json();
        if (statusData.success && statusData.data.length > 0) {
          setLocalStatus(statusData.data[0]);
        }

        const galleryData = await galleryRes.json();
        if (galleryData.success) {
          setGallery(galleryData.data);
        }

        const productsData = await productsRes.json();
        if (productsData.success) {
          setProducts(productsData.data);
        }
      } catch (e) {
        console.error('Error obteniendo datos iniciales', e);
      }
    };
    fetchData();
  }, []);

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    if (phone.length < 7) return;
    
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const res = await fetch('https://davesapp.onrender.com/api/auth/client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const result = await res.json();
      
      if (result.success) {
        if (result.exists) {
          setClientData(result.data);
          setStep('VALIDATED');
        } else {
          setStep('REGISTER');
        }
      } else {
        setMessage({ type: 'error', text: 'No se pudo verificar el telefono.' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Error de conexion con el servidor.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const res = await fetch('https://davesapp.onrender.com/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, notes: 'Registro autonomo via Vista Cliente', seasonTag })
      });
      const result = await res.json();
      
      if (result.success) {
        setClientData(result.data);
        setStep('VALIDATED');
      } else {
        setMessage({ type: 'error', text: 'Error en el proceso de registro.' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Error al registrar tus datos.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRingBell = async () => {
    setIsLoading(true);
    try {
      await fetch('https://davesapp.onrender.com/api/status/notify', { method: 'PUT' });
      setMessage({ 
        type: 'success', 
        text: 'Notificacion enviada al personal. Toma asiento y en instantes te llamamos.' 
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 8000);
    } catch (e) {
      setMessage({ type: 'error', text: 'No se pudo enviar la notificacion. Intenta de nuevo.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSession = () => {
    setClientData(null);
    setPhone('');
    setName('');
    setMessage({ type: '', text: '' });
    setBookMessage({ type: '', text: '' });
    setStep('PHONE_INPUT');
  };

  return (
    <div 
      className={step !== 'VALIDATED' 
        ? "relative min-h-screen w-full bg-cover bg-center flex items-center justify-center font-sans text-gray-100 p-4" 
        : "min-h-screen w-full bg-[#150E08] text-gray-100 p-3 sm:p-6 lg:p-8 font-sans pb-24 md:pb-8"
      }
      style={step !== 'VALIDATED' ? { backgroundImage: "url('https://pub-f33fcc608cb6407cb590042f167dab55.r2.dev/barber-shop-attributes-doodle-seamless-pattern_1284-11894.avif')" } : {}}
    >
      {step !== 'VALIDATED' && (
        <div className="absolute inset-0 bg-[#150E08]/90 backdrop-blur-sm z-0" />
      )}

      {/* ======================================================== */}
      {/* VISTAS DE AUTENTICACION / REGISTRO (KIOSKO) */}
      {/* ======================================================== */}
      {step !== 'VALIDATED' ? (
        <div className="relative z-10 bg-[#2C1E16] p-6 sm:p-10 rounded-3xl shadow-2xl border border-[#3A2A1E] max-w-md w-full mx-auto animate-fade-in my-auto">
          
          {/* Logo y Encabezado de Marca */}
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-[#E29547]/15 rounded-2xl border border-[#E29547]/30 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Sparkles className="w-7 h-7 text-[#E29547]" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              DavesApp
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-1">
              Portal de atencion para clientes
            </p>
          </div>

          {/* Alertas */}
          {message.text && (
            <div className={`p-4 rounded-xl mb-5 flex items-start gap-3 border text-xs sm:text-sm font-medium ${
              message.type === 'error' 
                ? 'bg-red-950/40 border-red-500/40 text-red-300' 
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {message.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {/* PASO 1: INGRESO CON TELEFONO */}
          {step === 'PHONE_INPUT' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-[#1A120D] p-4 rounded-2xl border border-[#3A2A1E] text-center">
                <Phone className="w-8 h-8 text-[#E29547] mx-auto mb-2 opacity-90" />
                <h2 className="text-sm font-bold text-white">Identificate con tu Numero</h2>
                <p className="text-xs text-stone-400 mt-0.5">
                  Ingresa tu celular para ver tus beneficios y tocar el timbre
                </p>
              </div>

              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5 text-center">
                    Numero de Celular
                  </label>
                  <input 
                    type="tel" 
                    required 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="300 123 4567"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] focus:ring-2 focus:ring-[#E29547]/30 rounded-2xl p-4 text-center text-xl font-bold tracking-wider placeholder:text-stone-600 transition-all outline-none"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading || phone.length < 7}
                  className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-2xl py-4 text-base shadow-lg shadow-[#E29547]/20 transition-all duration-300 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>{isLoading ? 'Verificando...' : 'Continuar'}</span>
                </button>
              </form>
            </div>
          )}

          {/* PASO 2: REGISTRO CLIENTE NUEVO */}
          {step === 'REGISTER' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-[#1A120D] p-4 rounded-2xl border border-[#3A2A1E] text-center">
                <UserIcon className="w-8 h-8 text-[#E29547] mx-auto mb-2 opacity-90" />
                <h2 className="text-base font-bold text-white">Primera Visita</h2>
                <p className="text-xs text-stone-400 mt-0.5">
                  Registrate en segundos para acumular puntos y fidelizacion
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                    Tu Nombre Completo
                  </label>
                  <input 
                    type="text" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Valentina Morales"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                    Temporada Especial (Opcional)
                  </label>
                  <select 
                    value={seasonTag}
                    onChange={(e) => setSeasonTag(e.target.value)}
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm outline-none"
                  >
                    <option value="Ninguna">Ninguna</option>
                    <option value="Amor y Amistad">Amor y Amistad</option>
                    <option value="Maraton Diciembre">Maraton Diciembre</option>
                    <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                    <option value="Dia de la Madre">Dia de la Madre</option>
                  </select>
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading || !name}
                  className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-2xl py-3.5 text-sm shadow-lg shadow-[#E29547]/20 transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isLoading ? 'Creando perfil...' : 'Crear Perfil y Continuar'}</span>
                </button>

                <button 
                  type="button" 
                  onClick={() => setStep('PHONE_INPUT')}
                  className="w-full text-stone-400 hover:text-white text-xs font-semibold py-2 transition-colors"
                >
                  Volver atras
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* ======================================================== */
        /* VISTA PRINCIPAL DEL CLIENTE AUTENTICADO */
        /* ======================================================== */
        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
          
          {/* Barra Superior del Cliente */}
          <header className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#E29547]/20 border border-[#E29547]/30 text-[#E29547] flex items-center justify-center font-black text-xl shrink-0">
                {clientData?.name ? clientData.name.charAt(0).toUpperCase() : 'C'}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  Hola, <span className="text-[#E29547]">{clientData?.name ? clientData.name.split(' ')[0] : 'Cliente'}</span>
                </h1>
                <p className="text-xs text-stone-400 mt-0.5">
                  Bienvenido a tu sesion en DavesApp
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
              {/* Badge de Fidelizacion */}
              <div className="flex items-center gap-2 bg-[#1A120D] px-3.5 py-2 rounded-xl border border-[#3A2A1E]">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-white">
                  {clientData?.visitCount || 1} {clientData?.visitCount === 1 ? 'visita' : 'visitas'}
                </span>
              </div>

              {/* Boton Salir / Cambiar */}
              <button
                onClick={handleResetSession}
                className="flex items-center gap-1.5 bg-[#1A120D] hover:bg-[#3A2A1E] text-stone-300 hover:text-white px-3 py-2 rounded-xl border border-[#3A2A1E] text-xs font-semibold transition-all"
                title="Cerrar sesion"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Salir</span>
              </button>
            </div>
          </header>

          {/* Alertas de Notificacion General */}
          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md animate-fade-in ${
              message.type === 'error' 
                ? 'bg-red-950/40 border-red-500/40 text-red-300' 
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {message.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span className="text-xs sm:text-sm font-medium">{message.text}</span>
            </div>
          )}

          {/* Grid Principal: Timbre Virtual & Agendar Visita */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* TARJETA 1: TIMBRE VIRTUAL (ATENCION INMEDIATA) */}
            <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#E29547]" />
                    Atencion Inmediata
                  </h2>
                  
                  {/* Badge de Estado del Local */}
                  {localStatus && (
                    <div className="flex items-center gap-2 bg-[#1A120D] px-3 py-1 rounded-full border border-[#3A2A1E]">
                      <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                        localStatus.status === 'LIBRE' 
                          ? 'bg-emerald-400' 
                          : localStatus.status === 'OCUPADO' 
                          ? 'bg-amber-400' 
                          : 'bg-red-400'
                      }`} />
                      <span className={`text-xs font-black tracking-wider uppercase ${
                        localStatus.status === 'LIBRE' 
                          ? 'text-emerald-400' 
                          : localStatus.status === 'OCUPADO' 
                          ? 'text-amber-400' 
                          : 'text-red-400'
                      }`}>
                        {localStatus.status}
                      </span>
                    </div>
                  )}
                </div>
                
                <p className="text-xs text-stone-400 mb-6">
                  Si ya te encuentras en la sala de espera, presiona el timbre para anunciarte.
                </p>
              </div>

              {/* Boton Gigante del Timbre */}
              <div className="py-4 text-center">
                <button
                  onClick={handleRingBell}
                  disabled={isLoading || localStatus?.status !== 'LIBRE'}
                  className={`w-full py-5 px-6 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-xl ${
                    localStatus?.status === 'LIBRE'
                      ? 'bg-[#E29547] hover:bg-[#F2A65A] text-white shadow-[#E29547]/30 hover:-translate-y-1 active:scale-95'
                      : 'bg-[#1A120D] text-stone-500 border border-[#3A2A1E] cursor-not-allowed opacity-60'
                  }`}
                >
                  <Bell className="w-6 h-6" />
                  <span>{isLoading ? 'Notificando...' : 'Tocar Timbre'}</span>
                </button>

                {localStatus?.status !== 'LIBRE' ? (
                  <p className="text-[11px] text-stone-400 mt-3">
                    El timbre se habilitara automaticamente cuando el puesto este LIBRE.
                  </p>
                ) : (
                  <p className="text-[11px] text-stone-400 mt-3">
                    El personal recibira un aviso sonoro y en pantalla de tu llegada.
                  </p>
                )}
              </div>
            </div>

            {/* TARJETA 2: AGENDAR VISITA (CITA APROXIMADA) */}
            <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <Calendar className="w-5 h-5 text-[#E29547]" />
                  Agendar Visita de Hoy
                </h2>
                <p className="text-xs text-stone-400 mb-4">
                  Reserva una hora aproximada para que el equipo reserve tu turno.
                </p>
              </div>

              {/* Mensajes del agendamiento */}
              {bookMessage.text && (
                <div className={`p-3.5 rounded-xl mb-4 flex items-center gap-2.5 border text-xs font-medium ${
                  bookMessage.type === 'error'
                    ? 'bg-red-950/40 border-red-500/40 text-red-300'
                    : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                }`}>
                  {bookMessage.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
                  <span>{bookMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleBook} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1">
                    Hora Estimada de Llegada
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
                    <input 
                      type="time" 
                      required 
                      value={expectedTime}
                      onChange={(e) => setExpectedTime(e.target.value)}
                      className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-3 py-3 text-sm font-semibold outline-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isBooking || !expectedTime}
                  className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-xl py-3.5 text-sm shadow-md shadow-[#E29547]/20 transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isBooking && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isBooking ? 'Agendando...' : 'Confirmar Cita para Hoy'}</span>
                </button>
              </form>
            </div>

          </div>

          {/* ======================================================== */}
          {/* CATALOGO DE SERVICIOS / PEINADOS */}
          {/* ======================================================== */}
          <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-[#3A2A1E]">
              <div className="p-2 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Catalogo de Peinados y Estilos</h3>
                <p className="text-xs text-stone-400">Modelos y disenos que realizamos en el salon</p>
              </div>
            </div>

            {gallery.length === 0 ? (
              <p className="text-stone-500 text-xs text-center py-8">
                No hay disenos en el catalogo por el momento.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map(item => (
                  <div 
                    key={item.id}
                    className="bg-[#1A120D] rounded-xl overflow-hidden border border-[#3A2A1E] flex flex-col group hover:border-[#E29547]/60 transition-all"
                  >
                    <div className="w-full aspect-square bg-[#2C1E16] overflow-hidden relative">
                      <img 
                        src={item.imageUrl} 
                        alt={item.title} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x400?text=Estilo' }}
                      />
                      {item.duration && (
                        <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded border border-white/10 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#E29547]" />
                          <span>{item.duration}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 flex flex-col flex-1 justify-between">
                      <h4 className="font-bold text-white text-xs line-clamp-2 leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[#E29547] font-black text-sm sm:text-base mt-2">
                        {formatCOP(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* PRODUCTOS DE VITRINA DISPONIBLES (HU-11) */}
          {/* ======================================================== */}
          <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-[#3A2A1E]">
              <div className="p-2 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Productos en Vitrina</h3>
                <p className="text-xs text-stone-400">Tratamientos, ceras y accesorios disponibles para compra directa</p>
              </div>
            </div>

            {products.length === 0 ? (
              <p className="text-stone-500 text-xs text-center py-8">
                No hay productos en vitrina registrados actualmente.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map(product => {
                  const isOut = product.stock <= 0;

                  return (
                    <div 
                      key={product.id}
                      className={`bg-[#1A120D] p-4 rounded-xl border flex flex-col justify-between transition-all ${
                        isOut ? 'border-red-950/40 opacity-70' : 'border-[#3A2A1E]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-bold text-white text-sm line-clamp-2">
                          {product.name}
                        </h4>
                        {isOut ? (
                          <span className="bg-red-950/80 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded border border-red-500/30 uppercase shrink-0">
                            Agotado
                          </span>
                        ) : (
                          <span className="bg-emerald-950/80 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 uppercase shrink-0">
                            Disponible
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#3A2A1E]/50 flex items-center justify-between">
                        <span className="text-[11px] text-stone-400">Precio</span>
                        <p className="text-base font-black text-[#E29547]">
                          {formatCOP(product.salePrice)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
