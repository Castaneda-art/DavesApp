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
  Inbox
} from 'lucide-react';

export default function Clientes() {
  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showMobileForm, setShowMobileForm] = useState(false);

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
        setFormData({ name: '', phone: '', notes: '' });
        setShowMobileForm(false);
      }
    } catch (error) {
      console.error('Error posting client:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredClients = clients.filter(client => 
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (client.phone && client.phone.includes(searchQuery))
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Base de Datos
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Directorio de Clientes
          </h2>
          <p className="text-white/60 text-xs sm:text-sm mt-0.5">
            Registro de formulas de colorimetria, historial y contacto directo.
          </p>
        </div>

        {/* BOTON EXPANDIR FORMULARIO EN MOVIL */}
        <button
          onClick={() => setShowMobileForm(!showMobileForm)}
          className="lg:hidden w-full sm:w-auto bg-[#E29547] hover:bg-[#F2A65A] text-white py-3 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E29547]/20 active:scale-95 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showMobileForm ? 'Ocultar Formulario' : 'Nuevo Cliente'}</span>
          {showMobileForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </header>

      {/* BARRA DE BUSQUEDA Y FILTRADO INMEDIATO */}
      <section className="bg-[#2C1E16] p-4 rounded-2xl border border-[#3A2A1E] shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3.5" />
          <input 
            type="text"
            placeholder="Buscar por nombre o numero de telefono..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#1A120D] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl pl-10 pr-4 py-3 placeholder:text-white/30 transition-all"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-white/60 px-1">
          <span>Total en agenda: <strong className="text-white font-bold">{clients.length}</strong></span>
          <span className="text-[#3A2A1E]">|</span>
          <span>Resultados: <strong className="text-[#E29547] font-bold">{filteredClients.length}</strong></span>
        </div>
      </section>

      {/* CONTENIDO SPLIT: FORMULARIO + DIRECTORIO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* FORMULARIO DE REGISTRO (COLAPSIBLE EN MOVIL, FIJO EN DESKTOP) */}
        <div className={`lg:col-span-5 bg-[#2C1E16] p-4 sm:p-6 sm:p-8 rounded-2xl shadow-xl border border-[#3A2A1E] ${
          showMobileForm ? 'block animate-fade-in' : 'hidden lg:block'
        }`}>
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#3A2A1E]">
            <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Ficha de Cliente</h3>
              <p className="text-xs text-white/50">Crea un nuevo perfil para visitas y colorimetria</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
                Nombre Completo
              </label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej. Ana Perez"
                className="bg-[#1A120D] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl p-3 w-full transition-all placeholder:text-white/30"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider">
                Telefono de Contacto
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-white/40 absolute left-3.5 top-3.5" />
                <input 
                  type="tel" 
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 300 123 4567"
                  className="bg-[#1A120D] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl pl-10 pr-3 py-3 w-full transition-all placeholder:text-white/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5 uppercase tracking-wider flex items-center justify-between">
                <span>Notas Tecnicas / Formula</span>
                <span className="text-[10px] text-white/40 lowercase">opcional</span>
              </label>
              <textarea 
                rows="4"
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Ej. Tono base 7.1 con peroxido 20V. Cuero cabelludo sensible. Prefiere corte a tijera."
                className="bg-[#1A120D] text-white text-sm focus:ring-2 focus:ring-[#E29547] border border-[#3A2A1E] rounded-xl p-3 w-full transition-all resize-y min-h-[110px] placeholder:text-white/30"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full mt-2 bg-[#E29547] hover:bg-[#F2A65A] text-white py-3.5 rounded-xl font-bold text-sm sm:text-base transition-all shadow-lg shadow-[#E29547]/20 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? 'Guardando perfil...' : 'Registrar Cliente'}
            </button>
          </form>
        </div>

        {/* DIRECTORIO DE CLIENTES (LISTA / CARDS) */}
        <div className="lg:col-span-7 bg-[#2C1E16] p-4 sm:p-6 sm:p-8 rounded-2xl shadow-xl border border-[#3A2A1E] flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#3A2A1E]">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">Directorio</h3>
              <p className="text-xs text-white/50">Fichas tecnicas y contacto directo</p>
            </div>
            <span className="text-xs font-semibold bg-[#1A120D] text-[#E29547] px-2.5 py-1 rounded-full border border-[#3A2A1E]">
              {filteredClients.length} visibles
            </span>
          </div>
          
          <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredClients.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 opacity-60 text-center my-6">
                <Inbox className="w-12 h-12 text-gray-400 mb-3" />
                <p className="text-gray-400 text-sm font-medium">
                  {clients.length === 0 
                    ? 'No hay clientes registrados todavia.' 
                    : 'No se encontraron clientes con ese criterio de busqueda.'}
                </p>
                <p className="text-xs text-gray-500 mt-1">Registra nuevos clientes para almacenar sus preferencias y visitas.</p>
              </div>
            ) : (
              filteredClients.map(client => (
                <div 
                  key={client.id} 
                  className="p-4 bg-[#1A120D] rounded-xl border border-[#3A2A1E] hover:border-[#E29547]/50 transition-all shadow-sm flex flex-col gap-3"
                >
                  {/* Encabezado de la ficha */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#2C1E16] border border-[#3A2A1E] text-[#E29547] font-extrabold flex items-center justify-center text-sm shadow">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-base leading-tight">
                          {client.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-white/50 mt-0.5">
                          <span>{client.visitCount || 1} visita(s)</span>
                          {client.seasonTag && client.seasonTag !== 'Ninguna' && (
                            <>
                              <span>|</span>
                              <span className="text-[#E29547] font-semibold">{client.seasonTag}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Boton de llamada rapida 1-tap en movil */}
                    {client.phone ? (
                      <a 
                        href={`tel:${client.phone}`}
                        className="bg-[#2C1E16] hover:bg-[#3A2A1E] text-green-400 border border-green-500/20 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
                        title="Llamar al cliente"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{client.phone}</span>
                        <span className="sm:hidden">Llamar</span>
                      </a>
                    ) : (
                      <span className="text-xs text-white/30 italic">Sin numero</span>
                    )}
                  </div>
                  
                  {/* Notas de colorimetria / tecnicas */}
                  {client.notes && (
                    <div className="bg-[#2C1E16]/80 p-3 rounded-xl border border-[#3A2A1E]">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E29547] uppercase tracking-wider mb-1">
                        <FileText className="w-3 h-3" />
                        <span>Notas Tecnicas y Formulas</span>
                      </div>
                      <p className="text-xs sm:text-sm text-white/90 whitespace-pre-wrap leading-relaxed">
                        {client.notes}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-[11px] text-white/40 pt-1 border-t border-[#3A2A1E]/40">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#E29547]" />
                      Registrado: {new Date(client.createdAt).toLocaleDateString()}
                    </span>
                    <span className="text-[#E29547] font-semibold">
                      Cliente Activo
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
