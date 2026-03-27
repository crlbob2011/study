import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  BookOpen, 
  BrainCircuit, 
  Layers, 
  LogOut, 
  Menu, 
  X,
  User,
  Sparkles,
  RefreshCw,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Course, CourseWork, CalendarEvent } from "./types";
import Dashboard from "./components/Dashboard";
import Calendar from "./components/Calendar";
import Classroom from "./components/Classroom";
import AIHelper from "./components/AIHelper";
import StudySets from "./components/StudySets";
import StudyPlan from "./components/StudyPlan";
import { auth } from "./firebase";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";
import { Toaster, toast } from "sonner";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursework, setCoursework] = useState<CourseWork[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setAuthChecking(false);
      if (user) {
        const savedToken = localStorage.getItem("google_access_token");
        if (savedToken) {
          setGoogleToken(savedToken);
          fetchData(savedToken);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    // Add necessary scopes for Classroom and Calendar
    provider.addScope("https://www.googleapis.com/auth/classroom.courses.readonly");
    provider.addScope("https://www.googleapis.com/auth/classroom.coursework.me.readonly");
    provider.addScope("https://www.googleapis.com/auth/calendar.readonly");
    
    // Force prompt to ensure we get a fresh token and consent if needed
    provider.setCustomParameters({
      prompt: 'consent',
      access_type: 'offline'
    });
    
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      
      if (token) {
        setGoogleToken(token);
        localStorage.setItem("google_access_token", token);
        toast.success("Logged in successfully! 🚀");
        fetchData(token);
      } else {
        toast.error("Failed to get Google access token. Please try again.");
      }
    } catch (error: any) {
      console.error("Login failed", error);
      if (error.code === 'auth/popup-blocked') {
        toast.error("Popup blocked! Please allow popups for this site.");
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error("This domain is not authorized in Firebase Console. Add it to 'Authorized domains'.");
      } else {
        toast.error(`Login failed: ${error.message}`);
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setGoogleToken(null);
    localStorage.removeItem("google_access_token");
    setCourses([]);
    setCoursework([]);
    setEvents([]);
    toast.info("Logged out. See ya! 👋");
  };

  const fetchData = async (token: string) => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [coursesRes, courseworkRes, eventsRes] = await Promise.all([
        fetch("/api/classroom/courses", { headers }),
        fetch("/api/classroom/coursework", { headers }),
        fetch("/api/calendar/events", { headers })
      ]);
      
      if (coursesRes.status === 401) {
        toast.error("Session expired. Please log in again.");
        handleLogout();
        return;
      }

      const coursesData = await coursesRes.json();
      const courseworkData = await courseworkRes.json();
      const eventsData = await eventsRes.json();

      setCourses(coursesData);
      setCoursework(courseworkData);
      setEvents(eventsData);
    } catch (err) {
      toast.error("Failed to sync with Google. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (authChecking) {
    return <div className="h-screen flex items-center justify-center bg-black text-white font-mono">LOADING STUDIFLOW...</div>;
  }

  if (!user || !googleToken) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-black p-4 text-center overflow-hidden relative">
        <Toaster position="top-center" theme="dark" />
        
        {/* Background Marquee */}
        <div className="absolute top-10 left-0 w-full overflow-hidden opacity-10 pointer-events-none">
          <div className="flex whitespace-nowrap animate-marquee text-[10rem] font-black italic">
            STUDIFLOW STUDIFLOW STUDIFLOW STUDIFLOW STUDIFLOW
          </div>
        </div>

        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="z-10"
        >
          <h1 className="text-9xl font-black mb-4 tracking-tighter uppercase italic leading-none">
            Studi<span className="text-[#00FF00]">Flow</span>
          </h1>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto text-lg font-mono">
            The ultimate Gen Z study companion. Connect Classroom, Calendar, and AI to level up your grades.
          </p>
          
          {user && !googleToken ? (
            <div className="space-y-4">
              <p className="text-[#FFFF00] font-bold animate-pulse">Logged in but Google Sync is missing!</p>
              <button 
                onClick={handleLogin}
                className="brutalist-button text-2xl px-12 py-6 bg-[#FFFF00] text-black hover:bg-[#EEEE00] flex items-center gap-3 mx-auto"
              >
                <RefreshCw size={32} /> SYNC GOOGLE DATA
              </button>
              <button onClick={handleLogout} className="text-zinc-500 underline text-sm">Sign out</button>
            </div>
          ) : (
            <button 
              onClick={handleLogin}
              className="brutalist-button text-2xl px-12 py-6 bg-[#00FF00] hover:bg-[#00DD00] flex items-center gap-3 mx-auto"
            >
              <Zap size={32} fill="black" /> LOCK IN NOW
            </button>
          )}
        </motion.div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl z-10">
          <div className="brutalist-card bg-zinc-900/50 backdrop-blur-sm">
            <h3 className="font-bold mb-2 uppercase text-[#00FF00]">Classroom Sync</h3>
            <p className="text-sm text-zinc-400">All your assignments in one place. No cap.</p>
          </div>
          <div className="brutalist-card bg-zinc-900/50 backdrop-blur-sm">
            <h3 className="font-bold mb-2 uppercase text-[#FF00FF]">AI Study Plans</h3>
            <p className="text-sm text-zinc-400">Personalized schedules based on your real deadlines.</p>
          </div>
          <div className="brutalist-card bg-zinc-900/50 backdrop-blur-sm">
            <h3 className="font-bold mb-2 uppercase text-[#FFFF00]">Interactive Quizzes</h3>
            <p className="text-sm text-zinc-400">Test yourself and share sets with your classmates.</p>
          </div>
        </div>

        {/* Setup Instructions for the user */}
        <div className="mt-12 p-4 border-2 border-dashed border-zinc-800 rounded-lg max-w-2xl z-10 bg-zinc-950/80">
          <h4 className="text-xs font-black uppercase text-zinc-500 mb-2">⚠️ Setup Instructions</h4>
          <ul className="text-[10px] text-zinc-600 text-left list-disc pl-4 space-y-1 font-mono">
            <li>Ensure <strong>Google</strong> is enabled in Firebase Console Auth providers.</li>
            <li>Add <code>{window.location.origin}</code> to <strong>Authorized domains</strong> in Firebase Console.</li>
            <li>In Google Cloud Console, add the app origin to <strong>Authorized JavaScript origins</strong> for your Client ID.</li>
            <li>Make sure <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> are set in AI Studio Secrets.</li>
          </ul>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "DASHBOARD", icon: LayoutDashboard },
    { id: "classroom", label: "CLASSROOM", icon: BookOpen },
    { id: "calendar", label: "CALENDAR", icon: CalendarIcon },
    { id: "studyplan", label: "STUDY PLAN", icon: Sparkles },
    { id: "studysets", label: "STUDY SETS", icon: Layers },
    { id: "aihelper", label: "AI HELPER", icon: BrainCircuit },
  ];

  return (
    <div className="h-screen flex bg-black overflow-hidden">
      <Toaster position="top-right" theme="dark" />
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="border-r-2 border-white flex flex-col bg-zinc-950 z-20"
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && <h1 className="text-2xl font-black italic">STUDI<span className="text-[#00FF00]">FLOW</span></h1>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-zinc-800 rounded">
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center p-3 font-bold transition-all ${
                activeTab === item.id 
                  ? "bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,255,0,1)]" 
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <item.icon size={24} />
              {isSidebarOpen && <span className="ml-4">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t-2 border-white">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center p-3 text-red-500 font-bold hover:bg-red-500/10 transition-all"
          >
            <LogOut size={24} />
            {isSidebarOpen && <span className="ml-4">LOGOUT</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-black uppercase tracking-tighter">
              {navItems.find(i => i.id === activeTab)?.label}
            </h2>
            <p className="text-zinc-500 font-mono text-sm mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => fetchData(googleToken)} className="brutalist-button text-xs py-1 flex items-center gap-2">
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              REFRESH
            </button>
            <div className="flex items-center gap-3 bg-zinc-900 border-2 border-white px-3 py-1">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black uppercase leading-none">{user?.displayName || "STUDENT"}</p>
                <p className="text-[8px] font-mono text-zinc-500 uppercase leading-none mt-1">LVL 1 SCHOLAR</p>
              </div>
              <div className="w-8 h-8 bg-zinc-800 border-2 border-white flex items-center justify-center overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <User size={16} />
                )}
              </div>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "dashboard" && (
              <Dashboard 
                courses={courses} 
                coursework={coursework} 
                events={events} 
                loading={loading}
              />
            )}
            {activeTab === "classroom" && (
              <Classroom 
                courses={courses} 
                coursework={coursework} 
                loading={loading}
              />
            )}
            {activeTab === "calendar" && (
              <Calendar 
                events={events} 
                loading={loading}
              />
            )}
            {activeTab === "studyplan" && (
              <StudyPlan 
                coursework={coursework} 
                events={events} 
              />
            )}
            {activeTab === "studysets" && <StudySets />}
            {activeTab === "aihelper" && <AIHelper coursework={coursework} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
