import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { CalendarOff, Plus, Trash2, Calendar } from 'lucide-react';
import { MONTH_NAMES_RO, getWorkingDaysInMonth, getMonthlyNormHours } from '../../utils/monthCalculations';

export default function PublicHolidaysModal({
  isOpen,
  onClose,
  year,
  month,
  publicHolidays = [],
  onAddHoliday,
  onRemoveHoliday,
}) {
  const defaultDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const [date, setDate] = useState(defaultDate);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDate(`${year}-${String(month + 1).padStart(2, '0')}-01`);
      setName('');
      setError('');
    }
  }, [isOpen, year, month]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const holidaysInMonth = publicHolidays
    .filter((h) => h.date.startsWith(monthPrefix))
    .sort((a, b) => a.date.localeCompare(b.date));

  const workingDays = getWorkingDaysInMonth(year, month, publicHolidays);
  const normHours = getMonthlyNormHours(year, month, publicHolidays);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) {
      setError('Selectează o dată.');
      return;
    }
    if (publicHolidays.some((h) => h.date === date)) {
      setError('Această dată este deja adăugată ca zi liberă.');
      return;
    }
    onAddHoliday({ date, name: name.trim() || 'Zi liberă de la stat' });
    setName('');
    setError('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Zile libere de la stat — ${MONTH_NAMES_RO[month]} ${year}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Rezumat lună */}
        <div className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>
              <strong className="text-slate-900">{workingDays}</strong> zile lucrătoare
            </span>
          </div>
          <div className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
            Normă: {normHours}h
          </div>
        </div>

        {/* Formular adăugare */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Data
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError('');
                }}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Denumire (opțional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Crăciun, 1 Decembrie"
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {error && (
            <p className="text-[11px] text-rose-600 font-medium">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Adaugă zi liberă
          </button>
        </form>

        {/* Lista zilelor libere din luna selectată */}
        <div>
          <h4 className="text-xs font-bold text-slate-700 mb-2">
            Zile libere în {MONTH_NAMES_RO[month]} ({holidaysInMonth.length})
          </h4>
          {holidaysInMonth.length === 0 ? (
            <div className="text-center py-6 bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
              <CalendarOff className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
              <p className="text-xs text-slate-400">
                Nicio zi liberă de la stat adăugată în această lună.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {holidaysInMonth.map((h) => (
                <div
                  key={h.date}
                  className="flex items-center justify-between px-3 py-2 bg-rose-50/60 border border-rose-200/70 rounded-xl text-xs"
                >
                  <div>
                    <span className="font-bold text-rose-900 mr-2">{h.date}</span>
                    <span className="text-rose-700">{h.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveHoliday(h.date)}
                    title="Șterge ziua liberă"
                    className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
