import { useState } from 'react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] bg-white/95 p-10 shadow-2xl shadow-slate-900/20 backdrop-blur-xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-slate-900">EduNexus ERP</h1>
          <p className="mt-2 text-slate-500">Secure access for schools, teachers, students and parents</p>
        </div>
        <form className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="w-full rounded-3xl bg-slate-900 px-5 py-3 text-white transition hover:bg-slate-800">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
