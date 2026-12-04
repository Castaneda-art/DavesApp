import { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  FileText, 
  Calendar, 
  Sparkles, 
  Star,
  ChevronDown,
  ChevronUp,
  Inbox,
  X,
  Loader2,
  CheckCircle2
} from 'lucide-react';

export default function Clientes() {
  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: '',
    seasonTag: 'Ninguna'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showMobileForm, setShowMobileForm] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState('');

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
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setFeedbackMsg('');

    try {
      const res = await fetch('https://davesapp.onrender.com/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      
      if (result.success) {
        setClients((prev) => [...prev, result.data].sort((a, b) => a.name.localeCompare(b.name)));
        setFormData({ name: '', phone: '', notes: '', seasonTag: 'Ninguna' });
        setShowMobileForm(false);
        setFeedbackMsg('Cliente registrado exitosamente');
        setTimeout(() => setFeedbackMsg(''), 4000);
      }
    } catch (error) {
      console.error('Error posting client:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleNote = (id) => {
    setExpandedNotes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (client.phone && client.phone.includes(searchQuery))
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 shrink-0" />
              Directorio Central
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Fichas de Clientes
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
            Registro de fórmulas, colorimetría y fidelización de visitas
          </p>
        </div>

        {/* BOTON EXPANDIR FORMULARIO EN MOVIL */}
        <button
          onClick={() => setShowMobileForm(!showMobileForm)}
          className="lg:hidden w-full sm:w-auto bg-[#E29547] hover:bg-[#F2A65A] text-white py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E29547]/20 active:scale-95 transition-all"
        >
          {showMobileForm ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          <span>{showMobileForm ? 'Cerrar Formulario' : 'Nuevo Cliente'}</span>
        </button>
      </header>

      {/* MENSAJE DE CONFIRMACION */}
      {feedbackMsg && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 rounded-xl flex items-center gap-2 text-xs font-semibold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* BARRA DE BÚSQUEDA CON LIMPIEZA INMEDIATA */}
      <section className="bg-[#2C1E16] p-4 rounded-2xl border border-[#3A2A1E] shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
          <input 
            type="text" 
            placeholder="Buscar por nombre o número de teléfono..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-10 py-2.5 placeholder:text-stone-600 outline-none transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3 text-stone-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-stone-400 px-1">
          <span>Total: <strong className="text-white font-bold">{clients.length}</strong></span>
          <span className="text-stone-700">|</span>
          <span>Visibles: <strong className="text-[#E29547] font-bold">{filteredClients.length}</strong></span>
        </div>
      </section>

      {/* CONTENIDO SPLIT: FORMULARIO + DIRECTORIO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* FORMULARIO DE REGISTRO */}
        <div className={`lg:col-span-5 bg-[#2C1E16] p-4 sm:p-6 rounded-2xl shadow-xl border border-[#3A2A1E] ${
          showMobileForm ? 'block animate-fade-in' : 'hidden lg:block'
        }`}>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Ficha de Cliente
              </h2>
            </div>
            <span className="text-xs text-stone-400">Nuevo perfil</span>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Nombre Completo
              </label>
              <input 
                type="text" 
                required 
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej. Ana María Pérez"
                className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 placeholder:text-stone-600 outline-none transition-all"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Teléfono de Contacto
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
                <input 
                  type="tel" 
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 300 123 4567"
                  className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl pl-10 pr-3 py-3 placeholder:text-stone-600 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
                Temporada de Preferencia
              </label>
              <select
                value={formData.seasonTag}
                onChange={e => setFormData({ ...formData, seasonTag: e.target.value })}
                className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 outline-none"
              >
                <option value="Ninguna">Ninguna</option>
                <option value="Amor y Amistad">Amor y Amistad</option>
                <option value="Maratón Diciembre">Maratón Diciembre</option>
                <option value="Fiestas de Empresa">Fiestas de Empresa</option>
                <option value="Día de la Madre">Día de la Madre</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Notas Técnicas y Fórmulas</span>
                <span className="text-[10px] text-stone-500 lowercase">opcional</span>
              </label>
              <textarea 
                rows="3"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Ej. Tono base 7.1 con peróxido 20V. Prefiere corte a tijera."
                className="w-full bg-[#1A120D] text-white text-sm border border-[#3A2A1E] focus:border-[#E29547] rounded-xl p-3 placeholder:text-stone-600 outline-none resize-y"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-2 bg-[#E29547] hover:bg-[#F2A65A] text-white py-3.5 rounded-xl font-bold text-sm sm:text-base transition-all shadow-lg shadow-[#E29547]/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? 'Guardando...' : 'Registrar Cliente'}</span>
            </button>
          </form>
        </div>

        {/* DIRECTORIO DE CLIENTES */}
        <div className="lg:col-span-7 bg-[#2C1E16] p-4 sm:p-6 rounded-2xl shadow-xl border border-[#3A2A1E] flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Directorio Activo
              </h2>
              <p className="text-xs text-stone-400">
                Fichas ordenadas alfabéticamente con acceso telefónico
              </p>
            </div>
            <span className="text-xs font-bold bg-[#1A120D] text-[#E29547] px-2.5 py-1 rounded-full border border-[#3A2A1E]">
              {filteredClients.length} fichas
            </span>
          </div>
          
          <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredClients.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-10 border border-dashed border-[#3A2A1E] rounded-xl text-center my-6">
                <Inbox className="w-10 h-10 text-stone-600 mb-2" />
                <p className="text-stone-400 text-xs font-medium">
                  {clients.length === 0 
                    ? 'No hay clientes registrados todavía.' 
                    : 'No se encontraron clientes con ese criterio.'}
                </p>
              </div>
            ) : (
              filteredClients.map(client => {
                const isLongNote = client.notes && client.notes.length > 100;
                const isExpanded = !!expandedNotes[client.id];

                return (
                  <div 
                    key={client.id} 
                    className="p-4 bg-[#1A120D] rounded-xl border border-[#3A2A1E] hover:border-[#E29547]/50 transition-all shadow-sm flex flex-col gap-3"
                  >
                    {/* Encabezado de la ficha: Nombre, Visitas, Llamada */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#2C1E16] border border-[#3A2A1E] text-[#E29547] font-black flex items-center justify-center text-sm shrink-0">
                          {client.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-white text-base leading-tight truncate">
                            {client.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs text-stone-400 mt-0.5">
                            <span className="flex items-center gap-1 text-[#E29547] font-bold">
                              <Star className="w-3 h-3 fill-[#E29547]" />
                              {client.visitCount || 1} visita(s)
                            </span>
                            {client.seasonTag && client.seasonTag !== 'Ninguna' && (
                              <>
                                <span>|</span>
                                <span className="text-stone-300 font-medium">{client.seasonTag}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Botón de llamada rápida 1-tap */}
                      {client.phone ? (
                        <a 
                          href={`tel:${client.phone}`}
                          className="bg-[#2C1E16] hover:bg-[#3A2A1E] text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
                          title="Llamar al cliente"
                        >
                          <Phone className="w-4 h-4 shrink-0" />
                          <span className="hidden sm:inline">{client.phone}</span>
                          <span className="sm:hidden">Llamar</span>
                        </a>
                      ) : (
                        <span className="text-xs text-stone-600 italic shrink-0">Sin número</span>
                      )}
                    </div>
                    
                    {/* Notas técnicas y de colorimetría */}
                    {client.notes && (
                      <div className="bg-[#2C1E16]/70 p-3 rounded-xl border border-[#3A2A1E]">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#E29547] uppercase tracking-wider mb-1">
                          <span className="flex items-center gap-1.5">
                            <FileText className="w-3 h-3" />
                            Notas y Fórmulas:
                          </span>
                          {isLongNote && (
                            <button
                              type="button"
                              onClick={() => toggleNote(client.id)}
                              className="text-[10px] text-stone-400 hover:text-white underline lowercase"
                            >
                              {isExpanded ? 'reducir' : 'ver más'}
                            </button>
                          )}
                        </div>
                        <p className={`text-xs text-stone-200 leading-relaxed whitespace-pre-wrap ${
                          isLongNote && !isExpanded ? 'line-clamp-2' : ''
                        }`}>
                          {client.notes}
                        </p>
                      </div>
                    )}
                    
                    {/* Pie de ficha */}
                    <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-[#3A2A1E]/50">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-stone-600" />
                        Registrado: {new Date(client.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-stone-400 font-medium">
                        ID: #{client.id.slice(0, 6)}
                      </span>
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
