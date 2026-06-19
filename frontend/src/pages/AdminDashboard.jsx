import { Area, Bar, ResponsiveContainer, AreaChart, BarChart, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const metrics = [
  { name: 'Students', value: 8200 },
  { name: 'Teachers', value: 220 },
  { name: 'Staff', value: 130 },
  { name: 'Revenue', value: 940 },
  { name: 'Pending', value: 74 }
];

const chartData = [
  { month: 'Jan', revenue: 78, attendance: 91 },
  { month: 'Feb', revenue: 92, attendance: 93 },
  { month: 'Mar', revenue: 110, attendance: 95 },
  { month: 'Apr', revenue: 128, attendance: 90 },
  { month: 'May', revenue: 140, attendance: 88 }
];

const AdminDashboard = () => (
  <div className="space-y-6">
    <section className="grid gap-6 md:grid-cols-3">
      {metrics.map((card) => (
        <article key={card.name} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-sm uppercase tracking-[0.2em] text-slate-500">{card.name}</div>
          <div className="mt-4 text-3xl font-semibold text-slate-900">{card.value}</div>
        </article>
      ))}
    </section>

    <section className="grid gap-6 xl:grid-cols-2">
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Monthly Revenue</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">Live</span>
        </div>
        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradientRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" fill="url(#gradientRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Attendance Trend</h2>
        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="attendance" fill="#0f172a" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  </div>
);

export default AdminDashboard;
