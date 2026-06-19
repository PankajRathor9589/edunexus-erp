import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { label: 'Admin', to: '/admin' },
  { label: 'Principal', to: '/principal' },
  { label: 'Teacher', to: '/teacher' },
  { label: 'Student', to: '/student' }
];

const DashboardLayout = () => (
  <div className="min-h-screen bg-slate-50 text-slate-900">
    <div className="flex min-h-screen">
      <aside className="w-72 bg-white border-r border-slate-200 p-6 hidden lg:block">
        <div className="mb-10">
          <div className="text-2xl font-semibold text-slate-900">EduNexus</div>
          <p className="mt-2 text-sm text-slate-500">Enterprise School ERP</p>
        </div>
        <nav className="space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6 lg:p-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">EduNexus ERP</h1>
            <p className="text-slate-500">Professional dashboard for school operations</p>
          </div>
          <button className="rounded-2xl bg-slate-900 px-5 py-3 text-white shadow-lg shadow-slate-200/50">
            Logout
          </button>
        </div>
        <Outlet />
      </main>
    </div>
  </div>
);

export default DashboardLayout;
