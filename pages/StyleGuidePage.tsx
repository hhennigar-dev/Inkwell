
import React from 'react';
import { Link } from 'react-router-dom';
// Fix: Added Link as LinkIcon to the lucide-react imports to resolve the missing icon name
import { ChevronLeft, Plus, Bookmark, MessageSquare, Image, Mic, MoreHorizontal, ChevronDown, Link as LinkIcon } from 'lucide-react';

const StyleGuidePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] py-16 md:py-24 px-6 md:px-12 text-[#1A1A1A]">
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-[#6E6E73] hover:text-[#1A1A1A] mb-12 transition-colors font-bold uppercase tracking-[0.2em] text-[10px]">
          <ChevronLeft size={16} />
          Back to App
        </Link>

        <header className="mb-24">
          <h1 className="font-serif text-6xl md:text-7xl font-bold mb-6 tracking-tight">Inkwell Design Language</h1>
          <p className="text-xl text-[#6E6E73] font-medium leading-relaxed max-w-2xl opacity-60">
            A soft, modern, and airy design system focusing on clarity and gentle depth.
          </p>
        </header>

        {/* Typography Section */}
        <section className="mb-32">
           <h2 className="text-[12px] font-bold text-[#6E6E73] uppercase tracking-[0.4em] mb-12 pb-4 border-b border-gray-100">TYPOGRAPHY</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
              <div className="space-y-6">
                 <p className="text-[10px] font-bold text-[#6E6E73] uppercase tracking-widest opacity-40">DISPLAY / HEADINGS (LIBRE BASKERVILLE)</p>
                 <div className="space-y-4">
                    <h3 className="text-6xl font-display">Aa</h3>
                    <h3 className="text-4xl font-display">The quick brown fox</h3>
                    <h3 className="text-3xl font-display font-bold">Jumps over the lazy dog</h3>
                 </div>
              </div>
              <div className="space-y-6">
                 <p className="text-[10px] font-bold text-[#6E6E73] uppercase tracking-widest opacity-40">BODY / UI (INTER)</p>
                 <div className="space-y-6">
                    <h3 className="text-6xl font-sans font-medium">Aa</h3>
                    <p className="text-lg font-sans">The quick brown fox jumps over the lazy dog.</p>
                    <p className="text-sm font-sans opacity-60">Used for UI text, content copy, input fields, and tooltips.</p>
                 </div>
              </div>
           </div>
        </section>

        {/* Color Palette Section */}
        <section className="mb-32">
           <h2 className="text-[12px] font-bold text-[#6E6E73] uppercase tracking-[0.4em] mb-12 pb-4 border-b border-gray-100">COLOR PALETTE</h2>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <ColorBox hex="#FAF9F6" label="Background" />
              <ColorBox hex="#FFFFFF" label="Surface" />
              <ColorBox hex="#2D2D30" label="Dark Surface" inverted />
              <ColorBox hex="#5B5BD6" label="Action / Accent" inverted />
           </div>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <ColorBox hex="#1A1A1A" label="Text Primary" inverted />
              <ColorBox hex="#6E6E73" label="Text Secondary" inverted />
              <ColorBox hex="#34C759" label="Success" inverted />
              <ColorBox hex="#F5F2EF" label="Toolbar" />
           </div>
        </section>

        {/* Shadows Section */}
        <section className="mb-32">
           <h2 className="text-[12px] font-bold text-[#6E6E73] uppercase tracking-[0.4em] mb-12 pb-4 border-b border-gray-100">SHADOWS</h2>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="space-y-4">
                 <div className="h-32 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-zinc-50">
                    <span className="text-xs font-serif italic opacity-40">Small</span>
                 </div>
                 <p className="text-[11px] text-[#6E6E73] font-medium leading-relaxed px-2">Used for subtle elevation, buttons, and inputs.</p>
              </div>
              <div className="space-y-4">
                 <div className="h-32 bg-white rounded-2xl shadow-md flex items-center justify-center border border-zinc-50">
                    <span className="text-xs font-serif italic opacity-40">Medium</span>
                 </div>
                 <p className="text-[11px] text-[#6E6E73] font-medium leading-relaxed px-2">Used for dropdowns, cards, and popovers.</p>
              </div>
              <div className="space-y-4">
                 <div className="h-32 bg-white rounded-2xl shadow-xl flex items-center justify-center border border-zinc-50">
                    <span className="text-xs font-serif italic opacity-40">Large</span>
                 </div>
                 <p className="text-[11px] text-[#6E6E73] font-medium leading-relaxed px-2">Used for modals, floating actions, and major overlays.</p>
              </div>
           </div>
        </section>

        {/* Components Section */}
        <section className="mb-32">
           <h2 className="text-[12px] font-bold text-[#6E6E73] uppercase tracking-[0.4em] mb-12 pb-4 border-b border-gray-100">COMPONENTS</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-20 mb-20">
              <div>
                 <h4 className="text-lg font-serif mb-8 text-zinc-500">Buttons</h4>
                 <div className="flex items-center gap-4">
                    <button className="bg-[#1A1A1A] text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg">
                       Get in Touch <Plus size={16} />
                    </button>
                    <button className="bg-[#1A1A1A] text-white p-3 rounded-xl shadow-lg">
                       <Plus size={20} />
                    </button>
                    <button className="bg-white border border-zinc-100 p-3 rounded-xl shadow-sm text-[#5B5BD6]">
                       <Bookmark size={20} />
                    </button>
                 </div>
              </div>
              <div>
                 <h4 className="text-lg font-serif mb-8 text-zinc-500">Mentions & Chips</h4>
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-50 flex items-center gap-4">
                    <p className="text-sm font-sans">Here are the files you needed</p>
                    <div className="bg-zinc-100 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">@masum</div>
                    <span className="text-sm">📁 🏀</span>
                 </div>
              </div>
           </div>

           <div className="mb-20">
              <h4 className="text-lg font-serif mb-8 text-zinc-500">Command Bar / Input</h4>
              <div className="bg-[#1A1A1A] rounded-2xl p-3 flex items-center gap-4 shadow-xl max-w-2xl">
                 <button className="p-2 text-zinc-500 hover:text-white transition-colors border-r border-zinc-800 pr-4">
                    <Plus size={18} />
                 </button>
                 <input 
                    type="text" 
                    placeholder="Type a command..." 
                    className="bg-transparent text-white outline-none flex-grow text-sm font-sans"
                 />
                 <div className="flex items-center gap-3 pl-4">
                    <Image size={18} className="text-zinc-500" />
                    <Mic size={18} className="text-zinc-500" />
                    <MoreHorizontal size={18} className="text-zinc-500" />
                 </div>
              </div>
           </div>

           <div className="mb-20">
              <h4 className="text-lg font-serif mb-8 text-zinc-500">Toolbar</h4>
              <div className="inline-flex items-center gap-1 p-1 bg-white border border-zinc-50 rounded-2xl shadow-md">
                 <button className="px-4 py-2 flex items-center gap-2 text-xs font-bold hover:bg-zinc-50 rounded-xl transition-all">
                    Regular Font <ChevronDown size={14} />
                 </button>
                 <div className="w-[1px] h-4 bg-zinc-100 mx-2"></div>
                 <button className="w-10 h-10 flex items-center justify-center text-xs font-bold hover:bg-zinc-50 rounded-full transition-all bg-zinc-50 shadow-inner">B</button>
                 <button className="w-10 h-10 flex items-center justify-center text-xs font-serif italic hover:bg-zinc-50 rounded-full transition-all">I</button>
                 <button className="w-10 h-10 flex items-center justify-center text-xs font-sans line-through hover:bg-zinc-50 rounded-full transition-all">S</button>
                 <button className="w-10 h-10 flex items-center justify-center text-xs font-sans underline hover:bg-zinc-50 rounded-full transition-all">U</button>
                 <button className="w-10 h-10 flex items-center justify-center hover:bg-zinc-50 rounded-full transition-all"><LinkIcon size={16} /></button>
                 <div className="w-[1px] h-4 bg-zinc-100 mx-2"></div>
                 <button className="w-10 h-10 flex items-center justify-center hover:bg-zinc-50 rounded-full transition-all">≡</button>
                 <button className="w-10 h-10 flex items-center justify-center hover:bg-zinc-50 rounded-full transition-all">⁝≡</button>
              </div>
           </div>

           <div>
              <h4 className="text-lg font-serif mb-8 text-zinc-500">File Attachments</h4>
              <div className="flex items-center gap-6">
                 <div className="w-40 h-32 bg-zinc-50 rounded-2xl border border-zinc-100 relative shadow-sm overflow-hidden flex items-center justify-center">
                    <div className="absolute top-2 right-2 w-5 h-5 bg-[#34C759] rounded-full flex items-center justify-center text-white text-[10px]">✓</div>
                    <div className="w-16 h-10 bg-white/50 rounded-lg"></div>
                    <div className="absolute bottom-4 left-4 w-12 h-2 bg-zinc-200 rounded-full"></div>
                 </div>
                 <div className="w-40 h-32 bg-zinc-50 rounded-2xl border border-zinc-100 relative shadow-sm overflow-hidden flex items-center justify-center opacity-60">
                    <div className="absolute top-2 right-2 w-5 h-5 border-2 border-zinc-200 rounded-full"></div>
                    <div className="w-16 h-10 bg-white/50 rounded-lg"></div>
                    <div className="absolute bottom-4 left-4 w-12 h-2 bg-zinc-200 rounded-full"></div>
                 </div>
                 <div className="w-40 h-32 bg-zinc-50 rounded-2xl border border-zinc-100 relative shadow-sm overflow-hidden flex items-center justify-center opacity-60">
                    <div className="absolute top-2 right-2 w-5 h-5 border-2 border-zinc-200 rounded-full"></div>
                    <div className="w-16 h-10 bg-white/50 rounded-lg"></div>
                    <div className="absolute bottom-4 left-4 w-12 h-2 bg-zinc-200 rounded-full"></div>
                 </div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
};

const ColorBox: React.FC<{ hex: string, label: string, inverted?: boolean }> = ({ hex, label, inverted }) => (
  <div className="space-y-3">
    <div 
      className={`h-40 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col items-center justify-center transition-all hover:scale-[1.02]`} 
      style={{ backgroundColor: hex }}
    >
       <span className={`text-[10px] font-bold tracking-widest ${inverted ? 'text-white' : 'text-[#1A1A1A] opacity-60'}`}>{hex}</span>
    </div>
    <div className="px-1">
      <p className="text-[11px] font-bold text-[#1A1A1A] opacity-60 tracking-tight">{label}</p>
    </div>
  </div>
);

export default StyleGuidePage;
