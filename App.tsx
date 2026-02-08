import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import TechBackground from './components/TechBackground';
import Preloader from './components/Preloader';
import { ViewState, AuthState, UserProfile, Goal, ActivityLevel, Gender, DailyPlan, DietaryType, AppTheme, MealStatus } from './types';
import { generateMealPlan, getQuickInsight } from './services/geminiService';
import {
  ArrowRight, Check, Dumbbell, Flame, Scale,
  ChevronRight, Sparkles, TrendingUp, Calendar, AlertCircle,
  Utensils, Activity, PieChart as PieChartIcon, Settings, LogOut, ShieldCheck, Zap, Leaf, Egg, Drumstick, User, X, Target
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, Tooltip, BarChart, Bar, YAxis } from 'recharts';

// --- Theme Helper ---
const getThemeColors = (theme: AppTheme) => {
  if (theme === AppTheme.ARNOLD) {
    return {
      primary: 'text-red-500',
      bgPrimary: 'bg-red-500',
      borderPrimary: 'border-red-500',
      glow: 'shadow-[0_0_20px_rgba(239,68,68,0.3)]',
      gradientText: 'from-red-400 via-amber-500 to-red-600',
      chart: '#ef4444',
      accent: '#f59e0b', // Amber
      buttonHover: 'hover:bg-red-400',
      glassHover: 'hover:border-red-500/30'
    };
  }
  return {
    primary: 'text-emerald-500',
    bgPrimary: 'bg-emerald-500',
    borderPrimary: 'border-emerald-500',
    glow: 'shadow-glow',
    gradientText: 'from-emerald-400 via-teal-300 to-emerald-500',
    chart: '#10b981',
    accent: '#34d399',
    buttonHover: 'hover:bg-emerald-400',
    glassHover: 'hover:border-emerald-500/30'
  };
};

// --- Reusable Components ---
// InputField moved outside to prevent focus loss
const InputField = (props: React.InputHTMLAttributes<HTMLInputElement> & { themeColors?: any }) => (
  <input
    {...props}
    className={`w-full bg-slate-900/40 border border-white/10 rounded-xl p-4 text-white placeholder:text-slate-600 outline-none transition-all duration-300 font-mono focus:bg-slate-900/60 ${props.themeColors ? `focus:border-${props.themeColors.primary.split('-')[1]} focus:shadow-glow` : 'focus:border-emerald-500/50'}`}
  />
);

// --- Sub-components (Views) ---

