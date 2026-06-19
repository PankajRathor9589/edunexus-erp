const TeacherDashboard = () => (
  <div className="space-y-6">
    <section className="grid gap-6 md:grid-cols-3">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Today's Classes</h3>
        <p className="mt-4 text-3xl font-semibold text-slate-900">6</p>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Assignments</h3>
        <p className="mt-4 text-3xl font-semibold text-slate-900">14</p>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Pending Marks</h3>
        <p className="mt-4 text-3xl font-semibold text-slate-900">32</p>
      </div>
    </section>
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Homework & Communication</h2>
      <p className="mt-3 text-slate-600">Upload lesson notes, assign homework, and message class parents from one centralized panel.</p>
    </div>
  </div>
);

export default TeacherDashboard;
