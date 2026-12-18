// Single-series daily bar chart, server-rendered. Hover/focus a bar for its value; a table backs it for screen readers.

type Point = { day: string; value: number };

function istDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
}

function labelFor(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d))
  );
}

export function fillDays(rows: Point[], days: number, now: number): Point[] {
  const byDay = new Map(rows.map((r) => [r.day, r.value]));
  return Array.from({ length: days }, (_, i) => {
    const day = istDay(new Date(now - (days - 1 - i) * 86_400_000));
    return { day, value: byDay.get(day) ?? 0 };
  });
}

function niceMax(n: number) {
  if (n <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(n));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= n / 1) ?? 10;
  return step * pow;
}

export function PledgeBars({ data }: { data: Point[] }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <figure>
      <div className="relative h-40 pl-8">
        {/* Recessive grid: baseline, middle and top */}
        {[0, 0.5, 1].map((f) => (
          <div key={f} className="absolute left-8 right-0 border-t border-stone-200" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -left-8 -translate-y-1/2 w-7 text-right text-[10px] tabular-nums text-stone-500">
              {Math.round(max * f)}
            </span>
          </div>
        ))}
        <div className="relative flex h-full items-end gap-[2px]" aria-hidden="true">
          {data.map((d) => (
            <div key={d.day} className="group relative flex h-full flex-1 items-end justify-center" tabIndex={-1}>
              <div
                className="w-full max-w-4 rounded-t-[4px] bg-[#0F5132] group-hover:bg-[#C81D25] transition-colors"
                style={{ height: d.value ? `max(${(d.value / max) * 100}%, 3px)` : 0 }}
              />
              <div className="pointer-events-none absolute bottom-full mb-1 hidden whitespace-nowrap rounded-lg bg-[#1D1636] px-2 py-1 text-[11px] text-white shadow group-hover:block z-10">
                <span className="font-bold tabular-nums">{d.value}</span> on {labelFor(d.day)}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex justify-between pl-8 text-[10px] text-stone-500">
        <span>{labelFor(data[0].day)}</span>
        <span>{labelFor(data[Math.floor(data.length / 2)].day)}</span>
        <span>Today</span>
      </div>
      <figcaption className="sr-only">
        Supporters per day, last {data.length} days, {total} in total.
      </figcaption>
      <table className="sr-only">
        <thead>
          <tr>
            <th>Day</th>
            <th>Supporters</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <td>{labelFor(d.day)}</td>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
