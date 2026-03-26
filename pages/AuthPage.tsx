
import React, { useState } from 'react';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F6] p-6">
      <div className="flex items-center gap-3 mb-12">
        <img src="https://www.getinkwell.app/logo.png" alt="Inkwise" className="w-14 h-14 object-contain" />
        <span className="font-display text-4xl font-bold tracking-tight">Inkwise</span>
      </div>

      <div className="w-full max-w-md bg-white p-12 rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.08)] border border-gray-100">
        <h2 className="font-display text-3xl text-center mb-3 font-bold">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="text-[#6E6E73] text-center mb-10 font-medium">
          {isLogin ? 'Sign in to continue to Inkwise' : 'Start writing with knowledge'}
        </p>

        <div className="flex bg-[#FAF9F6] p-1.5 rounded-2xl mb-10">
          <button 
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white shadow-sm text-[#1A1A1A]' : 'text-[#6E6E73]'}`}
          >
            Sign In
          </button>
          <button 
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white shadow-sm text-[#1A1A1A]' : 'text-[#6E6E73]'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-[13px] font-medium text-[#6E6E73] mb-2 opacity-60">Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-5 py-4 bg-[#FAF9F6] border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#1A1A1A] outline-none transition-all font-medium"
                required={!isLogin}
              />
            </div>
          )}
          <div>
            <label className="block text-[13px] font-medium text-[#6E6E73] mb-2 opacity-60">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-5 py-4 bg-[#FAF9F6] border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#1A1A1A] outline-none transition-all font-medium"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#6E6E73] mb-2 opacity-60">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? "Your password" : "Create a password"}
              className="w-full px-5 py-4 bg-[#FAF9F6] border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#1A1A1A] outline-none transition-all font-medium"
              required
            />
          </div>

          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-[#1A1A1A] text-white rounded-2xl font-bold hover:bg-[#2D2D30] transition-colors disabled:opacity-50 mt-4 shadow-lg"
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <p className="mt-10 text-center text-[#6E6E73] text-sm font-medium">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-[#5B5BD6] font-bold hover:underline">
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
