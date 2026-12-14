import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2, CalendarCheck2 } from 'lucide-react';
import { PropertyBooking } from '../../types';

interface Props {
  bookings?: PropertyBooking[];
  propertyStatus?: string;
  selectedStart?: string;
  selectedEnd?: string;
  onSelectRange?: (start: string, end: string) => void;
  editable?: boolean;
  onAddBooking?: (data: { startDate: string; endDate: string; guestName?: string; notes?: string }) => Promise<void>;
  onRemoveBooking?: (bookingId: string) => Promise<void>;
}

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const DAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export const AvailabilityCalendar: React.FC<Props> = ({
  bookings = [],
  propertyStatus,
  selectedStart = '',
  selectedEnd = '',
  onSelectRange,
  editable = false,
  onAddBooking,
  onRemoveBooking,
}) => {
  const today = new Date();
  const todayISO = toISO(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  // Estado para agregar reserva en Admin
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [guestName, setGuestName] = useState('');
  const [saving, setSaving] = useState(false);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateReserved = (iso: string) => {
    if (propertyStatus === 'RESERVADO') return true;
    return bookings.some((b) => iso >= b.startDate && iso <= b.endDate);
  };

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Dom..6=Sab
    const offset = firstDay === 0 ? 6 : firstDay - 1; // Lunes primero
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const arr: (number | null)[] = [];
    for (let i = 0; i < offset; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [viewYear, viewMonth]);

  const handleDayClick = (iso: string, reserved: boolean, isPast: boolean) => {
    if (reserved || isPast) return;
    if (editable) {
      if (!newStart || (newStart && newEnd)) {
        setNewStart(iso);
        setNewEnd('');
      } else if (iso >= newStart) {
        setNewEnd(iso);
      } else {
        setNewStart(iso);
        setNewEnd('');
      }
      return;
    }

    if (!onSelectRange) return;
    if (!selectedStart || (selectedStart && selectedEnd)) {
      onSelectRange(iso, '');
    } else if (iso >= selectedStart) {
      // Verificar que no haya ningún día reservado en el medio
      const hasConflict = bookings.some((b) => b.startDate <= iso && b.endDate >= selectedStart);
      if (hasConflict) {
        onSelectRange(iso, '');
      } else {
        onSelectRange(selectedStart, iso);
      }
    } else {
      onSelectRange(iso, '');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddBooking || !newStart || !newEnd) return;
    setSaving(true);
    try {
      await onAddBooking({ startDate: newStart, endDate: newEnd, guestName: guestName.trim() || undefined });
      setNewStart('');
      setNewEnd('');
      setGuestName('');
    } finally {
      setSaving(false);
    }
  };

  const activeStart = editable ? newStart : selectedStart;
  const activeEnd = editable ? newEnd : selectedEnd;

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5">
      {/* Header del calendario + leyenda */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Mes anterior"
            className="w-8 h-8 rounded-lg border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-neutral-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display font-semibold text-sm sm:text-base text-neutral-900 min-w-[130px] text-center">
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Mes siguiente"
            className="w-8 h-8 rounded-lg border border-neutral-200 hover:bg-neutral-100 flex items-center justify-center text-neutral-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Leyenda Verde / Rojo */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
            Disponible
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-700">
            <span className="w-3 h-3 rounded-sm bg-red-500 inline-block" />
            Reservado
          </span>
        </div>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center">
        {DAYS.map((d) => (
          <span key={d} className="text-[11px] font-semibold text-neutral-400 py-1">
            {d}
          </span>
        ))}
      </div>

      {/* Grilla de días */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          const iso = toISO(viewYear, viewMonth, day);
          const reserved = isDateReserved(iso);
          const isPast = !editable && iso < todayISO;
          const isSelected =
            activeStart &&
            ((activeEnd && iso >= activeStart && iso <= activeEnd) || iso === activeStart);

          let cls =
            'h-9 rounded-lg text-xs font-semibold border flex items-center justify-center transition-all select-none ';

          if (reserved) {
            cls += 'bg-red-100 text-red-700 border-red-300 cursor-not-allowed line-through';
          } else if (isPast) {
            cls += 'bg-neutral-50 text-neutral-300 border-neutral-100 cursor-not-allowed';
          } else if (isSelected) {
            cls += 'bg-[#0F1115] text-white border-[#0F1115] shadow-xs';
          } else {
            cls += 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 cursor-pointer';
          }

          return (
            <button
              key={iso}
              type="button"
              disabled={reserved || isPast}
              onClick={() => handleDayClick(iso, reserved, isPast)}
              title={reserved ? 'Reservado' : 'Disponible'}
              className={cls}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Controles de edición en Admin */}
      {editable && (
        <div className="mt-5 pt-4 border-t border-neutral-200 space-y-4">
          <form onSubmit={handleCreateBooking} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
            <label className="block">
              <span className="text-[11px] font-medium text-neutral-600 block mb-1">Desde *</span>
              <input
                type="date"
                required
                value={newStart}
                onChange={(e) => setNewStart(e.target.value)}
                className="w-full h-9 border border-neutral-200 rounded-lg px-2.5 text-xs bg-neutral-50"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-neutral-600 block mb-1">Hasta *</span>
              <input
                type="date"
                required
                min={newStart}
                value={newEnd}
                onChange={(e) => setNewEnd(e.target.value)}
                className="w-full h-9 border border-neutral-200 rounded-lg px-2.5 text-xs bg-neutral-50"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-neutral-600 block mb-1">Huésped / Nota</span>
              <input
                type="text"
                placeholder="Ej. Familia Pérez"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full h-9 border border-neutral-200 rounded-lg px-2.5 text-xs bg-neutral-50"
              />
            </label>
            <button
              type="submit"
              disabled={saving || !newStart || !newEnd}
              className="h-9 px-3 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              <span>{saving ? 'Guardando...' : 'Marcar Reservado'}</span>
            </button>
          </form>

          {bookings.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Fechas reservadas ({bookings.length})
              </p>
              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg">
                {bookings.map((b) => (
                  <div key={b.id} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-mono font-semibold text-red-700">
                        {b.startDate} → {b.endDate}
                      </span>
                      {b.guestName && <span className="text-neutral-600 ml-2">· {b.guestName}</span>}
                    </div>
                    {onRemoveBooking && (
                      <button
                        type="button"
                        onClick={() => onRemoveBooking(b.id)}
                        className="text-neutral-500 hover:text-emerald-700 inline-flex items-center gap-1 text-[11px] font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Liberar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
