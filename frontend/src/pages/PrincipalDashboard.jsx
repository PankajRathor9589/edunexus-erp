const PrincipalDashboard = () => (
  <div className="space-y-6">
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Principal Overview</h2>
      <p className="mt-3 text-slate-600">View attendance, academic progress, and staff activity across branches.</p>
    </div>
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Academic Monitoring</h3>
        <p className="mt-3 text-slate-600">Track lesson planning, performance metrics, and department outcomes.</p>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Staff Reports</h3>
        <p className="mt-3 text-slate-600">Review teaching load, attendance compliance, and appraisal summaries.</p>
      </div>
    </div>
  </div>
);

export default PrincipalDashboard;
