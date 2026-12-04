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
  ChevronRight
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
  const [message, setMessage] = useState({ type: '', text: '' });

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
        setBookMessage({ type: 'success', text: `¡Cita agendada para hoy a las ${expectedTime}! Te esperamos con gusto.` });
        setExpectedTime('');
        setTimeout(() => setBookMessage({ type: '', text: '' }), 6000);
      } else {
        setBookMessage({ type: 'error', text: result.message || 'Error al agendar la cita.' });
      }
    } catch (e) {
      setBookMessage({ type: 'error', text: 'Error de conexión con el servidor.' });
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
        if (galleryData.success && galleryData.data) {
          setGallery(galleryData.data);
        }

        const productsData = await productsRes.json();
        if (productsData.success && productsData.data) {
          setProducts(productsData.data);
        }
      } catch (e) {
        console.error('Error obteniendo datos iniciales', e);
      }
    };
    fetchData();

    const interval = setInterval(fetchData, 12000);
    return () => clearInterval(interval);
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
        setMessage({ type: 'error', text: 'No se pudo verificar el número telefónico.' });
      }
    } catch (e) {
      setMessage({ type: 'error', text: 'Error de conexión con el servidor.' });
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
        body: JSON.stringify({ name, phone, notes: 'Registro autónomo vía Kiosko digital', seasonTag })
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
        text: '¡Aviso sonoro enviado al barbero! Toma asiento, en unos instantes serás atendido.' 
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 8000);
    } catch (e) {
      setMessage({ type: 'error', text: 'No se pudo enviar la notificación. Intenta de nuevo.' });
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

  const isFree = localStatus?.status === 'LIBRE';

  return (
    <div 
      className={step !== 'VALIDATED' 
        ? "relative min-h-screen w-full bg-cover bg-center flex items-center justify-center font-sans text-stone-100 p-4" 
        : "min-h-screen w-full bg-[#150E08] text-stone-100 p-3.5 sm:p-6 lg:p-8 font-sans pb-24 md:pb-8"
      }
      style={step !== 'VALIDATED' ? { backgroundImage: "url('https://pub-f33fcc608cb6407cb590042f167dab55.r2.dev/barber-shop-attributes-doodle-seamless-pattern_1284-11894.avif')" } : {}}
    >
      {step !== 'VALIDATED' && (
        <div className="absolute inset-0 bg-[#150E08]/92 backdrop-blur-md z-0" />
      )}

      {/* ======================================================== */}
      {/* VISTAS DE ENTRADA AL KIOSKO (TELÉFONO / REGISTRO) */}
      {/* ======================================================== */}
      {step !== 'VALIDATED' ? (
        <div className="relative z-10 bg-[#2C1E16] p-6 sm:p-10 rounded-3xl shadow-2xl border border-[#3A2A1E] max-w-md w-full mx-auto animate-fade-in my-auto">
          
          {/* Logo y Encabezado de Marca */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-[#E29547]/15 rounded-2xl border border-[#E29547]/30 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Sparkles className="w-8 h-8 text-[#E29547]" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              DavesApp
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-1">
              Kiosko digital de atención y recepción
            </p>
          </div>

          {/* Alertas */}
          {message.text && (
            <div className={`p-4 rounded-xl mb-5 flex items-start gap-3 border text-xs sm:text-sm font-semibold ${
              message.type === 'error' 
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300' 
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {message.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          {/* PASO 1: DIGITAR TELÉFONO */}
          {step === 'PHONE_INPUT' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-[#1A120D] p-4 rounded-2xl border border-[#3A2A1E] text-center">
                <Phone className="w-8 h-8 text-[#E29547] mx-auto mb-2 opacity-90" />
                <h2 className="text-sm font-bold text-white">Identifícate con tu Celular</h2>
                <p className="text-xs text-stone-400 mt-0.5">
                  Toca el timbre para avisar tu llegada o agenda tu turno para hoy
                </p>
              </div>

              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5 text-center">
                    Número de Celular
                  </label>
                  <input 
                    type="tel" 
                    required 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="300 123 4567"
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-2xl p-4 text-center text-xl sm:text-2xl font-black tracking-wider sm:tracking-widest placeholder:text-stone-700 outline-none transition-all"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading || phone.length < 7}
                  className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-2xl py-4 text-base shadow-lg shadow-[#E29547]/20 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                  <span>{isLoading ? 'Verificando...' : 'Entrar al Kiosko'}</span>
                </button>
              </form>
            </div>
          )}

          {/* PASO 2: REGISTRO DE CLIENTE NUEVO */}
          {step === 'REGISTER' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-[#1A120D] p-4 rounded-2xl border border-[#3A2A1E] text-center">
                <UserIcon className="w-8 h-8 text-[#E29547] mx-auto mb-2 opacity-90" />
                <h2 className="text-base font-bold text-white">¡Primera Visita!</h2>
                <p className="text-xs text-stone-400 mt-0.5">
                  Regístrate en segundos para acumular puntos y beneficios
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
                    Temporada Especial
                  </label>
                  <select 
                    value={seasonTag}
                    onChange={(e) => setSeasonTag(e.target.value)}
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm outline-none"
                  >
                    <option value="Ninguna">Ninguna</option>
                    <option value="Amor y Amistad">Amor y Amistad</option>
                    <option value="Maratón Diciembre">Maratón Diciembre</option>
                    <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                    <option value="Día de la Madre">Día de la Madre</option>
                  </select>
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading || !name}
                  className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-2xl py-3.5 text-sm shadow-lg shadow-[#E29547]/20 transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isLoading ? 'Creando perfil...' : 'Confirmar Registro y Continuar'}</span>
                </button>

                <button 
                  type="button" 
                  onClick={() => setStep('PHONE_INPUT')}
                  className="w-full text-stone-400 hover:text-white text-xs font-semibold py-2 transition-colors"
                >
                  Volver atrás
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        /* ======================================================== */
        /* HUB PRINCIPAL DEL KIOSKO (CLIENTE IDENTIFICADO) */
        /* ======================================================== */
        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
          
          {/* Barra Superior del Kiosko */}
          <header className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#E29547]/20 border border-[#E29547]/30 text-[#E29547] flex items-center justify-center font-black text-xl shrink-0">
                {clientData?.name ? clientData.name.charAt(0).toUpperCase() : 'C'}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  ¡Hola, <span className="text-[#E29547]">{clientData?.name ? clientData.name.split(' ')[0] : 'Cliente'}</span>!
                </h1>
                <p className="text-xs text-stone-400 mt-0.5">
                  Bienvenido a la experiencia DavesApp
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
              {/* Badge de Fidelización */}
              <div className="flex items-center gap-2 bg-[#1A120D] px-3.5 py-2 rounded-xl border border-[#3A2A1E]">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-white">
                  {clientData?.visitCount || 1} {clientData?.visitCount === 1 ? 'visita' : 'visitas'}
                </span>
              </div>

              {/* Botón Salir / Finalizar Sesión */}
              <button
                onClick={handleResetSession}
                className="flex items-center gap-1.5 bg-[#1A120D] hover:bg-[#3A2A1E] text-stone-300 hover:text-white px-3 py-2 rounded-xl border border-[#3A2A1E] text-xs font-semibold transition-all active:scale-95"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Finalizar</span>
              </button>
            </div>
          </header>

          {/* Alertas */}
          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border shadow-md animate-fade-in ${
              message.type === 'error' 
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300' 
                : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            }`}>
              {message.type === 'error' ? <AlertCircle className="w-5 h-5 shrink-0" /> : <CheckCircle className="w-5 h-5 shrink-0" />}
              <span className="text-xs sm:text-sm font-semibold">{message.text}</span>
            </div>
          )}

          {/* HERO PRINCIPAL DEL KIOSKO: EL TIMBRE VIRTUAL COMO PROTAGONISTA */}
          <section className="bg-gradient-to-b from-[#2C1E16] to-[#1A120D] rounded-3xl border border-[#3A2A1E] p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden">
            <div className="max-w-xl mx-auto space-y-4">
              
              {/* Badge de Disponibilidad de la Silla */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A120D] border border-[#3A2A1E] shadow-sm">
                <span className={`w-2.5 h-2.5 rounded-full ${isFree ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                  {isFree ? 'Barbero Disponible para Atención' : 'Silla Ocupada Actualmente'}
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {isFree ? '¡Estamos Listos para Atenderte!' : 'Barbero Atendiendo en Silla'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-400 mt-1">
                  {isFree 
                    ? 'Si ya estás en la sala de espera, presiona el botón para avisarle al barbero.' 
                    : 'Por favor, toma asiento. En cuanto se desocupe la silla, el botón se habilitará de inmediato.'}
                </p>
              </div>

              {/* BOTÓN PROTAGONISTA DEL TIMBRE */}
              <div className="py-3">
                <button
                  onClick={handleRingBell}
                  disabled={isLoading || !isFree}
                  className={`w-full max-w-md mx-auto py-4 sm:py-5 px-5 sm:px-6 rounded-2xl font-black text-base sm:text-lg leading-snug flex items-center justify-center gap-3 transition-all duration-300 shadow-2xl ${
                    isFree
                      ? 'bg-[#E29547] hover:bg-[#F2A65A] text-white shadow-[#E29547]/30 hover:scale-[1.02] active:scale-95'
                      : 'bg-[#2C1E16] text-stone-500 border border-[#3A2A1E] cursor-not-allowed opacity-60'
                  }`}
                >
                  <Bell className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                  <span>{isLoading ? 'Notificando...' : 'Tocar Timbre para Atención Inmediata'}</span>
                </button>
              </div>

            </div>
          </section>

          {/* AGENDAR CITA PARA HOY (SUB-HERO KIOSKO) */}
          <section className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-[#3A2A1E]">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#E29547]" />
                  Agendar Turno para Hoy
                </h3>
                <p className="text-xs text-stone-400">
                  Reserva tu hora aproximada de llegada para que el barbero te reserve el turno
                </p>
              </div>
            </div>

            {bookMessage.text && (
              <div className={`p-3.5 rounded-xl mb-4 flex items-center gap-2.5 border text-xs font-semibold ${
                bookMessage.type === 'error'
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              }`}>
                {bookMessage.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
                <span>{bookMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleBook} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                  Selecciona la Hora de Llegada
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input 
                    type="time" 
                    required 
                    value={expectedTime}
                    onChange={(e) => setExpectedTime(e.target.value)}
                    className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-3 py-3 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isBooking || !expectedTime}
                className="w-full bg-[#E29547] hover:bg-[#F2A65A] text-white font-bold rounded-xl py-3 px-4 text-sm shadow-md shadow-[#E29547]/20 transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 h-[46px]"
              >
                {isBooking && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isBooking ? 'Agendando...' : 'Confirmar Cita para Hoy'}</span>
              </button>
            </form>
          </section>

          {/* ======================================================== */}
          {/* CATÁLOGO DE ESTILOS Y PEINADOS */}
          {/* ======================================================== */}
          <section className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-[#3A2A1E]">
              <div className="p-2 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">Catálogo de Peinados y Estilos</h3>
                <p className="text-xs text-stone-400">Diseños profesionales realizados en nuestro salón</p>
              </div>
            </div>

            {gallery.length === 0 ? (
              <p className="text-stone-500 text-xs text-center py-6">
                No hay diseños en el catálogo por el momento.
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
          </section>

          {/* ======================================================== */}
          {/* PRODUCTOS DE VITRINA DISPONIBLES */}
          {/* ======================================================== */}
          <section className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#3A2A1E] shadow-xl">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-[#3A2A1E]">
              <div className="p-2 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">Productos en Vitrina</h3>
                <p className="text-xs text-stone-400">Tratamientos, ceras y accesorios disponibles para compra inmediata</p>
              </div>
            </div>

            {products.length === 0 ? (
              <p className="text-stone-500 text-xs text-center py-6">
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
                        isOut ? 'border-rose-950/40 opacity-70' : 'border-[#3A2A1E]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-bold text-white text-sm line-clamp-2">
                          {product.name}
                        </h4>
                        {isOut ? (
                          <span className="bg-rose-950/80 text-rose-400 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-500/30 uppercase shrink-0">
                            Agotado
                          </span>
                        ) : (
                          <span className="bg-emerald-950/80 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 uppercase shrink-0">
                            Disponible en salón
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
          </section>

        </div>
      )}

    </div>
  );
}
