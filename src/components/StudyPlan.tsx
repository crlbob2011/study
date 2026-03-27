import React, { useState, useEffect } from "react";
import { Sparkles, Calendar as CalendarIcon, Clock, Loader2, Save } from "lucide-react";
import { CourseWork, CalendarEvent } from "../types";
import ReactMarkdown from "react-markdown";
import { motion } from "motion/react";

interface StudyPlanProps {
  coursework: CourseWork[];
  events: CalendarEvent[];
}

import { collection, addDoc, query, where, getDocs, orderBy, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import { toast } from "sonner";

export default function StudyPlan({ coursework, events }: StudyPlanProps) {
  const [plan, setPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedPlans, setSavedPlans] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchSavedPlans();
  }, []);

  const fetchSavedPlans = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(
        collection(db, "studyPlans"), 
        where("userId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const fetched: any[] = [];
      querySnapshot.forEach((doc) => fetched.push({ id: doc.id, ...doc.data() }));
      setSavedPlans(fetched);
    } catch (err) {
      console.error(err);
    }
  };

  const savePlan = async () => {
    if (!plan || !auth.currentUser) return;
    try {
      await addDoc(collection(db, "studyPlans"), {
        userId: auth.currentUser.uid,
        plan,
        createdAt: serverTimestamp(),
        title: `Plan for ${new Date().toLocaleDateString()}`
      });
      toast.success("Plan saved! You're organized. 📅");
      fetchSavedPlans();
    } catch (err) {
      toast.error("Failed to save plan.");
    }
  };
  const generatePlan = async () => {
    setLoading(true);
    try {
      const context = {
        assignments: coursework.slice(0, 10).map(cw => ({
          title: cw.title,
          dueDate: cw.dueDate ? `${cw.dueDate.year}-${cw.dueDate.month}-${cw.dueDate.day}` : "Unknown"
        })),
        events: events.slice(0, 10).map(e => ({
          summary: e.summary,
          start: e.start.dateTime || e.start.date
        }))
      };

      const response = await fetch("/api/ai/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context })
      });

      const data = await response.json();
      setPlan(data.plan);
    } catch (err) {
      toast.error("Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="brutalist-card bg-[#FFFF00] text-black">
        <div className="flex items-center gap-4 mb-4">
          <Sparkles size={32} />
          <h3 className="text-3xl font-black italic uppercase">AI Study Plan Generator</h3>
        </div>
        <p className="font-bold mb-6">
          We'll analyze your {coursework.length} assignments and {events.length} events to create a personalized schedule.
        </p>
        <div className="flex gap-4">
          <button 
            onClick={generatePlan}
            disabled={loading}
            className="brutalist-button bg-black text-white hover:bg-zinc-800 disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
            {loading ? "GENERATING..." : "GENERATE MY PLAN"}
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="brutalist-button bg-white text-black flex items-center gap-2"
          >
            <Clock size={20} /> {showHistory ? "HIDE HISTORY" : "VIEW SAVED PLANS"}
          </button>
        </div>
      </div>

      {showHistory && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedPlans.map(p => (
            <div key={p.id} className="brutalist-card bg-zinc-900 cursor-pointer hover:border-[#00FF00]" onClick={() => setPlan(p.plan)}>
              <h5 className="font-bold uppercase">{p.title}</h5>
              <p className="text-[10px] font-mono text-zinc-500">{new Date(p.createdAt?.seconds * 1000).toLocaleString()}</p>
            </div>
          ))}
          {savedPlans.length === 0 && <p className="col-span-full text-center text-zinc-500 font-mono italic">No saved plans yet.</p>}
        </div>
      )}

      {plan && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="brutalist-card bg-zinc-950"
        >
          <div className="flex justify-between items-center mb-6 border-b-2 border-white pb-4">
            <h4 className="text-xl font-black italic uppercase flex items-center gap-2">
              <CalendarIcon size={20} className="text-[#00FF00]" /> YOUR WEEKLY FLOW
            </h4>
            <button onClick={savePlan} className="brutalist-button text-xs flex items-center gap-2">
              <Save size={14} /> SAVE PLAN
            </button>
          </div>
          <div className="prose prose-invert prose-green max-w-none font-mono text-sm leading-relaxed">
            <ReactMarkdown>{plan}</ReactMarkdown>
          </div>
        </motion.div>
      )}

      {!plan && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="brutalist-card border-dashed border-zinc-700">
            <h5 className="font-bold mb-2 flex items-center gap-2">
              <Clock size={16} className="text-[#FF00FF]" /> WHY USE THIS?
            </h5>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Stop stressing about what to study first. Our AI prioritizes your hardest assignments and upcoming exams so you can stay ahead of the game.
            </p>
          </div>
          <div className="brutalist-card border-dashed border-zinc-700">
            <h5 className="font-bold mb-2 flex items-center gap-2">
              <Sparkles size={16} className="text-[#00FF00]" /> HOW IT WORKS
            </h5>
            <p className="text-xs text-zinc-400 leading-relaxed">
              We look at your Google Classroom deadlines and Calendar events to find gaps in your schedule for focused study blocks.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
