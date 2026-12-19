import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const toDateKey = (date) => {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getDotColor = (task) => {
  if (task.priority === 'High') return 'bg-[#ec3b99]';
  if (task.status === 'In Progress') return 'bg-teal-500';
  if (task.status === 'Completed') return 'bg-emerald-500';
  return 'bg-[#6326ec]';
};

export function CalendarWidget({ tasks = [], compact = true }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(today.getUTCMonth());
  const [selectedKey, setSelectedKey] = useState(toDateKey(today));

  const todayKey = toDateKey(today);

  const tasksByDate = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const d = new Date(task.dueDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = toDateKey(d);
      const list = map.get(key) || [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [tasks]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = (firstOfMonth.getUTCDay() + 6) % 7; // Mon=0 .. Sun=6
    const gridStart = new Date(Date.UTC(viewYear, viewMonth, 1 - startWeekday));
    const days = [];

    for (let i = 0; i < 42; i += 1) {
      const date = new Date(gridStart);
      date.setUTCDate(gridStart.getUTCDate() + i);
      days.push({
        date,
        key: toDateKey(date),
        dayNum: String(date.getUTCDate()).padStart(2, '0'),
        inMonth: date.getUTCMonth() === viewMonth,
      });
    }
    return days;
  }, [viewYear, viewMonth]);

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(viewYear, viewMonth, 1)));

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedTasks = tasksByDate.get(selectedKey) || [];

  return (
    <div className="card-surface p-5">
      {/* Month header */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-2 py-1.5">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Previous month"
          className="rounded-lg p-1 text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="text-sm font-semibold text-slate-900">{monthLabel}</span>
        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Next month"
          className="rounded-lg p-1 text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="mt-4 grid grid-cols-7 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-[11px] font-semibold text-slate-500">
            {day}
          </span>
        ))}
      </div>

      {/* Days grid */}
      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
        {calendarDays.map((cell) => {
          const dayTasks = tasksByDate.get(cell.key) || [];
          const isToday = cell.key === todayKey;
          const isSelected = cell.key === selectedKey;

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => setSelectedKey(cell.key)}
              aria-label={`${cell.key}, ${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'}`}
              className="group flex flex-col items-center justify-start py-1 focus:outline-none"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition ${
                  isToday
                    ? 'font-bold text-[#6326ec] ring-2 ring-[#6326ec]'
                    : isSelected
                      ? 'bg-violet-100 font-semibold text-violet-800'
                      : cell.inMonth
                        ? 'text-slate-700 group-hover:bg-slate-100'
                        : 'text-slate-300 group-hover:bg-slate-50'
                }`}
              >
                {cell.dayNum}
              </span>
              <span className="mt-1 flex h-1.5 items-center justify-center gap-0.5">
                {dayTasks.slice(0, 3).map((t) => (
                  <span
                    key={t._id}
                    className={`h-1 w-1 rounded-full ${getDotColor(t)}`}
                    aria-hidden="true"
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6326ec]" aria-hidden="true" />
          To Do
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
          In Progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ec3b99]" aria-hidden="true" />
          High Priority
        </span>
      </div>

      {/* Selected date tasks preview */}
      {selectedTasks.length > 0 && (
        <div className={`mt-3 border-t border-slate-100 pt-3 ${compact ? '' : 'space-y-2'}`}>
          <p className="mb-1.5 text-[11px] font-semibold text-slate-400 uppercase">
            Due on {selectedKey}
          </p>
          <ul className="space-y-1.5">
            {selectedTasks.slice(0, compact ? 2 : 10).map((task) => (
              <li key={task._id}>
                <Link
                  to={`/tasks/${task._id}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs transition hover:bg-violet-50"
                >
                  <span className="flex min-w-0 items-center gap-1.5 font-medium text-slate-800">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${getDotColor(task)}`} />
                    <span className="truncate">{task.title}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-[#6326ec]">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