// 1. Landing View
const LandingView: React.FC<{ onStart: () => void }> = ({ onStart }) => (
  <div className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-16">
    <div className="max-w-4xl w-full text-center space-y-10 z-10 relative">

      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-900/10 backdrop-blur-md shadow-glow text-emerald-400 text-[10px] font-mono tracking-widest uppercase mb-6 animate-float">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-glow" />
        AI-Powered Precision Nutrition
      </div>

      {/* Hero Text */}
      <h1 className="text-5xl md:text-8xl font-bold tracking-tight text-white leading-[0.9] drop-shadow-2xl">
        Meal<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 text-glow">Monk</span>
      </h1>

      <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light tracking-wide mix-blend-screen">
        The first mess-optimized nutrition system. We analyze your biometrics and goals to engineer the perfect meal plan from standard options.
      </p>

      {/* CTA Button */}
      <div className="flex flex-col sm:flex-row gap-6 justify-center pt-10">
        <button
          onClick={onStart}
          className="group relative px-10 py-5 bg-white text-slate-950 font-bold rounded-xl overflow-hidden transition-all duration-500 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
        >
          <span className="relative z-10 flex items-center gap-3 tracking-wide">
            Start Optimization <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-300 to-teal-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>
      </div>
    </div>

    {/* Feature Grid */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mt-32 z-10 px-4">
      {[
        { title: "Biometric Analysis", desc: "Calculates BMR & TDEE with clinical precision.", icon: Scale },
        { title: "Mess Optimization", desc: "Adapts to hostel & canteen menus automatically.", icon: Utensils },
        { title: "Dynamic Adjustments", desc: "Real-time plan shifting based on daily input.", icon: TrendingUp }
      ].map((f, i) => (
        <div key={i} className="glass-card p-8 rounded-3xl relative group">
          <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <ArrowRight className="text-emerald-500 -rotate-45" size={20} />
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors duration-300 border border-white/5">
            <f.icon className="text-slate-300 group-hover:text-emerald-400 transition-colors" size={24} />
          </div>
          <h3 className="text-white font-semibold text-xl mb-3 tracking-tight">{f.title}</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-light">{f.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

// 2. Onboarding View
const OnboardingView: React.FC<{ onComplete: (profile: UserProfile) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    gender: Gender.MALE,
    goal: Goal.MAINTAIN,
    activityLevel: ActivityLevel.MODERATE,
    dietaryType: DietaryType.NON_VEG,
    dietaryPreferences: [],
    allergies: [],
    theme: AppTheme.STANDARD
  });

  const handleNext = () => {
    if (step === 3) {
      // Logic unchanged
      const { weight = 70, height = 170, age = 25, gender = Gender.MALE, activityLevel = ActivityLevel.MODERATE, goal = Goal.MAINTAIN } = formData;
      let bmr = 10 * weight + 6.25 * height - 5 * age;
      bmr += gender === Gender.MALE ? 5 : -161;
      const activityMultipliers = {
        [ActivityLevel.SEDENTARY]: 1.2, [ActivityLevel.LIGHT]: 1.375, [ActivityLevel.MODERATE]: 1.55, [ActivityLevel.ACTIVE]: 1.725, [ActivityLevel.ATHLETE]: 1.9
      };
      const tdee = Math.round(bmr * activityMultipliers[activityLevel]);
      let targetCalories = tdee;
      if (goal === Goal.CUT) targetCalories -= 500;
      if (goal === Goal.BULK) targetCalories += 500;
      const protein = Math.round((targetCalories * 0.3) / 4);
      const fats = Math.round((targetCalories * 0.3) / 9);
      const carbs = Math.round((targetCalories * 0.4) / 4);

      onComplete({ ...formData as UserProfile, bmr, tdee, targetCalories, macros: { protein, fats, carbs } });
    } else {
      setStep(s => s + 1);
    }
  };

  const steps = [
    {
      title: "Physical Metrics",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">Age</label>
              <InputField type="number" value={formData.age || ''} onChange={e => setFormData({ ...formData, age: Number(e.target.value) })} placeholder="24" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">Gender</label>
              <div className="relative">
                <select className="w-full bg-slate-900/40 border border-white/10 rounded-xl p-4 text-white appearance-none outline-none focus:border-emerald-500/50 transition-all font-mono"
                  value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value as Gender })}>
                  {Object.values(Gender).map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">▼</div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">Height (cm)</label>
            <InputField type="number" value={formData.height || ''} onChange={e => setFormData({ ...formData, height: Number(e.target.value) })} placeholder="175" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">Weight (kg)</label>
            <InputField type="number" value={formData.weight || ''} onChange={e => setFormData({ ...formData, weight: Number(e.target.value) })} placeholder="70" />
          </div>
        </div>
      )
    },
    {
      title: "Activity Level",
      content: (
        <div className="space-y-3">
          {Object.values(ActivityLevel).map(level => (
            <button key={level}
              onClick={() => setFormData({ ...formData, activityLevel: level })}
              className={`w-full p-5 rounded-xl border text-left transition-all duration-300 relative overflow-hidden group ${formData.activityLevel === level
                ? 'bg-emerald-500/10 border-emerald-500/50 text-white shadow-glow'
                : 'bg-slate-900/30 border-white/5 text-slate-400 hover:bg-slate-800/50 hover:border-white/20'}`}>
              <div className={`absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 transition-transform duration-300 ${formData.activityLevel === level ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-50'}`} />
              <span className="relative z-10 font-medium tracking-wide">{level.replace('_', ' ')}</span>
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Primary Goal",
      content: (
        <div className="grid grid-cols-1 gap-4">
          {[
            { val: Goal.BULK, icon: Dumbbell, desc: "Maximize muscle gain" },
            { val: Goal.CUT, icon: Flame, desc: "Burn fat, keep muscle" },
            { val: Goal.MAINTAIN, icon: Scale, desc: "Improve performance" }
          ].map(g => (
            <button key={g.val}
              onClick={() => setFormData({ ...formData, goal: g.val })}
              className={`p-6 rounded-2xl border flex items-center gap-5 transition-all duration-300 group ${formData.goal === g.val
                ? 'bg-white text-black border-white shadow-[0_0_30px_rgba(255,255,255,0.1)]'
                : 'bg-slate-900/40 border-white/5 text-slate-400 hover:border-white/20 hover:bg-slate-900/60'}`}>
              <div className={`p-3 rounded-full ${formData.goal === g.val ? 'bg-black/10 text-emerald-700' : 'bg-white/5 text-slate-500 group-hover:text-white'}`}>
                <g.icon size={24} />
              </div>
              <div className="text-left">
                <div className="font-bold text-lg">{g.val}</div>
                <div className={`text-xs ${formData.goal === g.val ? 'text-black/60' : 'text-slate-500'}`}>{g.desc}</div>
              </div>
            </button>
          ))}
        </div>
      )
    },
    {
      title: "Dietary Preferences",
      content: (
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] text-emerald-500 uppercase tracking-widest font-mono">Preference Type</label>
            <div className="grid grid-cols-1 gap-3">
              {[
                { type: DietaryType.VEG, icon: Leaf, label: 'Vegetarian' },
                { type: DietaryType.EGGETARIAN, icon: Egg, label: 'Eggetarian' },
                { type: DietaryType.NON_VEG, icon: Drumstick, label: 'Non-Vegetarian' },
              ].map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => setFormData({ ...formData, dietaryType: opt.type })}
                  className={`p-4 rounded-xl border flex items-center gap-4 transition-all duration-300 ${formData.dietaryType === opt.type
                      ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-glow'
                      : 'bg-slate-900/30 border-white/5 text-slate-400 hover:bg-white/5'
                    }`}
                >
                  <div className={`p-2 rounded-full ${formData.dietaryType === opt.type ? 'bg-emerald-500 text-black' : 'bg-white/10'}`}>
                    <opt.icon size={18} />
                  </div>
                  <span className="font-medium">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-slate-400 text-sm font-light">Additional Restrictions (Allergies/Specifics)?</p>
            <InputField
              type="text"
              placeholder="e.g. Peanuts, Gluten Free, No Dairy"
              defaultValue={formData.dietaryPreferences?.[0] || ''}
              onBlur={e => {
                const val = e.target.value;
                if (val) setFormData({ ...formData, dietaryPreferences: [val] })
              }}
            />
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="w-full max-w-lg glass-panel rounded-3xl p-10 relative z-10 shadow-2xl backdrop-blur-2xl">
        {/* Progress Header */}
        <div className="flex justify-between items-center mb-10">
          <span className="text-[10px] font-mono text-emerald-500 tracking-widest uppercase">
            Phase 0{step + 1} <span className="text-slate-600">/ 0{steps.length}</span>
          </span>
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i <= step ? 'w-8 bg-emerald-500 shadow-glow' : 'w-2 bg-slate-800'}`} />
            ))}
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-8 tracking-tight">{steps[step].title}</h2>
        <div className="min-h-[320px]">
          {steps[step].content}
        </div>

        <button onClick={handleNext} className="w-full mt-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-glow hover:-translate-y-1">
          {step === 3 ? "Generate Plan" : "Continue"} <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
};

// 3. Dashboard View
const Dashboard: React.FC<{ user: UserProfile, plan: DailyPlan | null, onRefreshPlan: () => void, onUpdateMealStatus: (type: string, status: MealStatus) => void }> = ({ user, plan, onRefreshPlan, onUpdateMealStatus }) => {
  const [insight, setInsight] = useState("Analyzing...");
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const themeColors = getThemeColors(user.theme);

  useEffect(() => {
    getQuickInsight(user, 1200).then(setInsight);
  }, [user]);

  const macroData = [
    { name: 'Protein', value: user.macros.protein, color: user.theme === AppTheme.ARNOLD ? '#ef4444' : '#10b981' },
    { name: 'Carbs', value: user.macros.carbs, color: '#3b82f6' },
    { name: 'Fats', value: user.macros.fats, color: user.theme === AppTheme.ARNOLD ? '#f59e0b' : '#f59e0b' },
  ];

  return (
    <div className="pt-28 pb-12 px-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <div className={`${themeColors.primary} font-mono text-xs uppercase tracking-widest mb-1 flex items-center gap-2`}>
            <Calendar size={12} /> {todayName}
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Command Center</h1>
          <p className="text-slate-400 mt-2 font-light">Welcome back, {user.name || 'Athlete'}.</p>
        </div>
        <div className="text-right hidden sm:block">
          <div className={`text-3xl font-mono text-white tracking-tighter ${themeColors.glow} drop-shadow-md`}>{user.targetCalories} <span className="text-sm text-slate-500 font-sans tracking-normal">kcal</span></div>
          <div className={`text-[10px] ${themeColors.primary} uppercase tracking-widest mt-1`}>Daily Target</div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* Main Stats - Large Card */}
        <div className={`md:col-span-2 glass-card rounded-3xl p-8 relative overflow-hidden ${themeColors.glassHover}`}>
          <div className={`absolute top-0 right-0 w-32 h-32 ${user.theme === AppTheme.ARNOLD ? 'bg-red-500/10' : 'bg-emerald-500/10'} blur-3xl -z-10`} />
          <div className="flex justify-between items-center mb-8">
            <h3 className={`font-semibold text-white flex items-center gap-3`}><PieChartIcon size={20} className={themeColors.primary} /> Macro Distribution</h3>
            <span className="text-[10px] bg-white/5 border border-white/10 px-3 py-1 rounded-full text-slate-300 font-mono uppercase tracking-wider">Goal: {user.goal}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="w-40 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={macroData} innerRadius={45} outerRadius={65} paddingAngle={6} dataKey="value" stroke="none">
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity size={20} className="text-slate-500" />
              </div>
            </div>
            <div className="flex-1 space-y-4 pl-8">
              {macroData.map(m => (
                <div key={m.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400 font-medium">{m.name}</span>
                    <span className="text-white font-mono">{m.value}g</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.3)]" style={{ width: '60%', backgroundColor: m.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insight */}
        <div className={`md:col-span-2 glass-card rounded-3xl p-8 relative group ${themeColors.glassHover}`}>
          <div className={`absolute inset-0 bg-gradient-to-br ${user.theme === AppTheme.ARNOLD ? 'from-red-500/5' : 'from-emerald-500/5'} to-slate-900/50 opacity-50`} />
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <h3 className={`${themeColors.primary} text-[10px] font-mono tracking-widest uppercase border ${themeColors.borderPrimary} border-opacity-20 px-2 py-1 rounded`}>AI Insight Engine</h3>
              <Sparkles size={20} className={`${themeColors.primary} animate-pulse-slow`} />
            </div>
            <p className="text-xl text-white leading-relaxed font-light italic">"{insight}"</p>
            <div className="mt-auto pt-6 border-t border-white/5">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest">
                <div className={`w-1.5 h-1.5 ${themeColors.bgPrimary} rounded-full animate-pulse`} />
                Live Analysis
              </div>
            </div>
          </div>
        </div>

        {/* Today's Plan Snapshot */}
        <div className={`md:col-span-4 glass-card rounded-3xl p-8 ${themeColors.glassHover}`}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-semibold text-xl text-white">Today's Fuel</h3>
            <button onClick={onRefreshPlan} className={`text-xs font-mono ${themeColors.primary} hover:text-white transition-colors border ${themeColors.borderPrimary} border-opacity-20 hover:border-opacity-50 px-4 py-2 rounded-lg bg-white/5`}>
              Regenerate Plan
            </button>
          </div>

          {plan ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['breakfast', 'lunch', 'dinner'].map((type) => {
                const meal = (plan as any)[type];
                const isConsumed = meal.status === 'CONSUMED';
                const isMissed = meal.status === 'MISSED';

                return (
                  <div key={type} className={`p-6 rounded-2xl bg-slate-900/30 border border-white/5 transition-all duration-300 group relative overflow-hidden ${isConsumed ? 'border-emerald-500/30 bg-emerald-500/5' : isMissed ? 'border-red-500/30 bg-red-500/5 opacity-60' : `${themeColors.glassHover} hover:bg-slate-900/50`}`}>
                    {/* Status Indicator Bar */}
                    <div className={`absolute top-0 left-0 w-1 h-full transition-colors duration-300 ${isConsumed ? 'bg-emerald-500' : isMissed ? 'bg-red-500' : 'bg-transparent group-hover:bg-slate-700'}`} />

                    <div className="flex justify-between items-start mb-3">
                      <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">{type}</div>
                      {isConsumed && <Check size={14} className="text-emerald-500" />}
                      {isMissed && <X size={14} className="text-red-500" />}
                    </div>

                    <div className={`font-semibold text-lg text-white transition-colors mb-2 ${isConsumed ? 'text-emerald-200' : ''}`}>{meal.name}</div>
                    <div className="flex items-center gap-3 text-sm text-slate-400 mb-4">
                      <span className="font-mono text-white">{meal.calories}</span> kcal
                      <span className="w-1 h-1 bg-slate-600 rounded-full" />
                      <span className={`font-mono ${themeColors.primary}`}>{meal.protein}g</span> Pro
                    </div>

                    {/* Action Buttons for Pending Meals */}
                    {!isConsumed && !isMissed && (
                      <div className="flex gap-2 mt-auto pt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={() => onUpdateMealStatus(type, 'CONSUMED')}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-medium border border-emerald-500/20 transition-colors"
                        >
                          <Check size={12} /> Eat
                        </button>
                        <button
                          onClick={() => onUpdateMealStatus(type, 'MISSED')}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium border border-red-500/20 transition-colors"
                        >
                          <X size={12} /> Miss
                        </button>
                      </div>
                    )}
                    {isConsumed && <div className="text-xs text-emerald-500 font-medium mt-auto pt-2">Recorded</div>}
                    {isMissed && <div className="text-xs text-red-500 font-medium mt-auto pt-2">Missed</div>}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 flex flex-col items-center gap-4">
              <div className={`w-8 h-8 border-2 ${themeColors.borderPrimary} border-t-transparent rounded-full animate-spin`}></div>
              <span className="font-mono text-xs uppercase tracking-widest">Generating optimized plan...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 4. Meals View
const MealsView: React.FC<{ plan: DailyPlan | null }> = ({ plan }) => {
  if (!plan) return <div className="pt-32 text-center text-slate-500 font-mono animate-pulse">Accessing meal database...</div>;

  return (
    <div className="pt-28 pb-12 px-6 max-w-5xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Detailed Protocol</h2>
          <p className="text-slate-400 text-sm font-light">Engineered for optimal bioavailability.</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 font-mono uppercase tracking-widest mb-1">Total Daily Intake</div>
          <div className="text-xl font-bold text-white font-mono">{plan.totalCalories} kcal <span className="text-emerald-500">/ {plan.totalProtein}g Protein</span></div>
        </div>
      </div>

      <div className="space-y-8">
        {['breakfast', 'lunch', 'dinner', 'snacks'].map((category) => {
          const items = category === 'snacks' ? plan.snacks : [(plan as any)[category]];
          return (
            <div key={category} className="relative">
              <div className="sticky top-20 z-20 py-2 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 mb-4">
                <h3 className="text-emerald-500 font-mono text-xs uppercase tracking-[0.2em]">{category}</h3>
              </div>

              <div className="grid gap-4">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="glass-card rounded-2xl p-6 md:p-8 group">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                      <div className="flex-1">
                        <h4 className="text-2xl font-semibold text-white group-hover:text-emerald-300 transition-colors duration-300">{item.name}</h4>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <span className="px-3 py-1 rounded-full bg-white/5 text-xs text-slate-300 border border-white/10">{item.portion}</span>
                          {item.ingredients?.map((ing: string, i: number) => (
                            <span key={i} className="px-3 py-1 rounded-full bg-slate-900/50 text-xs text-slate-500 border border-white/5">{ing}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 bg-slate-900/50 px-5 py-3 rounded-xl border border-white/5">
                        <div className="font-mono text-white text-2xl font-bold tracking-tight">{item.calories}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest">KCAL</div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-3 gap-6">
                      <div className="text-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">PROTEIN</div>
                        <div className="font-mono text-emerald-400 text-lg font-bold">{item.protein}g</div>
                      </div>
                      <div className="text-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">CARBS</div>
                        <div className="font-mono text-blue-400 text-lg font-bold">{item.carbs}g</div>
                      </div>
                      <div className="text-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">FATS</div>
                        <div className="font-mono text-amber-400 text-lg font-bold">{item.fats}g</div>
                      </div>
                    </div>

                    {item.aiReasoning && (
                      <div className="mt-6 bg-emerald-900/10 p-4 rounded-xl border border-emerald-500/10 flex gap-4 items-start">
                        <Sparkles size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-emerald-200/90 leading-relaxed font-light">{item.aiReasoning}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
};

// 5. Progress View
const ProgressView: React.FC<{ user: UserProfile, onUpdateProfile: (updates: Partial<UserProfile>) => void }> = ({ user, onUpdateProfile }) => {
  const weeklyData = [
    { day: 'Mon', calories: user.targetCalories - 100, target: user.targetCalories },
    { day: 'Tue', calories: user.targetCalories + 50, target: user.targetCalories },
    { day: 'Wed', calories: user.targetCalories - 20, target: user.targetCalories },
    { day: 'Thu', calories: user.targetCalories + 150, target: user.targetCalories },
    { day: 'Fri', calories: user.targetCalories - 50, target: user.targetCalories },
    { day: 'Sat', calories: user.targetCalories + 200, target: user.targetCalories },
    { day: 'Sun', calories: user.targetCalories, target: user.targetCalories },
  ];

  const themeColors = getThemeColors(user.theme);

  // Calculate Ideal Weight based on BMI 22 (Middle of healthy range 18.5-24.9)
  // BMI = kg / m^2  => kg = BMI * m^2
  const heightInMeters = user.height / 100;
  const idealWeight = Math.round(22 * (heightInMeters * heightInMeters));

  return (
    <div className="pt-28 pb-12 px-6 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Performance Analytics</h1>
          <p className="text-slate-400 mt-2 font-light">Metric tracking and goal alignment.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Goal Trajectory (New) */}
        <div className="glass-card rounded-3xl p-8 flex flex-col">
          <h3 className="font-semibold text-white mb-6 flex items-center gap-2">
            <Target size={18} className={themeColors.primary} /> Weight Vector
          </h3>

          <div className="space-y-6 flex-1">
            <div>
              <label className="text-[10px] text-slate-500 uppercase tracking-widest block mb-2">Target Weight (KG)</label>
              <div className="relative">
                <InputField
                  type="number"
                  value={user.weightGoal || ''}
                  placeholder="Set Goal"
                  onChange={(e) => onUpdateProfile({ weightGoal: Number(e.target.value) })}
                  themeColors={themeColors}
                  style={{ paddingRight: '3rem' }}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">KG</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest">Physiological Ideal (BMI 22)</label>
              </div>
              <div className={`text-2xl font-mono ${themeColors.primary} font-bold`}>{idealWeight} <span className="text-sm text-slate-500 font-sans font-normal">kg</span></div>
              <p className="text-xs text-slate-400 mt-1">Suggested based on your height of {user.height}cm.</p>
            </div>
          </div>
        </div>

        {/* Adherence Chart */}
        <div className="md:col-span-2 glass-card rounded-3xl p-8">
          <h3 className="font-semibold text-white mb-6 flex items-center gap-2"><Activity size={18} className={themeColors.primary} /> Calorie Adherence</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                  cursor={{ fill: '#ffffff05' }}
                />
                <Bar dataKey="calories" fill={themeColors.chart} radius={[4, 4, 0, 0]} barSize={40} fillOpacity={0.8} />
                <Bar dataKey="target" fill="#334155" radius={[4, 4, 0, 0]} barSize={40} opacity={0.3} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Goal Status */}
        <div className="md:col-span-3 glass-card rounded-3xl p-8">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div className="flex-1">
              <h3 className="font-semibold text-white mb-2 flex items-center gap-2"><ShieldCheck size={18} className={themeColors.primary} /> System Status</h3>
              <div className="text-4xl font-bold text-white mt-4">94%</div>
              <div className="text-sm text-slate-400">Consistency Score</div>
            </div>

            <div className="flex-1 grid grid-cols-3 gap-4 border-l border-white/5 pl-0 md:pl-8">
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Current Phase</div>
                <div className="text-white font-mono">{user.goal}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">TDEE</div>
                <div className="text-white font-mono">{user.tdee} kcal</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Adjusted Target</div>
                <div className={`${themeColors.primary} font-mono font-bold`}>{user.targetCalories} kcal</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. Profile View
const ProfileView: React.FC<{ user: UserProfile, onLogout: () => void, onUpdateTheme: (theme: AppTheme) => void }> = ({ user, onLogout, onUpdateTheme }) => {
  const themeColors = getThemeColors(user.theme);

  return (
    <div className="pt-28 pb-12 px-6 max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Biometric Profile</h1>
          <p className="text-slate-400 mt-2 font-light">Manage your physiological data and system preferences.</p>
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium border border-red-500/20">
          <LogOut size={16} /> Disconnect
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-8">
          <h3 className={`text-sm font-mono ${themeColors.primary} uppercase tracking-widest mb-6`}>Core Metrics</h3>
          <div className="grid grid-cols-2 gap-y-6">
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">NAME</div>
              <div className="text-2xl font-mono text-white truncate pr-2">{user.name}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">AGE</div>
              <div className="text-2xl font-mono text-white">{user.age}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">HEIGHT</div>
              <div className="text-2xl font-mono text-white">{user.height} <span className="text-sm text-slate-500">cm</span></div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">WEIGHT</div>
              <div className="text-2xl font-mono text-white">{user.weight} <span className="text-sm text-slate-500">kg</span></div>
            </div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">GOAL WEIGHT</div>
              <div className={`text-2xl font-mono ${user.weightGoal ? 'text-white' : 'text-slate-600'}`}>
                {user.weightGoal ? user.weightGoal : '--'} <span className="text-sm text-slate-500">kg</span>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-8">
          <h3 className={`text-sm font-mono ${themeColors.primary} uppercase tracking-widest mb-6`}>System Configuration</h3>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs text-slate-400 uppercase tracking-wide">Interface Theme</label>
              <div className="relative">
                <select
                  value={user.theme || AppTheme.STANDARD}
                  onChange={(e) => onUpdateTheme(e.target.value as AppTheme)}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-3 text-white appearance-none outline-none focus:border-white/30 transition-all font-mono text-sm"
                >
                  <option value={AppTheme.STANDARD}>Standard Protocol (Emerald)</option>
                  <option value={AppTheme.ARNOLD}>Arnold Mode (Industrial Red)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">▼</div>
              </div>
            </div>

            <div className={`flex justify-between items-center p-3 ${user.theme === AppTheme.ARNOLD ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'} rounded-xl border`}>
              <span className={`${themeColors.primary} text-sm font-medium`}>Daily Target</span>
              <span className="text-white font-mono font-bold">{user.targetCalories} kcal</span>
            </div>
          </div>
        </div>

        {/* Dietary Prefs Display */}
        <div className="md:col-span-2 glass-card rounded-3xl p-8">
          <h3 className={`text-sm font-mono ${themeColors.primary} uppercase tracking-widest mb-4`}>Dietary Filters</h3>
          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1 ${user.theme === AppTheme.ARNOLD ? 'bg-red-500/20 text-red-300 border-red-500/20' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/20'} rounded-full text-sm border font-semibold`}>
              {user.dietaryType.replace('_', ' ')}
            </span>
            {user.dietaryPreferences.map((pref, i) => (
              <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-sm text-slate-300 border border-white/10">
                {pref}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. Auth View
const AuthView: React.FC<{ onLogin: (name: string) => void }> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin(name);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 z-20 relative">
      <div className="w-full max-w-md glass-panel p-10 rounded-3xl shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 blur-[50px] rounded-full" />

        <div className="text-center mb-10 relative z-10">
          <div className="inline-block p-4 rounded-2xl bg-slate-900/50 border border-white/10 mb-6 shadow-glow">
            <Zap className="text-emerald-400" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Identify</h2>
          <p className="text-slate-400 text-sm mt-3 font-light">Secure access to your biometric profile</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 relative z-10">
          <div className="space-y-1">
            <label className="text-xs text-slate-500 uppercase tracking-wide ml-1">User Name</label>
            <InputField
              type="text"
              placeholder="e.g. John Connor"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500 uppercase tracking-wide ml-1">Email</label>
            <input type="email" placeholder="user@mealmonk.com" className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-4 text-white focus:border-emerald-500/50 focus:shadow-glow outline-none transition-all placeholder:text-slate-600 font-mono text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500 uppercase tracking-wide ml-1">Passkey</label>
            <input type="password" placeholder="••••••••" className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-4 text-white focus:border-emerald-500/50 focus:shadow-glow outline-none transition-all placeholder:text-slate-600 font-mono text-sm" />
          </div>

          <button type="submit" disabled={loading || !name} className="w-full py-4 bg-white text-slate-950 font-bold rounded-xl hover:bg-emerald-400 transition-all duration-300 mt-4 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? "Establishing Secure Link..." : "Authenticate"}
          </button>
        </form>

        <div className="mt-8 text-center text-[10px] text-slate-600 uppercase tracking-widest">
          Meal Monk Precision Protocol v2.1
        </div>
      </div>
    </div>
  );
};

// Main App
const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('landing');
  const [loading, setLoading] = useState(true);
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null
  });
  const [dailyPlan, setDailyPlan] = useState<DailyPlan | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('messai_user');
    if (savedUser) {
      setAuthState({
        isAuthenticated: true,
        user: JSON.parse(savedUser)
      });
    }
  }, []);

  const handlePreloaderComplete = () => {
    setLoading(false);
    if (authState.isAuthenticated && authState.user) {
      setView('dashboard');
      fetchPlan(authState.user);
    }
  };

  const fetchPlan = async (user: UserProfile) => {
    // Create a hash of user requirements to ensure personalized plans
    const userHash = `${user.goal}_${user.targetCalories}_${user.dietaryType}_${user.allergies.join(',')}_${user.dietaryPreferences.join(',')}`;

    // Check if we have a saved plan for today with matching user profile
    const todayStr = new Date().toDateString();
    const savedPlanStr = localStorage.getItem('messai_plan');
    const savedHash = localStorage.getItem('messai_plan_hash');

    if (savedPlanStr && savedHash === userHash) {
      const savedPlan = JSON.parse(savedPlanStr);
      const savedDate = new Date(savedPlan.date).toDateString();
      if (savedDate === todayStr) {
        setDailyPlan(savedPlan);
        return;
      }
    }

    setDailyPlan(null);
    const plan = await generateMealPlan(user);
    if (plan) {
      setDailyPlan(plan);
      localStorage.setItem('messai_plan', JSON.stringify(plan));
      localStorage.setItem('messai_plan_hash', userHash);
    }
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    // Default theme standard
    const newProfile = { ...profile, theme: AppTheme.STANDARD, name: 'Athlete' }; // Default name if onboarding doesn't have it
    setAuthState({ isAuthenticated: true, user: newProfile });
    localStorage.setItem('messai_user', JSON.stringify(newProfile));
    setView('dashboard');
    fetchPlan(newProfile);
  };

  const handleLogin = (name: string) => {
    if (!authState.user) {
      // If no user exists, go to onboarding but pass the name
      // For simplicity in this demo, if no local user, we force onboarding
      // In a real app, we'd fetch user from DB. 
      // Here we just proceed to onboarding.
      setView('onboarding');
    } else {
      const updatedUser = { ...authState.user, name };
      setAuthState({ isAuthenticated: true, user: updatedUser });
      localStorage.setItem('messai_user', JSON.stringify(updatedUser));
      setView('dashboard');
      fetchPlan(updatedUser);
    }
  };

  const handleLogout = () => {
    setAuthState({ isAuthenticated: false, user: null });
    localStorage.removeItem('messai_user');
    setDailyPlan(null);
    setView('landing');
  };

  const updateTheme = (newTheme: AppTheme) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, theme: newTheme };
      setAuthState({ ...authState, user: updatedUser });
      localStorage.setItem('messai_user', JSON.stringify(updatedUser));
    }
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...updates };
      setAuthState({ ...authState, user: updatedUser });
      localStorage.setItem('messai_user', JSON.stringify(updatedUser));
    }
  };

  const handleUpdateMealStatus = (type: string, status: MealStatus) => {
    if (!dailyPlan) return;

    // Create deep copy
    const newPlan = JSON.parse(JSON.stringify(dailyPlan));

    if (type === 'breakfast') newPlan.breakfast.status = status;
    else if (type === 'lunch') newPlan.lunch.status = status;
    else if (type === 'dinner') newPlan.dinner.status = status;

    setDailyPlan(newPlan);
    localStorage.setItem('messai_plan', JSON.stringify(newPlan));
  };

  if (loading) return <Preloader onComplete={handlePreloaderComplete} />;

  return (
    <div className="bg-slate-950 min-h-screen text-slate-200 font-sans selection:bg-emerald-500/30 selection:text-white overflow-hidden">
      <div className="fixed inset-0 z-0">
        <TechBackground variant={view === 'landing' ? 'grid' : view === 'dashboard' ? 'wave' : 'calm'} theme={authState.user?.theme} />
        {/* Global Ambient Glows */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-950/0 via-slate-950/50 to-slate-950 pointer-events-none" />
        <div className={`absolute -bottom-1/2 -left-1/4 w-[1000px] h-[1000px] ${authState.user?.theme === AppTheme.ARNOLD ? 'bg-red-500/5' : 'bg-emerald-500/5'} rounded-full blur-[120px] pointer-events-none`} />
      </div>

      {view !== 'landing' && view !== 'auth' && view !== 'onboarding' && (
        <Navbar
          currentView={view}
          setView={setView}
          isAuthenticated={authState.isAuthenticated}
        />
      )}

      <main className="relative z-10">
        {view === 'landing' && <LandingView onStart={() => setView(authState.isAuthenticated ? 'dashboard' : 'auth')} />}
        {view === 'auth' && <AuthView onLogin={handleLogin} />}
        {view === 'onboarding' && <OnboardingView onComplete={handleOnboardingComplete} />}
        {view === 'dashboard' && authState.user && (
          <Dashboard
            user={authState.user}
            plan={dailyPlan}
            onRefreshPlan={() => fetchPlan(authState.user!)}
            onUpdateMealStatus={handleUpdateMealStatus}
          />
        )}
        {view === 'meals' && <MealsView plan={dailyPlan} />}
        {view === 'progress' && authState.user && <ProgressView user={authState.user} onUpdateProfile={handleUpdateProfile} />}
        {view === 'profile' && authState.user && <ProfileView user={authState.user} onLogout={handleLogout} onUpdateTheme={updateTheme} />}
      </main>
    </div>
  );
};

export default App;