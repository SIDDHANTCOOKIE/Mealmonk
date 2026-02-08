import React, { useState } from 'react';
import { ViewState } from '../types';
import { Menu, X, Activity, Utensils, User, PieChart } from 'lucide-react';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isAuthenticated: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView, isAuthenticated }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => {
    const isActive = currentView === view;
    return (
      <button
        onClick={() => {
          setView(view);
          setMobileMenuOpen(false);
        }}
        className={`relative flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-500 ease-out group overflow-hidden ${
          isActive 
            ? 'text-emerald-400 bg-white/5 border border-white/10 shadow-glow' 
            : 'text-slate-400 hover:text-white hover:bg-white/5'
        }`}
      >
        <span className={`absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] transition-transform duration-700 ${isActive ? 'translate-x-[100%] animate-pulse-slow' : 'group-hover:translate-x-[100%]'}`} />
        <Icon size={16} className={`relative z-10 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        <span className="relative z-10 text-sm font-medium tracking-wide">{label}</span>
      </button>
    );
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 px-4 py-4 pointer-events-none">
      <div className="max-w-6xl mx-auto pointer-events-auto">
        <div className="glass-panel rounded-2xl px-6 h-16 flex items-center justify-between shadow-2xl relative overflow-hidden">
          
          {/* Subtle top sheen */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          {/* Logo */}
          <button onClick={() => setView(isAuthenticated ? 'dashboard' : 'landing')} className="flex items-center gap-3 group relative z-10">
            <div className="relative w-8 h-8 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center overflow-hidden transition-transform duration-500 group-hover:rotate-180">
               <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-emerald-900/20" />
               <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
            </div>
            <span className="font-sans font-bold text-lg tracking-tight text-white transition-all duration-300 group-hover:text-glow">
              Meal<span className="font-light text-emerald-500/80">Monk</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {isAuthenticated ? (
              <>
                <NavItem view="dashboard" icon={Activity} label="Dashboard" />
                <NavItem view="meals" icon={Utensils} label="Meals" />
                <NavItem view="progress" icon={PieChart} label="Progress" />
                <NavItem view="profile" icon={User} label="Profile" />
              </>
            ) : (
              <button 
                onClick={() => setView('auth')}
                className="relative px-6 py-2 rounded-full font-medium text-sm text-white overflow-hidden group border border-white/10 bg-white/5 hover:border-emerald-500/50 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-emerald-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <span className="relative z-10 group-hover:text-emerald-300 transition-colors">Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden text-slate-300 hover:text-white transition-colors p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden absolute top-24 left-4 right-4 glass-panel rounded-2xl p-4 flex flex-col gap-2 transition-all duration-300 origin-top ${mobileMenuOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-4 pointer-events-none'}`}>
           {isAuthenticated ? (
            <>
              <NavItem view="dashboard" icon={Activity} label="Dashboard" />
              <NavItem view="meals" icon={Utensils} label="Meals" />
              <NavItem view="progress" icon={PieChart} label="Progress" />
              <NavItem view="profile" icon={User} label="Profile" />
            </>
          ) : (
            <button 
              onClick={() => {
                setView('auth');
                setMobileMenuOpen(false);
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 text-black font-bold tracking-wide shadow-glow"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;