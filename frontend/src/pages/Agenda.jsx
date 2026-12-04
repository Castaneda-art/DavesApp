import { useState, useEffect } from 'react';
import { 
  Calendar, 
  CheckCircle, 
  XCircle, 
  CalendarX, 
  Clock, 
  Phone, 
  Check, 
  X, 
  Users,
  Sparkles,
  Loader2,
  ChevronRight
} from 'lucide-react';

export default function Agenda() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDIENTE' | 'COMPLETADO' | 'CANCELADO'
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAppointments = async () => {
    try {
      const res = await fetch('https://davesapp.onrender.com/api/appointments');
      const result = await res.json();
      if (result.success) {
        setAppointments(result.data);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`https://davesapp.onrender.com/api/appointments/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const result = await res.json();
      if (result.success) {
        await fetchAppointments();
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDIENTE': 
        return {
          bg: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
          dot: 'bg-amber-400',
          label: 'Por Llegar'
        };
      case 'COMPLETADO': 
        return {
          bg: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
          dot: 'bg-emerald-400',
          label: 'Atendido'
        };
      case 'CANCELADO': 
        return {
          bg: 'bg-rose-950/40 border-rose-500/30 text-rose-400',
          dot: 'bg-rose-500',
          label: 'Cancelado'
        };
      default: 
        return {
          bg: 'bg-stone-800 border-stone-600 text-stone-300',
          dot: 'bg-stone-400',
          label: status
        };
    }
  };

  // Contadores para filtros
  const totalCount = appointments.length;
  const pendingAppointments = appointments.filter(a => a.status === 'PENDIENTE');
  const pendingCount = pendingAppointments.length;
  const completedCount = appointments.filter(a => a.status === 'COMPLETADO').length;
  const cancelledCount = appointments.filter(a => a.status === 'CANCELADO').length;

  // Identificar el proximo turno pendiente
  const nextAppointmentId = pendingAppointments.length > 0 ? pendingAppointments[0].id : null;

  const filteredAppointments = appointments.filter(appt => {
    if (statusFilter === 'ALL') return true;
    return appt.status === statusFilter;
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 animate-fade-in pb-24 md:pb-8">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 shrink-0" />
              Gestión de Turnos
            </span>
            <span className="text-stone-600 text-xs">|</span>
            <span className="text-stone-400 text-xs capitalize">
              {new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Agenda del Día
          </h1>
          <p className="text-stone-400 text-xs sm:text-sm mt-0.5">
            Control de reservas programadas y recepción de clientes en salón
          </p>
        </div>

        {/* PRÓXIMO TURNO INDICADOR HERO */}
        {pendingCount > 0 && (
          <div className="bg-[#2C1E16] p-3 px-4 rounded-xl border border-[#E29547]/40 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E29547]/15 text-[#E29547] flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                Siguiente Atención:
              </p>
              <p className="text-xs sm:text-sm font-black text-white">
                {pendingAppointments[0].expectedTime} - <span className="text-[#E29547]">{pendingAppointments[0].clientName}</span>
              </p>
            </div>
          </div>
        )}
      </header>

      {/* METRICAS DE ESTADO / FILTROS RAPIDOS */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all active:scale-95 ${
            statusFilter === 'ALL'
              ? 'bg-[#E29547] border-[#E29547] text-white shadow-lg shadow-[#E29547]/20'
              : 'bg-[#2C1E16] border-[#3A2A1E] text-stone-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">
            Todas las Citas
          </span>
          <p className="text-2xl font-black mt-1 text-white">{totalCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('PENDIENTE')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all active:scale-95 ${
            statusFilter === 'PENDIENTE'
              ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-600/20'
              : 'bg-[#2C1E16] border-[#3A2A1E] text-stone-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">
            Por Llegar (Cola)
          </span>
          <p className="text-2xl font-black mt-1 text-amber-400">{pendingCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('COMPLETADO')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all active:scale-95 ${
            statusFilter === 'COMPLETADO'
              ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/20'
              : 'bg-[#2C1E16] border-[#3A2A1E] text-stone-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">
            Atendidos
          </span>
          <p className="text-2xl font-black mt-1 text-emerald-400">{completedCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('CANCELADO')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all active:scale-95 ${
            statusFilter === 'CANCELADO'
              ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/20'
              : 'bg-[#2C1E16] border-[#3A2A1E] text-stone-400 hover:text-white'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">
            Cancelados
          </span>
          <p className="text-2xl font-black mt-1 text-rose-400">{cancelledCount}</p>
        </button>
      </section>

      {/* CONTENEDOR PRINCIPAL DE CITAS */}
      <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#3A2A1E]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Listado Cronológico de Turnos
            </h2>
            <p className="text-xs text-stone-400">
              {statusFilter === 'ALL' ? 'Mostrando todos los agendamientos del día' : `Filtro: ${statusFilter.toLowerCase()}`}
            </p>
          </div>
          <span className="text-xs font-bold bg-[#1A120D] text-[#E29547] px-3 py-1 rounded-full border border-[#3A2A1E]">
            {filteredAppointments.length} resultados
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Loader2 className="w-8 h-8 text-[#E29547] animate-spin mb-2" />
            <p className="text-stone-400 text-xs">Cargando turnos de hoy...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-[#3A2A1E] rounded-2xl">
            <CalendarX className="w-10 h-10 text-stone-600 mb-2" />
            <p className="text-stone-300 text-sm font-bold">No hay citas en este estado.</p>
            <p className="text-stone-500 text-xs mt-1">
              Las reservas realizadas por los clientes desde el kiosko aparecerán aquí.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAppointments.map((appt) => {
              const badge = getStatusBadge(appt.status);
              const isNext = appt.id === nextAppointmentId;
              const isPending = appt.status === 'PENDIENTE';
              const isUpdatingThis = updatingId === appt.id;

              return (
                <div 
                  key={appt.id} 
                  className={`bg-[#1A120D] p-4 sm:p-5 rounded-2xl border flex flex-col justify-between transition-all duration-200 shadow-md ${
                    isNext 
                      ? 'border-[#E29547] ring-1 ring-[#E29547]/50' 
                      : 'border-[#3A2A1E] hover:border-[#E29547]/40'
                  }`}
                >
                  <div>
                    {/* Encabezado: Estado & Siguiente Tag */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          {isNext && (
                            <span className="bg-[#E29547] text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider">
                              Siguiente
                            </span>
                          )}
                          <h3 className="font-bold text-white text-base leading-tight line-clamp-1">
                            {appt.clientName}
                          </h3>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Agendado para hoy
                        </p>
                      </div>
                      
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border shrink-0 flex items-center gap-1.5 ${badge.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Bloque de Hora y Teléfono */}
                    <div className="my-3 p-3 bg-[#2C1E16] rounded-xl border border-[#3A2A1E] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Hora estimada</span>
                          <span className="text-base font-black text-[#E29547] leading-none">
                            {appt.expectedTime}
                          </span>
                        </div>
                      </div>

                      {appt.phone ? (
                        <a
                          href={`tel:${appt.phone}`}
                          className="bg-[#1A120D] hover:bg-[#3A2A1E] text-emerald-400 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 font-bold transition-all active:scale-95 shrink-0"
                          title="Llamar al cliente"
                        >
                          <Phone className="w-4 h-4 shrink-0" />
                          <span className="hidden sm:inline">{appt.phone}</span>
                          <span className="sm:hidden">Llamar</span>
                        </a>
                      ) : (
                        <span className="text-xs text-stone-600 italic">Sin número</span>
                      )}
                    </div>
                  </div>
                  
                  {/* BOTONES DE ACCION 1-TAP (SOLO SI ESTA PENDIENTE) */}
                  {isPending ? (
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#3A2A1E]/50">
                      <button 
                        onClick={() => handleUpdateStatus(appt.id, 'COMPLETADO')}
                        disabled={isUpdatingThis}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-emerald-950/40 disabled:opacity-50"
                      >
                        {isUpdatingThis ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Confirmar Llegada</span>
                          </>
                        )}
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(appt.id, 'CANCELADO')}
                        disabled={isUpdatingThis}
                        className="bg-[#1A120D] hover:bg-rose-950/40 text-stone-400 hover:text-rose-400 py-2.5 px-3 rounded-xl font-bold text-xs border border-[#3A2A1E] hover:border-rose-500/40 flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancelar</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 pt-2 border-t border-[#3A2A1E]/40 flex items-center justify-between text-[11px] text-stone-500">
                      <span>Turno finalizado</span>
                      <span className="font-semibold text-stone-400">{badge.label}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
