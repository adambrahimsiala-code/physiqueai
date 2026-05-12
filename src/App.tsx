import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Dumbbell, Target, TrendingUp, Zap, 
  MessageCircle, LogOut, 
  Activity, Utensils, BarChart3 
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast, { Toaster } from 'react-hot-toast';

// Types
interface UserData {
  name: string;
  age: number;
  weight: number;
  height: number;
  goal: string;
  experience: string;
}

interface Workout {
  id: number;
  name: string;
  sets: number;
  reps: string;
  rest: string;
}

interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface ProgressEntry {
  date: string;
  weight: number;
  calories: number;
}

interface ChatMessage {
  id: number;
  text: string;
  isAI: boolean;
}

const PhysiqueAI: React.FC = () => {
  // Navigation
  const [currentPage, setCurrentPage] = useState<'landing' | 'auth' | 'onboarding' | 'dashboard' | 'meals' | 'workouts' | 'progress' | 'chat'>('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');

  // User Data
  const [userData, setUserData] = useState<UserData>({
    name: '', age: 28, weight: 75, height: 175, goal: 'build-muscle', experience: 'intermediate'
  });

  // App State
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [progressData, setProgressData] = useState<ProgressEntry[]>([
    { date: '2024-01-01', weight: 78, calories: 2150 },
    { date: '2024-01-08', weight: 77, calories: 2250 },
    { date: '2024-01-15', weight: 76.5, calories: 2100 },
    { date: '2024-01-22', weight: 75.8, calories: 2350 },
  ]);
  const [hydration, setHydration] = useState(6);
  const [streak, setStreak] = useState(12);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 1, text: "Hello! I'm your AI Coach. How can I help you reach your physique goals today?", isAI: true }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Form states
  const [bmiResult, setBmiResult] = useState<number | null>(null);
  const [calorieResult, setCalorieResult] = useState<number | null>(null);
  const [macroResult, setMacroResult] = useState<any>(null);

  // Load from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('physiqueai_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUserData(parsed);
      setIsLoggedIn(true);
      setCurrentPage('dashboard');
    }
    
    const savedProgress = localStorage.getItem('physiqueai_progress');
    if (savedProgress) setProgressData(JSON.parse(savedProgress));
    
    const savedHydration = localStorage.getItem('physiqueai_hydration');
    if (savedHydration) setHydration(parseInt(savedHydration));
    
    const savedStreak = localStorage.getItem('physiqueai_streak');
    if (savedStreak) setStreak(parseInt(savedStreak));

    const savedChat = localStorage.getItem('physiqueai_chat');
    if (savedChat) setChatMessages(JSON.parse(savedChat));
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isLoggedIn) {
      localStorage.setItem('physiqueai_user', JSON.stringify(userData));
      localStorage.setItem('physiqueai_progress', JSON.stringify(progressData));
      localStorage.setItem('physiqueai_hydration', hydration.toString());
      localStorage.setItem('physiqueai_streak', streak.toString());
    }
  }, [userData, progressData, hydration, streak, isLoggedIn]);

  // BMI Calculator
  const calculateBMI = () => {
    const bmi = (userData.weight / ((userData.height / 100) ** 2));
    setBmiResult(parseFloat(bmi.toFixed(1)));
    toast.success(`Your BMI is ${bmi.toFixed(1)}`);
  };

  // Calorie Calculator (Mifflin-St Jeor)
  const calculateCalories = () => {
    const bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age + 5;
    const activityMultipliers: { [key: string]: number } = {
      'beginner': 1.2, 'intermediate': 1.55, 'advanced': 1.725
    };
    const tdee = Math.round(bmr * (activityMultipliers[userData.experience] || 1.55));
    const goalAdjust = userData.goal === 'build-muscle' ? 300 : userData.goal === 'lose-fat' ? -400 : 0;
    const target = tdee + goalAdjust;
    
    setCalorieResult(target);
    toast.success(`Daily target: ${target} calories`);
  };

  // Macro Calculator
  const calculateMacros = () => {
    if (!calorieResult) calculateCalories();
    const calories = calorieResult || 2400;
    
    const protein = Math.round((calories * 0.3) / 4);
    const carbs = Math.round((calories * 0.4) / 4);
    const fat = Math.round((calories * 0.3) / 9);
    
    const macros = { protein, carbs, fat, calories };
    setMacroResult(macros);
    toast.success('Macros calculated!');
  };

  // AI Workout Generator
  const generateWorkout = () => {
    setTimeout(() => {
      const baseWorkouts: Workout[] = [
        { id: 1, name: "Barbell Bench Press", sets: 4, reps: "8-10", rest: "90s" },
        { id: 2, name: "Pull-Ups", sets: 4, reps: "6-8", rest: "90s" },
        { id: 3, name: "Overhead Press", sets: 3, reps: "10-12", rest: "60s" },
        { id: 4, name: "Romanian Deadlifts", sets: 3, reps: "8-10", rest: "90s" },
        { id: 5, name: "Dumbbell Rows", sets: 3, reps: "10-12", rest: "60s" },
      ];

      if (userData.goal === 'lose-fat') {
        baseWorkouts.push({ id: 6, name: "Kettlebell Swings", sets: 4, reps: "15", rest: "45s" });
      }
      if (userData.experience === 'advanced') {
        baseWorkouts[0].sets = 5;
      }
      
      setWorkouts(baseWorkouts);
      setCurrentPage('workouts');
      toast.success('Personalized workout generated!');
    }, 800);
  };

  // Meal Plan Generator
  const generateMealPlan = () => {
    setTimeout(() => {
      const baseMeals: Meal[] = [
        { name: "Grilled Chicken Bowl", calories: 520, protein: 48, carbs: 42, fat: 18 },
        { name: "Salmon & Quinoa", calories: 610, protein: 42, carbs: 48, fat: 28 },
        { name: "Protein Pancakes", calories: 380, protein: 35, carbs: 32, fat: 12 },
        { name: "Lean Beef Stir Fry", calories: 545, protein: 44, carbs: 38, fat: 22 },
        { name: "Greek Yogurt Parfait", calories: 290, protein: 28, carbs: 24, fat: 9 },
      ];
      
      setMeals(baseMeals);
      setCurrentPage('meals');
      toast.success('AI Meal Plan ready!');
    }, 700);
  };

  // Log Progress
  const logProgress = () => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: ProgressEntry = {
      date: today,
      weight: userData.weight,
      calories: calorieResult || 2200,
    };
    
    const updated = [...progressData.filter(p => p.date !== today), newEntry].sort((a, b) => a.date.localeCompare(b.date));
    setProgressData(updated);
    setStreak(streak + 1);
    toast.success('Progress logged! Streak +1');
  };

  // Hydration tracker
  const updateHydration = (delta: number) => {
    const newVal = Math.max(0, Math.min(12, hydration + delta));
    setHydration(newVal);
    if (newVal >= 8) toast.success('Hydration goal achieved!');
  };

  // AI Coach Chat
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const getAIResponse = (input: string): string => {
    const lower = input.toLowerCase();

    // Protein
    if (lower.match(/protein|eat.*food|diet|nutrition/)) {
      const proteinTarget = Math.round(userData.weight * 1.8);
      return `Based on your weight of ${userData.weight}kg, I recommend ${proteinTarget}g of protein daily (1.8g/kg). Spread it across 4-5 meals for optimal absorption. Good sources: chicken breast (31g/100g), Greek yogurt (10g/100g), eggs (6g each), and whey protein (24g/scoop).`;
    }
    // Workout / training
    if (lower.match(/workout|train|exercise|lift|gym|strength/)) {
      const splits = userData.experience === 'advanced' ? '5-day PPL' : userData.experience === 'intermediate' ? '4-day upper/lower' : '3-day full body';
      return `For your ${userData.experience} level, I recommend a ${splits} split. Focus on progressive overload — aim to add 2.5kg to your lifts every 1-2 weeks. Don't skip warm-ups and mobility work! Use the "Workouts" tab to generate your full plan.`;
    }
    // Weight / BMI
    if (lower.match(/weight|bmi|scale|heavy|light|lose.*weight/)) {
      const bmi = parseFloat((userData.weight / ((userData.height / 100) ** 2)).toFixed(1));
      const bmiCat = bmi < 18.5 ? 'underweight' : bmi < 25 ? 'normal' : bmi < 30 ? 'overweight' : 'obese';
      return `Your current BMI is ${bmi} (${bmiCat}). At ${userData.weight}kg and ${userData.height}cm, ${bmiCat === 'normal' ? 'you\'re in a healthy range. Focus on body recomposition!' : 'aim for gradual changes of 0.25-0.5kg per week.'} Track your weight weekly at the same time for consistency.`;
    }
    // Calorie / TDEE
    if (lower.match(/calorie|tdee|eat.*much|how.*many.*calorie|cutoff|deficit|surplus/)) {
      const bmr = 10 * userData.weight + 6.25 * userData.height - 5 * userData.age + 5;
      const tdee = Math.round(bmr * 1.55);
      const goalAdj = userData.goal === 'build-muscle' ? 300 : userData.goal === 'lose-fat' ? -400 : 0;
      const target = tdee + goalAdj;
      return `Your estimated TDEE is ${tdee} kcal/day. For your goal (${userData.goal.replace('-', ' ')}), aim for ${target} calories/day. That's a ${goalAdj > 0 ? '+' : ''}${goalAdj} calorie ${goalAdj > 0 ? 'surplus' : goalAdj < 0 ? 'deficit' : 'maintenance'}. Track for 2 weeks and adjust if your weight isn't moving in the right direction.`;
    }
    // Sleep / recovery
    if (lower.match(/sleep|rest|recovery|tired|overtrain/)) {
      return `Recovery is where gains happen! Aim for 7-9 hours of quality sleep. Keep your room cool (18-20°C), avoid screens 1hr before bed, and consider magnesium glycinate (400mg). On rest days, do 20min of light walking or stretching to aid blood flow.`;
    }
    // Supplement
    if (lower.match(/supplement|creatine|vitamin|pre.*workout|pill/)) {
      return `Top evidence-backed supplements: 1) Creatine monohydrate 5g daily — proven for strength & size. 2) Whey protein — convenient protein source. 3) Vitamin D3 (2000-5000 IU) if you don't get much sun. 4) Omega-3 fish oil for heart health. Skip the rest — they're mostly marketing.`;
    }
    // Cardio / HIIT
    if (lower.match(/cardio|hiit|run|jog|zone.*2|endurance/)) {
      return `For muscle building, keep cardio to 2-3 sessions of 20-30min Zone 2 (light, conversational pace) per week. If you want to lose fat, you can add 1 HIIT session. Don't overdo cardio — it can interfere with recovery and strength gains. Walking 8000-10000 steps daily is excellent.`;
    }
    // Motivation / stuck / plateau
    if (lower.match(/motivat|plateau|stuck|lazy|discipline|consisten/)) {
      return `Plateaus are normal — your body adapts! Try: 1) Change exercise selection (e.g., swap barbell for dumbbell). 2) Adjust rep ranges (try 15-20 reps for hypertrophy). 3) Deload for a week (50% weight, same reps). 4) Recheck your calorie intake — you may have adapted. Consistency over intensity, always!`;
    }
    // Meal timing / frequency
    if (lower.match(/when.*eat|meal.*time|fast|intermittent|morning|before.*train|after.*train/)) {
      return `Total daily intake matters more than timing, but there are small optimizations: Eat protein-rich meals every 3-4 hours. Have carbs 2-3hrs before training for energy. Post-workout: 20-40g protein + carbs within 2hrs. If you do intermittent fasting, keep your eating window at least 8 hours wide.`;
    }
    // Greeting
    if (lower.match(/^(hi|hello|hey|howdy|yo|hola)/)) {
      return `Hey ${userData.name || 'friend'}! 👋 I'm your AI coach. I can help with workouts, nutrition, supplement advice, tracking, and motivation. What do you want to focus on today?`;
    }
    // Hydration
    if (lower.match(/water|drink|hydrat|thirst/)) {
      return `Aim for ${Math.round(userData.weight * 0.033)}L of water daily (33ml/kg). During training, add 500ml per hour. Check the Progress tab to track your daily hydration. Signs you need more: dark urine, headaches, and fatigue.`;
    }
    // Thank you
    if (lower.match(/thanks|thank|appreciate|awesome|great/)) {
      return `You're welcome! 💪 Remember: the best program is the one you actually follow. Stay consistent and I'll be here whenever you need guidance.`;
    }
    // Default smart response
    const defaults = [
      `That's a great question! Based on your profile (${userData.experience} level, ${userData.goal.replace('-', ' ')} goal), I'd suggest focusing on the fundamentals: progressive overload in training, adequate protein (1.6-2.2g/kg), and 7-9hrs sleep. Want me to elaborate on any of these?`,
      `I hear you! Let me break it down: For your ${userData.goal.replace('-', ' ')} goal at ${userData.weight}kg, consistency is everything. Try tracking your workouts in the app and logging meals daily. Small daily improvements compound into massive results!`,
      `Good topic! Here's my advice tailored for you: You're ${userData.age} with an ${userData.experience} training background. That means you should focus on structured progression — don't just follow random workout videos. Use the AI workout generator for a personalized plan!`,
    ];
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  const sendChatMessage = (overrideText?: string) => {
    const text = overrideText || chatInput;
    if (!text.trim()) return;

    const userMsg: ChatMessage = { id: Date.now(), text: text, isAI: false };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    // Save chat to localStorage
    const allMsgs = [...chatMessages, userMsg];
    localStorage.setItem('physiqueai_chat', JSON.stringify(allMsgs));

    const delay = 800 + Math.random() * 1200;
    setTimeout(() => {
      const response = getAIResponse(text);
      const aiMsg: ChatMessage = { id: Date.now() + 1, text: response, isAI: true };
      setChatMessages(prev => [...prev, aiMsg]);
      localStorage.setItem('physiqueai_chat', JSON.stringify([...allMsgs, aiMsg]));
      setIsTyping(false);
    }, delay);
  };

  const quickSuggestions = [
    { label: '💪 Workout plan', query: 'Give me a workout plan' },
    { label: '🥗 Meal advice', query: 'What should I eat?' },
    { label: '🔥 Calorie target', query: 'What is my calorie target?' },
    { label: '😴 Recovery tips', query: 'How can I improve recovery?' },
    { label: '💊 Supplements', query: 'What supplements should I take?' },
    { label: '🏃 Cardio advice', query: 'How much cardio should I do?' },
  ];

  // Auth handlers
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setShowAuthModal(false);
    
    if (authMode === 'signup') {
      setCurrentPage('onboarding');
    } else {
      setCurrentPage('dashboard');
    }
    toast.success(`Welcome${userData.name ? ', ' + userData.name : ''}!`);
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
    toast.success('Profile saved! Welcome to PhysiqueAI.');
  };

  const logout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setCurrentPage('landing');
    setUserData({ name: '', age: 28, weight: 75, height: 175, goal: 'build-muscle', experience: 'intermediate' });
    setWorkouts([]); setMeals([]); setHydration(6);
    toast.success('Logged out successfully');
  };

  // Navigation
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'meals', label: 'Meals', icon: Utensils },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'chat', label: 'AI Coach', icon: MessageCircle },
  ];

  // Render Page Content
  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return (
          <div className="min-h-screen bg-[#0a0a0f] text-white">
            {/* Hero */}
            <div className="relative flex min-h-[100vh] items-center justify-center px-6">
              <div className="absolute inset-0 bg-[radial-gradient(#1f2937_0.5px,transparent_1px)] bg-[length:4px_4px]"></div>
              <div className="relative z-10 max-w-4xl text-center">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1 text-sm border border-white/10">
                  <Zap className="h-4 w-4 text-cyan-400" /> POWERED BY AI
                </div>
                <h1 className="text-7xl font-bold tracking-tighter mb-4">
                  Physique<span className="neon-text">AI</span>
                </h1>
                <p className="text-2xl text-white/70 mb-10">Your personal AI trainer.<br />Sculpt the body you deserve.</p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onClick={() => setShowAuthModal(true)} className="btn-primary px-10 py-4 rounded-2xl text-lg font-semibold">
                    Start Free Trial
                  </button>
                  <button onClick={() => setCurrentPage('auth')} className="px-10 py-4 rounded-2xl text-lg border border-white/20 hover:bg-white/5">
                    Log In
                  </button>
                </div>
                <div className="mt-12 flex justify-center gap-8 text-sm opacity-60">
                  <div>10k+ athletes</div><div>98% success rate</div><div>24/7 AI Coach</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'auth':
        return (
          <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center px-4">
            <div className="glass w-full max-w-md p-9 rounded-3xl">
              <div className="text-center mb-8">
                <Dumbbell className="mx-auto h-12 w-12 text-cyan-400" />
                <h2 className="mt-4 text-4xl font-bold tracking-tight">PhysiqueAI</h2>
              </div>
              <form onSubmit={handleAuth} className="space-y-5">
                <input type="text" placeholder="Full Name" value={userData.name} onChange={(e) => setUserData({...userData, name: e.target.value})} className="input w-full px-5 py-4 rounded-2xl text-lg" required />
                <input type="email" placeholder="Email" className="input w-full px-5 py-4 rounded-2xl text-lg" required />
                <input type="password" placeholder="Password" className="input w-full px-5 py-4 rounded-2xl text-lg" required />
                <button type="submit" className="btn-primary w-full py-4 rounded-2xl text-lg font-semibold mt-2">
                  {authMode === 'signup' ? 'Create Account' : 'Sign In'}
                </button>
              </form>
              <p className="mt-6 text-center text-sm text-white/60">
                {authMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button onClick={() => setAuthMode(authMode === 'signup' ? 'login' : 'signup')} className="text-cyan-400 font-medium">Switch</button>
              </p>
            </div>
          </div>
        );

      case 'onboarding':
        return (
          <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
            <div className="glass w-full max-w-lg p-9 rounded-3xl">
              <h2 className="text-4xl font-semibold mb-2 tracking-tight">Tell us about you</h2>
              <p className="text-white/60 mb-8">We'll build your perfect training plan.</p>
              
              <form onSubmit={handleOnboardingSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm mb-1.5 text-white/70">Current Weight (kg)</label>
                  <input type="number" value={userData.weight} onChange={e => setUserData({...userData, weight: +e.target.value})} className="input w-full px-5 py-3 rounded-2xl" />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <div><label className="block text-sm mb-1.5 text-white/70">Height (cm)</label><input type="number" value={userData.height} onChange={e => setUserData({...userData, height: +e.target.value})} className="input w-full px-5 py-3 rounded-2xl" /></div>
                  <div><label className="block text-sm mb-1.5 text-white/70">Age</label><input type="number" value={userData.age} onChange={e => setUserData({...userData, age: +e.target.value})} className="input w-full px-5 py-3 rounded-2xl" /></div>
                </div>
                <div>
                  <label className="block text-sm mb-1.5 text-white/70">Primary Goal</label>
                  <select value={userData.goal} onChange={e => setUserData({...userData, goal: e.target.value})} className="input w-full px-5 py-3 rounded-2xl">
                    <option value="build-muscle">Build Muscle</option><option value="lose-fat">Lose Fat</option><option value="maintain">Maintain</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary w-full py-4 text-lg rounded-2xl font-semibold">Generate My Plan →</button>
              </form>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div className="p-8 max-w-6xl mx-auto">
            <div className="flex justify-between items-end mb-10">
              <div><h1 className="text-5xl font-semibold tracking-tighter">Welcome back, {userData.name || 'Athlete'}</h1><p className="text-white/60 mt-2">Here's your fitness overview</p></div>
              <div className="text-right"><div className="text-5xl font-bold text-cyan-400 tracking-tighter">{streak}</div><div className="text-sm text-white/60">DAY STREAK</div></div>
            </div>

            {/* Quick Stats + Calculators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-9">
              <div className="glass p-7 rounded-3xl card">
                <div className="flex items-center gap-3 mb-5"><Target className="text-cyan-400" /><span className="font-medium">BMI Calculator</span></div>
                <button onClick={calculateBMI} className="btn-primary px-8 py-2.5 rounded-2xl text-sm">Calculate BMI</button>
                {bmiResult && <div className="text-5xl mt-5 font-semibold tracking-tighter">{bmiResult}</div>}
              </div>
              <div className="glass p-7 rounded-3xl card">
                <div className="flex items-center gap-3 mb-5"><Activity className="text-purple-400" /><span className="font-medium">Calorie Target</span></div>
                <button onClick={calculateCalories} className="btn-primary px-8 py-2.5 rounded-2xl text-sm">Calculate TDEE</button>
                {calorieResult && <div className="text-5xl mt-5 font-semibold tracking-tighter">{calorieResult}<span className="text-xl align-super">kcal</span></div>}
              </div>
              <div className="glass p-7 rounded-3xl card">
                <div className="flex items-center gap-3 mb-5"><Utensils className="text-emerald-400" /><span className="font-medium">Macros</span></div>
                <button onClick={calculateMacros} className="btn-primary px-8 py-2.5 rounded-2xl text-sm">Get Macros</button>
                {macroResult && <div className="mt-5 flex gap-5 text-sm"><div>P: {macroResult.protein}g</div><div>C: {macroResult.carbs}g</div><div>F: {macroResult.fat}g</div></div>}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
              <button onClick={generateWorkout} className="glass p-8 rounded-3xl flex items-center gap-5 text-left hover:bg-white/5 transition card"><Dumbbell className="w-10 h-10 text-cyan-400" /><div><div className="font-semibold text-xl">Generate Workout</div><div className="text-sm text-white/60 mt-1">Personalized training plan</div></div></button>
              <button onClick={generateMealPlan} className="glass p-8 rounded-3xl flex items-center gap-5 text-left hover:bg-white/5 transition card"><Utensils className="w-10 h-10 text-purple-400" /><div><div className="font-semibold text-xl">AI Meal Plan</div><div className="text-sm text-white/60 mt-1">Macro-optimized recipes</div></div></button>
            </div>
          </div>
        );

      case 'meals':
        return (
          <div className="p-8 max-w-5xl mx-auto">
            <div className="flex justify-between mb-8"><h2 className="text-4xl font-semibold tracking-tight">AI Meal Plan</h2><button onClick={generateMealPlan} className="btn-primary px-6 py-2 rounded-2xl text-sm">Regenerate</button></div>
            {meals.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {meals.map((meal, idx) => (
                  <div key={idx} className="glass rounded-3xl p-7">
                    <div className="font-semibold text-xl tracking-tight mb-5">{meal.name}</div>
                    <div className="flex gap-8 text-sm"><div><span className="block text-3xl font-semibold tracking-tighter text-cyan-400">{meal.calories}</span><span className="text-white/60">calories</span></div><div className="space-y-px pt-1 text-xs"><div>Protein {meal.protein}g</div><div>Carbs {meal.carbs}g</div><div>Fat {meal.fat}g</div></div></div>
                  </div>
                ))}
              </div>
            ) : <div className="glass text-center py-16 rounded-3xl text-white/70">Click "Generate Meal Plan" from dashboard.</div>}
          </div>
        );

      case 'workouts':
        return (
          <div className="p-8 max-w-5xl mx-auto">
            <div className="flex justify-between mb-8"><h2 className="text-4xl font-semibold tracking-tight">Today's Workout</h2><button onClick={generateWorkout} className="btn-primary px-6 py-2 rounded-2xl text-sm">New Plan</button></div>
            {workouts.length > 0 ? (
              <div className="space-y-3">
                {workouts.map((ex, i) => (
                  <div key={i} className="glass px-8 py-6 rounded-3xl flex items-center justify-between">
                    <div><div className="font-medium text-xl tracking-tight">{ex.name}</div><div className="text-xs text-white/50 mt-px">Rest: {ex.rest}</div></div>
                    <div className="text-right text-sm"><div className="font-mono text-cyan-400 tracking-[3px]">{ex.sets} SETS</div><div className="font-medium text-white/80">{ex.reps} REPS</div></div>
                  </div>
                ))}
              </div>
            ) : <div className="glass text-center py-16 rounded-3xl">Generate your personalized workout from the dashboard.</div>}
          </div>
        );

      case 'progress':
        return (
          <div className="p-8 max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8"><h2 className="text-4xl font-semibold tracking-tight">Progress Analytics</h2><button onClick={logProgress} className="btn-primary px-7 py-2.5 rounded-2xl">Log Today</button></div>
            
            <div className="glass p-8 rounded-3xl mb-6">
              <div className="text-sm mb-6 opacity-70">WEIGHT PROGRESS (LAST 4 WEEKS)</div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#222" />
                  <XAxis dataKey="date" stroke="#555" />
                  <YAxis stroke="#555" />
                  <Tooltip />
                  <Line type="natural" dataKey="weight" stroke="#22d3ee" strokeWidth={3} dot={{ fill: '#22d3ee' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Hydration */}
            <div className="glass p-8 rounded-3xl">
              <div className="flex justify-between mb-6"><div><div className="font-medium text-xl">Daily Hydration</div><div className="text-sm text-white/60">Target: 8+ glasses</div></div><div className="text-4xl font-mono text-cyan-400 tracking-tighter">{hydration}<span className="text-base align-super">/12</span></div></div>
              <div className="flex gap-2">
                <button onClick={() => updateHydration(-1)} className="px-6 py-3 bg-white/5 rounded-2xl text-xl hover:bg-white/10 active:bg-white/20">−</button>
                <button onClick={() => updateHydration(1)} className="flex-1 btn-primary py-3 rounded-2xl">+ 1 GLASS</button>
              </div>
            </div>
          </div>
        );

      case 'chat':
        return (
          <div className="max-w-3xl mx-auto h-[calc(100vh-4rem)] flex flex-col p-8">
            <div className="glass flex-1 rounded-3xl flex flex-col overflow-hidden">
              {/* Chat Header */}
              <div className="flex items-center justify-between px-7 py-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-400 flex items-center justify-center"><MessageCircle className="h-5 w-5 text-white" /></div>
                  <div>
                    <div className="font-semibold text-lg tracking-tight">AI Fitness Coach</div>
                    <div className="text-xs text-green-400 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green-400"></span> Online</div>
                  </div>
                </div>
                <button onClick={() => { setChatMessages([{ id: 1, text: "Hello! I'm your AI Coach. How can I help you reach your physique goals today?", isAI: true }]); localStorage.setItem('physiqueai_chat', JSON.stringify([{ id: 1, text: "Hello! I'm your AI Coach. How can I help you reach your physique goals today?", isAI: true }])); }} className="text-xs text-white/50 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/10 transition">Clear Chat</button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-auto p-7">
                <div className="flex flex-col space-y-5">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.isAI ? 'justify-start' : 'justify-end'}`}>
                      <div className={`flex items-end gap-2.5 max-w-[80%] ${msg.isAI ? 'flex-row' : 'flex-row-reverse'}`}>
                        {msg.isAI && <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-400 flex-shrink-0 flex items-center justify-center"><MessageCircle size={14} className="text-white" /></div>}
                        <div className={`px-5 py-3.5 text-sm leading-relaxed ${msg.isAI ? 'bg-white/5 rounded-2xl rounded-bl-md' : 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-2xl rounded-br-md'}`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-end gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-400 flex-shrink-0 flex items-center justify-center"><MessageCircle size={14} className="text-white" /></div>
                        <div className="bg-white/5 rounded-2xl rounded-bl-md px-5 py-4 flex gap-1.5 items-center">
                          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="h-2 w-2 rounded-full bg-white/40" />
                          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} className="h-2 w-2 rounded-full bg-white/40" />
                          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} className="h-2 w-2 rounded-full bg-white/40" />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              </div>

              {/* Quick Suggestions */}
              {chatMessages.length <= 2 && (
                <div className="px-7 py-3 border-t border-white/5">
                  <div className="text-[11px] text-white/40 mb-2.5 uppercase tracking-widest">Quick Questions</div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {quickSuggestions.map((s, i) => (
                      <button key={i} onClick={(e) => { e.preventDefault(); sendChatMessage(s.query); }} className="flex-shrink-0 px-4 py-2 rounded-full text-xs bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-400/30 transition whitespace-nowrap">{s.label}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-5 border-t border-white/10">
                <div className="flex gap-3">
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChatMessage()} placeholder="Ask your AI coach..." className="input flex-1 px-6 py-3.5 rounded-2xl text-sm" />
                  <button onClick={(e) => { e.preventDefault(); sendChatMessage(); }} disabled={!chatInput.trim()} className="btn-primary px-8 rounded-2xl text-sm font-medium disabled:opacity-40 disabled:transform-none disabled:shadow-none transition">Send</button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <Toaster position="top-center" />
      
      {/* Top Nav */}
      {isLoggedIn && currentPage !== 'landing' && (
        <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0f]/90 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-8 h-20 flex items-center justify-between">
            <div onClick={() => setCurrentPage('dashboard')} className="flex items-center gap-3 cursor-pointer">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center"><Dumbbell className="h-5 w-5 text-black" /></div>
              <div className="font-semibold tracking-tighter text-2xl">PhysiqueAI</div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              {navItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id as any)} className={`flex items-center gap-2 px-5 py-2 rounded-full transition ${currentPage === item.id ? 'bg-white text-black font-medium' : 'hover:bg-white/10'}`}>
                  <item.icon size={16} /> {item.label}
                </button>
              ))}
              <button onClick={logout} className="ml-4 p-2 hover:bg-white/10 rounded-full"><LogOut size={17} /></button>
            </div>
          </div>
        </nav>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={currentPage} initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}} transition={{duration: 0.2}}>
          {renderPage()}
        </motion.div>
      </AnimatePresence>

      {/* Auth Modal for landing */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setShowAuthModal(false)}>
            <motion.div initial={{scale: 0.95, opacity: 0}} animate={{scale:1, opacity:1}} onClick={e => e.stopPropagation()} className="glass max-w-md w-full p-9 rounded-3xl">
              <div className="text-center mb-8"><h3 className="text-3xl font-semibold tracking-tight">Create your account</h3></div>
              <form onSubmit={handleAuth} className="space-y-4">
                <input type="text" placeholder="Full Name" value={userData.name} onChange={e=>setUserData({...userData,name:e.target.value})} className="input w-full px-6 py-4 rounded-2xl" required />
                <input type="email" placeholder="Email" className="input w-full px-6 py-4 rounded-2xl" required />
                <input type="password" placeholder="Password" className="input w-full px-6 py-4 rounded-2xl" required />
                <button className="btn-primary py-4 w-full rounded-2xl text-lg font-semibold mt-2">Get Started Free</button>
              </form>
              <button onClick={() => setShowAuthModal(false)} className="mt-5 text-sm text-center w-full text-white/50">Cancel</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PhysiqueAI;