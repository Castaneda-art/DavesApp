import { useState, useEffect } from 'react';
import { 
  UserPlus, 
  Users, 
  Mail, 
  Phone, 
  Lock, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Plus, 
  X, 
  Loader2,
  UserCheck
} from 'lucide-react';

export default function ColaboradorasAdmin() {
  const [colaboradoras, setColaboradoras] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  });

  const fetchColaboradoras = async () => {
    try {
      const token = localStorage.getItem('salon_token');
      const res = await fetch('https://davesapp.onrender.com/api/colaboradoras', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await res.json();
      if (result.success) {
        setColaboradoras(result.data);
      }
    } catch (error) {
      console.error('Error fetching colaboradoras:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchColaboradoras();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('salon_token');
      const res = await fetch('https://davesapp.onrender.com/api/colaboradoras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const result = await res.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Colaboradora registrada con éxito en el sistema' });
        setColaboradoras(prev => [result.data, ...prev]);
        setFormData({ name: '', phone: '', email: '', password: '' });
        setIsFormOpen(false);
        setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Error al registrar colaboradora' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión con el servidor' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* CABECERA PRINCIPAL */}
      <header className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#E29547]/15 rounded-xl border border-[#E29547]/30 text-[#E29547]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Gestión de Colaboradoras
            </h1>
            <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
              Administración del equipo de trabajo y credenciales de acceso
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#E29547]/20 transition-all active:scale-95"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          <span>{isFormOpen ? 'Cerrar Formulario' : 'Nueva Colaboradora'}</span>
        </button>
      </header>

      {/* MENSAJE DE ESTADO */}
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

      {/* FORMULARIO DESPLEGABLE */}
      {isFormOpen && (
        <div className="bg-[#2C1E16] p-5 sm:p-7 rounded-2xl border border-[#E29547]/40 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#E29547]" />
              Registrar Nueva Colaboradora
            </h2>
            <span className="text-xs bg-[#1A120D] text-stone-400 px-2.5 py-1 rounded-full border border-[#3A2A1E]">
              Rol: COLABORADORA
            </span>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Nombre Completo
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej. Carolina Lopez"
                className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 text-sm placeholder:text-stone-600 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Numero de Telefono
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 312 987 6543"
                  className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Correo Electrónico (Usuario)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="carolina@davesapp.com"
                  className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-9 pr-3 py-3 text-sm placeholder:text-stone-600 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Contraseña Inicial
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-500 absolute left-3 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full bg-[#1A120D] text-white border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-9 pr-10 py-3 text-sm placeholder:text-stone-600 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-stone-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#3A2A1E] text-stone-400 hover:text-white text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-[#E29547] hover:bg-[#F2A65A] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? 'Registrando...' : 'Confirmar Registro'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LISTADO DE COLABORADORAS */}
      <div className="bg-[#2C1E16] p-4 sm:p-6 rounded-2xl border border-[#3A2A1E] shadow-xl">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#3A2A1E]">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#E29547]" />
            Equipo Registrado
          </h2>
          <span className="bg-[#1A120D] text-xs font-bold px-3 py-1 rounded-full border border-[#3A2A1E] text-[#E29547]">
            {colaboradoras.length} activas
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center">
            <Loader2 className="w-8 h-8 text-[#E29547] animate-spin mx-auto mb-2" />
            <p className="text-xs text-stone-400">Cargando equipo de colaboradoras...</p>
          </div>
        ) : colaboradoras.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#3A2A1E] rounded-xl bg-[#1A120D]/40">
            <Users className="w-10 h-10 text-stone-600 mx-auto mb-2" />
            <p className="text-stone-400 text-xs font-medium">No hay colaboradoras registradas todavía.</p>
          </div>
        ) : (
          <>
            {/* VISTA MOBILE: CARDS COMPACTAS */}
            <div className="grid grid-cols-1 gap-3 sm:hidden">
              {colaboradoras.map(c => (
                <div 
                  key={c.id}
                  className="bg-[#1A120D] p-4 rounded-xl border border-[#3A2A1E] flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#E29547]/20 border border-[#E29547]/30 text-[#E29547] flex items-center justify-center font-bold text-sm shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm leading-tight">{c.name}</h3>
                        <p className="text-xs text-stone-400 mt-0.5">{c.email}</p>
                      </div>
                    </div>

                    <span className="bg-[#E29547]/20 text-[#E29547] border border-[#E29547]/30 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                      {c.role}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#3A2A1E]/60 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-stone-400">
                      <Phone className="w-4 h-4 text-[#E29547] shrink-0" />
                      <span>{c.phone || 'Sin teléfono'}</span>
                    </div>
                    {c.phone && (
                      <a 
                        href={`tel:${c.phone}`}
                        className="bg-[#E29547]/15 text-[#E29547] text-[11px] font-bold px-2.5 py-1 rounded hover:bg-[#E29547] hover:text-white transition-colors"
                      >
                        Llamar
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                    <Calendar className="w-3 h-3" />
                    <span>Ingreso: {new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* VISTA TABLET / DESKTOP: TABLA ELEGANTE */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#3A2A1E] text-stone-400 text-xs uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Colaboradora</th>
                    <th className="pb-3 font-semibold">Teléfono</th>
                    <th className="pb-3 font-semibold">Rol</th>
                    <th className="pb-3 font-semibold">Fecha de Ingreso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3A2A1E]">
                  {colaboradoras.map(c => (
                    <tr key={c.id} className="hover:bg-[#1A120D]/60 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#E29547]/20 border border-[#E29547]/30 text-[#E29547] flex items-center justify-center font-bold text-sm shrink-0">
                            {c.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white leading-tight">{c.name}</p>
                            <span className="text-xs text-stone-400">{c.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-stone-300">
                        {c.phone ? (
                          <a 
                            href={`tel:${c.phone}`} 
                            className="text-stone-300 hover:text-[#E29547] transition-colors flex items-center gap-1.5"
                          >
                            <Phone className="w-4 h-4 text-[#E29547] shrink-0" />
                            <span>{c.phone}</span>
                          </a>
                        ) : (
                          <span className="text-stone-600 italic">Sin registrar</span>
                        )}
                      </td>
                      <td className="py-4">
                        <span className="bg-[#E29547]/15 text-[#E29547] border border-[#E29547]/30 text-xs px-2.5 py-1 rounded-md font-bold">
                          {c.role}
                        </span>
                      </td>
                      <td className="py-4 text-stone-400">
                        <span className="flex items-center gap-1.5 text-xs">
                          <Calendar className="w-4 h-4 text-stone-500 shrink-0" />
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

    </div>
  );
}
