const StudentDashboard = () => (
  <div className="space-y-6">
    <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-slate-500">Attendance %</div>
        <div className="mt-4 text-3xl font-semibold text-slate-900">92%</div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-slate-500">Homework</div>
        <div className="mt-4 text-3xl font-semibold text-slate-900">8</div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-slate-500">Assignments</div>
        <div className="mt-4 text-3xl font-semibold text-slate-900">3</div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-slate-500">Upcoming Exams</div>
        <div className="mt-4 text-3xl font-semibold text-slate-900">2</div>
      </div>
    </section>
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Recent Notices</h2>
      <ul className="mt-4 space-y-3 text-slate-600">
        <li>Term 1 report cards released next Friday.</li>
        <li>Library books return deadline upcoming.</li>
        <li>New batch timetable published for Science club.</li>
      </ul>
    </div>
  </div>
);

export default StudentDashboard;
