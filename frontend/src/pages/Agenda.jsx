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
  Filter,
  Users
} from 'lucide-react';

export default function Agenda() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDIENTE' | 'COMPLETADO' | 'CANCELADO'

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
    try {
      const res = await fetch(`https://davesapp.onrender.com/api/appointments/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const result = await res.json();
      if (result.success) {
        fetchAppointments();
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDIENTE': 
        return {
          bg: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400',
          dot: 'bg-yellow-400',
          label: 'Pendiente'
        };
      case 'COMPLETADO': 
        return {
          bg: 'bg-green-500/15 border-green-500/30 text-green-400',
          dot: 'bg-green-400',
          label: 'Completado'
        };
      case 'CANCELADO': 
        return {
          bg: 'bg-red-500/15 border-red-500/30 text-red-400',
          dot: 'bg-red-400',
          label: 'Cancelado'
        };
      default: 
        return {
          bg: 'bg-gray-500/15 border-gray-500/30 text-gray-400',
          dot: 'bg-gray-400',
          label: status
        };
    }
  };

  // Contadores para filtros
  const totalCount = appointments.length;
  const pendingCount = appointments.filter(a => a.status === 'PENDIENTE').length;
  const completedCount = appointments.filter(a => a.status === 'COMPLETADO').length;
  const cancelledCount = appointments.filter(a => a.status === 'CANCELADO').length;

  const filteredAppointments = appointments.filter(appt => {
    if (statusFilter === 'ALL') return true;
    return appt.status === statusFilter;
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-3.5 sm:p-5 md:p-8 space-y-6 sm:space-y-8 animate-fade-in">
      
      {/* HEADER PRINCIPAL */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-[#E29547] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Programacion
            </span>
            <span className="text-white/30 text-xs">|</span>
            <span className="text-white/50 text-xs">
              {new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Agenda del Dia
          </h2>
          <p className="text-white/60 text-xs sm:text-sm mt-0.5">
            Turnos agendados y confirmacion de llegada en salon.
          </p>
        </div>
      </header>

      {/* METRICAS RAPIDAS DE CITAS */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`p-3.5 rounded-xl border text-left transition-all active:scale-95 ${
            statusFilter === 'ALL'
              ? 'bg-[#E29547]/20 border-[#E29547] shadow-lg shadow-[#E29547]/15'
              : 'bg-[#2C1E16] border-[#3A2A1E] hover:border-[#E29547]/40'
          }`}
        >
          <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider block">
            Todas las Citas
          </span>
          <p className="text-2xl font-extrabold text-white mt-0.5">{totalCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('PENDIENTE')}
          className={`p-3.5 rounded-xl border text-left transition-all active:scale-95 ${
            statusFilter === 'PENDIENTE'
              ? 'bg-yellow-500/20 border-yellow-500 shadow-lg shadow-yellow-500/15'
              : 'bg-[#2C1E16] border-[#3A2A1E] hover:border-yellow-500/40'
          }`}
        >
          <span className="text-[11px] font-semibold text-yellow-400/80 uppercase tracking-wider block">
            Por Llegar
          </span>
          <p className="text-2xl font-extrabold text-yellow-400 mt-0.5">{pendingCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('COMPLETADO')}
          className={`p-3.5 rounded-xl border text-left transition-all active:scale-95 ${
            statusFilter === 'COMPLETADO'
              ? 'bg-green-500/20 border-green-500 shadow-lg shadow-green-500/15'
              : 'bg-[#2C1E16] border-[#3A2A1E] hover:border-green-500/40'
          }`}
        >
          <span className="text-[11px] font-semibold text-green-400/80 uppercase tracking-wider block">
            Atendidos
          </span>
          <p className="text-2xl font-extrabold text-green-400 mt-0.5">{completedCount}</p>
        </button>

        <button
          onClick={() => setStatusFilter('CANCELADO')}
          className={`p-3.5 rounded-xl border text-left transition-all active:scale-95 ${
            statusFilter === 'CANCELADO'
              ? 'bg-red-500/20 border-red-500 shadow-lg shadow-red-500/15'
              : 'bg-[#2C1E16] border-[#3A2A1E] hover:border-red-500/40'
          }`}
        >
          <span className="text-[11px] font-semibold text-red-400/80 uppercase tracking-wider block">
            Cancelados
          </span>
          <p className="text-2xl font-extrabold text-red-400 mt-0.5">{cancelledCount}</p>
        </button>
      </section>

      {/* CONTENEDOR PRINCIPAL DE CITAS */}
      <section className="bg-[#2C1E16] rounded-2xl shadow-xl border border-[#3A2A1E] p-4 sm:p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#3A2A1E]">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">Listado de Turnos</h3>
            <p className="text-xs text-white/50">
              {statusFilter === 'ALL' ? 'Mostrando todas las reservas' : `Filtrado por: ${statusFilter.toLowerCase()}`}
            </p>
          </div>
          <span className="text-xs font-semibold bg-[#1A120D] text-[#E29547] px-2.5 py-1 rounded-full border border-[#3A2A1E]">
            {filteredAppointments.length} resultados
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 text-center opacity-60">
            <Clock className="w-10 h-10 text-gray-400 mb-3 animate-spin" />
            <p className="text-gray-400 text-sm">Cargando turnos de hoy...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center opacity-60 border border-dashed border-[#3A2A1E] rounded-2xl">
            <CalendarX className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-gray-400 text-base font-semibold">No hay citas en este estado.</p>
            <p className="text-gray-500 text-xs mt-1">
              Las citas reservadas por clientes desde el kiosko apareceran aqui automaticamente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredAppointments.map((appt) => {
              const badge = getStatusBadge(appt.status);
              return (
                <div 
                  key={appt.id} 
                  className="bg-[#1A120D] p-4 sm:p-5 rounded-2xl border border-[#3A2A1E] flex flex-col justify-between hover:border-[#E29547]/50 transition-all shadow-md group"
                >
                  <div>
                    {/* Encabezado de la cita */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <h4 className="font-bold text-white text-base sm:text-lg leading-tight line-clamp-1">
                          {appt.clientName}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-white/50 mt-1">
                          <Users className="w-3.5 h-3.5 text-[#E29547]" />
                          <span>Cliente Agendado</span>
                        </div>
                      </div>
                      
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider border shrink-0 flex items-center gap-1.5 ${badge.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        <span>{badge.label}</span>
                      </span>
                    </div>

                    {/* Hora y telefono */}
                    <div className="my-3 p-3 bg-[#2C1E16] rounded-xl border border-[#3A2A1E] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#E29547]/15 text-[#E29547] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] text-white/50 uppercase font-semibold block">Hora llegada</span>
                          <span className="text-base sm:text-lg font-extrabold text-[#E29547] leading-none">
                            {appt.expectedTime}
                          </span>
                        </div>
                      </div>

                      {appt.phone ? (
                        <a
                          href={`tel:${appt.phone}`}
                          className="bg-[#1A120D] hover:bg-[#3A2A1E] text-green-400 border border-green-500/20 p-2 rounded-lg text-xs flex items-center gap-1 font-semibold transition-all active:scale-95"
                          title="Llamar al cliente"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{appt.phone}</span>
                        </a>
                      ) : (
                        <span className="text-xs text-white/30 italic">Sin tel</span>
                      )}
                    </div>
                  </div>
                  
                  {/* BOTONES DE ACCION RAPIDA 1-TAP (SI ESTA PENDIENTE) */}
                  {appt.status === 'PENDIENTE' && (
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[#3A2A1E]/60">
                      <button 
                        onClick={() => handleUpdateStatus(appt.id, 'COMPLETADO')}
                        className="bg-green-500/20 hover:bg-green-500/30 text-green-300 py-3 rounded-xl font-bold text-xs sm:text-sm border border-green-500/30 flex items-center justify-center gap-1.5 transition-all active:scale-95"
                      >
                        <Check className="w-4 h-4" />
                        <span>Llego</span>
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(appt.id, 'CANCELADO')}
                        className="bg-red-500/20 hover:bg-red-500/30 text-red-300 py-3 rounded-xl font-bold text-xs sm:text-sm border border-red-500/30 flex items-center justify-center gap-1.5 transition-all active:scale-95"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancelar</span>
                      </button>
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
