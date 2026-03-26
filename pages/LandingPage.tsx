import React from 'react';
import { Link } from 'react-router-dom';
import { Book, MessageSquare, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';

const LandingPage: React.FC<{ user: User | null }> = ({ user }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <nav className="p-4 md:p-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 md:gap-3">
          <img src="https://www.getinkwell.app/logo.png" alt="Inkwise" className="w-10 h-10 object-contain" />
          <span className="font-display text-xl md:text-2xl font-bold tracking-tight italic font-light">Inkwise</span>
        </div>
        <div className="flex items-center gap-6">
          {!user && (
            <Link to="/auth" className="text-[#6E6E73] font-bold text-sm md:text-base hover:text-[#1A1A1A] transition-colors">
              Login
            </Link>
          )}
          <Link 
            to="/dashboard" 
            className="btn-ink-animate bg-[#1A1A1A] text-white px-4 py-2 md:px-8 md:py-3 rounded-xl font-semibold shadow-md text-sm md:text-base"
          >
            {user ? 'My Documents' : 'Get Started'}
          </Link>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center text-center px-4 md:px-6 pt-16 md:pt-24 pb-20 md:pb-32">
        <h1 className="font-display text-4xl sm:text-6xl md:text-9xl font-bold text-[#1A1A1A] max-w-5xl leading-[1.1] mb-6 md:mb-10">
          The Art of <br /> Writing
        </h1>
        <p className="text-[#6E6E73] text-lg sm:text-xl md:text-2xl max-w-3xl leading-relaxed mb-10 md:mb-14 font-medium">
          Inkwise is an AI-powered document editor that helps you spill your thoughts onto the page. Reference knowledge, chat with Inky, and build better documents.
        </p>

        <Link 
          to="/dashboard" 
          className="btn-ink-animate bg-[#1A1A1A] text-white px-8 py-4 md:px-12 md:py-5 rounded-2xl text-lg md:text-xl font-bold shadow-xl mb-16 md:mb-32"
        >
          Start Writing Now
        </Link>

        <div className="relative w-full max-w-6xl rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)] border border-gray-100 bg-white aspect-[16/10]">
          <div className="bg-[#F5F2EF] h-8 md:h-12 flex items-center px-4 md:px-6 gap-2 border-b border-gray-200">
             <div className="w-2 h-2 rounded-full bg-[#1A1A1A] opacity-20"></div>
             <div className="w-2 h-2 rounded-full bg-[#1A1A1A] opacity-20"></div>
             <div className="w-2 h-2 rounded-full bg-[#1A1A1A] opacity-20"></div>
             <span className="ml-2 md:ml-6 text-[10px] md:text-xs text-[#6E6E73] font-semibold tracking-wide uppercase">untitled-document.ink</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 top-8 md:top-12 flex">
            <div className="hidden md:block w-[22%] border-r border-gray-50 p-8 text-left bg-white">
              <h4 className="text-[10px] font-bold text-[#6E6E73] uppercase tracking-[0.2em] mb-6">KNOWLEDGE</h4>
              <div className="space-y-4">
                <div className="bg-[#FAF9F6] p-4 rounded-2xl border border-gray-100">
                  <p className="text-xs font-bold text-[#1A1A1A] mb-2">Research Snippet</p>
                  <p className="text-[10px] text-[#6E6E73] leading-relaxed">Referenced data point for the current writing project...</p>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-white p-6 md:p-16 text-left overflow-hidden">
              <h2 className="font-display text-2xl md:text-4xl mb-4 md:mb-8 text-[#1A1A1A] font-bold leading-tight">Drafting the Future</h2>
              <div className="space-y-4 md:space-y-6">
                <p className="text-sm md:text-lg text-[#1A1A1A] leading-relaxed font-sans">Spilling thoughts is easier when you have a companion. Inky helps you refine, summarize, and reference your unique knowledge base as you write.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <section className="bg-white py-20 md:py-32 px-4 md:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-5xl mb-12 md:mb-20 font-bold text-[#1A1A1A]">Elevate your workflow</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            <FeatureCard icon={<Sparkles size={20} className="text-[#5B5BD6]" />} title="AI Assistance" description="Inky helps you write, edit, and summarize your work in real-time." />
            <FeatureCard icon={<Book size={20} className="text-[#5B5BD6]" />} title="Knowledge Base" description="Store references and snippets that Inky can use to help you write better." />
            <FeatureCard icon={<MessageSquare size={20} className="text-[#5B5BD6]" />} title="Interactive Chat" description="A persistent assistant that understands the context of your entire document." />
          </div>
        </div>
      </section>

      <footer className="px-6 md:px-12 py-12 md:py-20 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col items-center md:items-start text-center md:text-left">
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
            <img src="https://www.getinkwell.app/logo.png" alt="Inkwise" className="w-10 h-10 object-contain" />
            <span className="font-display text-xl md:text-2xl font-bold text-[#1A1A1A] italic font-light">Inkwise</span>
          </div>
          <p className="text-[#6E6E73] text-sm font-medium mb-4">&copy; 2025 Inkwise. Spill your thoughts.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
  <div className="p-8 md:p-10 bg-white rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all text-left shadow-sm">
    <div className="bg-[#5B5BD6]/5 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 md:mb-8">{icon}</div>
    <h3 className="font-display text-xl md:text-2xl mb-4 md:mb-6 font-bold text-[#1A1A1A]">{title}</h3>
    <p className="text-[#6E6E73] text-sm md:text-base leading-relaxed font-medium">{description}</p>
  </div>
);

export default LandingPage;