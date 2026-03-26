import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Link } from 'react-router-dom';
import { ChevronLeft, FlaskConical, Check, Moon, Sun } from 'lucide-react';

const ProfilePage: React.FC<{ user: User, isDark: boolean, toggleDark: () => void }> = ({ user, isDark, toggleDark }) => {
  const [fullName, setFullName] = useState(user.displayName || '');
  const [instructions, setInstructions] = useState('');

  return (
    <div className="min-h-screen theme-bg-foundation flex flex-col items-center py-8 md:py-20 px-4 md:px-6 transition-colors duration-300">
      <div className="w-full max-w-2xl">
        <Link 
          to="/dashboard" 
          className="inline-flex items-center gap-2 theme-text-muted hover:theme-text-main mb-8 md:mb-12 transition-colors font-bold uppercase tracking-widest text-[10px] font-sans"
        >
          <ChevronLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="space-y-8 md:space-y-12">
          {/* Profile Details Card */}
          <div className="theme-bg-surface rounded-[1.5rem] md:rounded-[2rem] shadow-sm border theme-border overflow-hidden transition-all duration-300">
            <div className="p-6 md:p-12">
               <div className="flex items-center gap-4 md:gap-6 mb-8 md:mb-12">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-[#5B5BD6] text-white rounded-full flex items-center justify-center text-2xl md:text-3xl font-serif font-bold shrink-0 shadow-lg">
                    {fullName?.[0] || user.email?.[0]?.toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <h1 className="font-serif text-2xl md:text-3xl theme-text-main truncate mb-1">
                      {fullName || 'User'}
                    </h1>
                    <p className="theme-text-muted text-xs md:text-sm truncate opacity-60 font-medium font-sans">{user.email}</p>
                  </div>
               </div>

               <div className="space-y-6 md:space-y-8">
                  <div>
                    <label className="block text-[11px] md:text-[13px] font-medium theme-text-muted mb-2 opacity-60 font-sans">Full Name</label>
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3 md:px-6 md:py-4 theme-bg-foundation border theme-border rounded-xl md:rounded-2xl outline-none focus:ring-1 focus:ring-black dark:focus:ring-white transition-all text-xs md:text-sm theme-text-main font-medium"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[11px] md:text-[13px] font-medium theme-text-muted mb-2 opacity-60 font-sans">Email Address</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        readOnly
                        value={user.email || ''}
                        className="w-full px-4 py-3 md:px-6 md:py-4 theme-bg-foundation border theme-border rounded-xl md:rounded-2xl outline-none text-xs md:text-sm theme-text-main font-medium cursor-not-allowed opacity-40"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-4 md:py-6 border-t theme-border">
                    <div className="flex flex-col">
                       <label className="text-[11px] md:text-[13px] font-medium theme-text-muted mb-1 opacity-60 font-sans">Appearance</label>
                       <p className="hidden md:block text-[10px] theme-text-muted opacity-50 font-medium font-sans">Switch theme</p>
                    </div>
                    
                    <button 
                      onClick={toggleDark}
                      className="flex items-center gap-1 p-1 theme-bg-foundation border theme-border rounded-full transition-all duration-300 hover:scale-105"
                    >
                      <div className={`p-1.5 md:p-2 rounded-full transition-all ${!isDark ? 'bg-white text-black shadow-sm' : 'text-zinc-500'}`}>
                        <Sun size={14} className="md:w-4 md:h-4" />
                      </div>
                      <div className={`p-1.5 md:p-2 rounded-full transition-all ${isDark ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400'}`}>
                        <Moon size={14} className="md:w-4 md:h-4" />
                      </div>
                    </button>
                  </div>

                  <button className="flex items-center justify-center gap-2 bg-black text-white px-6 md:px-8 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[10px] md:text-[12px] font-bold uppercase tracking-widest hover:opacity-80 transition-all shadow-md active:scale-95 font-sans w-full md:w-auto">
                    <Check size={16} /> Save
                  </button>
               </div>
            </div>
          </div>

          {/* AI Assistant Card - Purple Theme Section */}
          <div className="theme-bg-surface rounded-[1.5rem] md:rounded-[2rem] shadow-sm border theme-border overflow-hidden transition-all duration-300">
             <div className="p-6 md:p-12">
               <div className="flex items-center gap-3 md:gap-4 mb-8 md:mb-10">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-transparent text-[#5B5BD6] flex items-center justify-center">
                    <FlaskConical size={24} strokeWidth={1.5} className="md:w-8 md:h-8" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-serif text-[#5B5BD6]">Assistant Settings</h2>
                    <p className="text-[10px] md:text-[11px] theme-text-muted opacity-60 font-medium font-sans">Customize Inky's behavior</p>
                  </div>
               </div>

               <div className="space-y-6 md:space-y-8">
                  <div>
                    <label className="block text-[11px] md:text-[13px] font-medium text-[#5B5BD6] mb-2 opacity-60 font-sans uppercase tracking-widest">Global Instructions</label>
                    <textarea 
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="e.g. Talk like a scientist..."
                      className="w-full px-4 py-4 md:px-6 md:py-5 theme-bg-foundation border theme-border rounded-xl md:rounded-[2rem] outline-none focus:ring-1 focus:ring-[#5B5BD6] transition-all text-xs md:text-sm min-h-[120px] md:min-h-[160px] resize-none theme-text-main font-medium leading-relaxed font-sans"
                    />
                  </div>

                  <button className="flex items-center justify-center gap-2 bg-[#5B5BD6] text-white px-6 md:px-8 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[10px] md:text-[12px] font-bold uppercase tracking-widest hover:opacity-80 transition-all shadow-md active:scale-95 font-sans w-full md:w-auto">
                    <Check size={16} /> Save Instructions
                  </button>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;