import React, { useState, useEffect } from "react";
import { Plus, Trash2, BookOpen, Brain, ChevronLeft, ChevronRight, Share2, Trophy, RefreshCw, Trash } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { StudySet, Flashcard } from "../types";
import { db, auth } from "../firebase";
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc, serverTimestamp, orderBy, limit } from "firebase/firestore";
import { toast } from "sonner";

export default function StudySets() {
  const [sets, setSets] = useState<StudySet[]>([]);
  const [publicSets, setPublicSets] = useState<StudySet[]>([]);
  const [activeTab, setActiveTab] = useState<"my" | "discover">("my");
  const [activeSet, setActiveSet] = useState<StudySet | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newSetTitle, setNewSetTitle] = useState("");
  const [newCards, setNewCards] = useState<Partial<Flashcard>[]>([{ question: "", answer: "" }]);
  const [isPublic, setIsPublic] = useState(false);
  
  const [studyMode, setStudyMode] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Quiz states
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    fetchMySets();
    fetchPublicSets();
  }, []);

  const fetchMySets = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(
        collection(db, "studySets"), 
        where("authorId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const fetchedSets: StudySet[] = [];
      querySnapshot.forEach((doc) => {
        fetchedSets.push({ id: doc.id, ...doc.data() } as StudySet);
      });
      setSets(fetchedSets);
    } catch (err) {
      console.error("Error fetching sets:", err);
    }
  };

  const fetchPublicSets = async () => {
    try {
      const q = query(
        collection(db, "studySets"), 
        where("isPublic", "==", true),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      const querySnapshot = await getDocs(q);
      const fetchedSets: StudySet[] = [];
      querySnapshot.forEach((doc) => {
        fetchedSets.push({ id: doc.id, ...doc.data() } as StudySet);
      });
      setPublicSets(fetchedSets);
    } catch (err) {
      console.error("Error fetching public sets:", err);
    }
  };

  const handleCreateSet = async () => {
    if (!newSetTitle.trim() || !auth.currentUser) return;
    const cards = newCards
      .filter(c => c.question && c.answer)
      .map(c => ({ ...c, id: Math.random().toString() } as Flashcard));

    try {
      await addDoc(collection(db, "studySets"), {
        title: newSetTitle,
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || "Anonymous",
        isPublic,
        cards,
        createdAt: serverTimestamp()
      });
      setIsCreating(false);
      setNewSetTitle("");
      setNewCards([{ question: "", answer: "" }]);
      toast.success("Set created! Go off. ✨");
      fetchMySets();
      if (isPublic) fetchPublicSets();
    } catch (err) {
      toast.error("Failed to save set.");
    }
  };

  const copyShareLink = (id: string) => {
    const url = `${window.location.origin}/share/set/${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied! Send it to the group chat. 📱");
  };

  const deleteSet = async (id: string) => {
    try {
      await deleteDoc(doc(db, "studySets", id));
      fetchMySets();
      fetchPublicSets();
    } catch (err) {
      toast.error("Failed to delete set.");
    }
  };

  const startStudy = (set: StudySet) => {
    setActiveSet(set);
    setStudyMode(true);
    setQuizMode(false);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const startQuiz = (set: StudySet) => {
    setActiveSet(set);
    setQuizMode(true);
    setStudyMode(false);
    setCurrentCardIndex(0);
    setQuizScore(0);
    setQuizFinished(false);
    setUserAnswer("");
    setShowResult(false);
  };

  const handleQuizSubmit = () => {
    if (!activeSet) return;
    const currentCard = activeSet.cards[currentCardIndex];
    const isCorrect = userAnswer.toLowerCase().trim() === currentCard.answer.toLowerCase().trim();
    
    if (isCorrect) setQuizScore(prev => prev + 1);
    setShowResult(true);
  };

  const nextQuizCard = () => {
    if (!activeSet) return;
    if (currentCardIndex === activeSet.cards.length - 1) {
      setQuizFinished(true);
    } else {
      setCurrentCardIndex(prev => prev + 1);
      setUserAnswer("");
      setShowResult(false);
    }
  };

  if (studyMode && activeSet) {
    const currentCard = activeSet.cards[currentCardIndex];
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => setStudyMode(false)} className="brutalist-button text-xs">EXIT STUDY</button>
          <span className="font-mono font-bold">{currentCardIndex + 1} / {activeSet.cards.length}</span>
        </div>

        <div className="perspective-1000 h-96 w-full cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.4, type: "spring", stiffness: 260, damping: 20 }}
            className="w-full h-full relative preserve-3d"
          >
            <div className="absolute inset-0 backface-hidden brutalist-card bg-white text-black flex items-center justify-center p-12 text-center">
              <h3 className="text-3xl font-black">{currentCard.question}</h3>
              <p className="absolute bottom-4 text-xs font-mono text-zinc-400 uppercase">Click to flip</p>
            </div>
            <div className="absolute inset-0 backface-hidden brutalist-card bg-[#00FF00] text-black flex items-center justify-center p-12 text-center rotate-y-180">
              <h3 className="text-3xl font-black">{currentCard.answer}</h3>
              <p className="absolute bottom-4 text-xs font-mono text-zinc-800 uppercase">Click to flip back</p>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-between mt-12">
          <button 
            disabled={currentCardIndex === 0}
            onClick={() => { setCurrentCardIndex(prev => prev - 1); setIsFlipped(false); }}
            className="brutalist-button flex items-center gap-2 disabled:opacity-50"
          >
            <ChevronLeft size={20} /> PREV
          </button>
          <button 
            disabled={currentCardIndex === activeSet.cards.length - 1}
            onClick={() => { setCurrentCardIndex(prev => prev + 1); setIsFlipped(false); }}
            className="brutalist-button flex items-center gap-2 disabled:opacity-50"
          >
            NEXT <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (quizMode && activeSet) {
    if (quizFinished) {
      return (
        <div className="max-w-xl mx-auto text-center space-y-8">
          <div className="brutalist-card bg-[#00FF00] text-black p-12">
            <Trophy size={64} className="mx-auto mb-4" />
            <h3 className="text-4xl font-black italic uppercase">Quiz Complete!</h3>
            <p className="text-2xl font-bold mt-4">Score: {quizScore} / {activeSet.cards.length}</p>
          </div>
          <div className="flex gap-4 justify-center">
            <button onClick={() => startQuiz(activeSet)} className="brutalist-button flex items-center gap-2">
              <RefreshCw size={20} /> TRY AGAIN
            </button>
            <button onClick={() => setQuizMode(false)} className="brutalist-button bg-black text-white">BACK TO SETS</button>
          </div>
        </div>
      );
    }

    const currentCard = activeSet.cards[currentCardIndex];
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <button onClick={() => setQuizMode(false)} className="brutalist-button text-xs">EXIT QUIZ</button>
          <span className="font-mono font-bold">QUESTION {currentCardIndex + 1} / {activeSet.cards.length}</span>
        </div>

        <div className="brutalist-card bg-zinc-900 min-h-[200px] flex items-center justify-center p-12 text-center">
          <h3 className="text-3xl font-black">{currentCard.question}</h3>
        </div>

        <div className="space-y-4">
          <input 
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            disabled={showResult}
            placeholder="Type your answer here..."
            className="w-full bg-black border-2 border-white p-4 font-bold text-xl focus:border-[#00FF00] outline-none"
          />
          
          {!showResult ? (
            <button 
              onClick={handleQuizSubmit}
              className="w-full brutalist-button bg-[#00FF00] text-black text-xl"
            >
              SUBMIT ANSWER
            </button>
          ) : (
            <div className={`p-6 brutalist-border ${userAnswer.toLowerCase().trim() === currentCard.answer.toLowerCase().trim() ? 'bg-green-500/20 border-green-500' : 'bg-red-500/20 border-red-500'}`}>
              <p className="font-bold mb-2 uppercase">{userAnswer.toLowerCase().trim() === currentCard.answer.toLowerCase().trim() ? 'Correct! Nice one.' : 'Not quite!'}</p>
              <p className="text-sm">Correct answer: <span className="font-bold text-[#00FF00]">{currentCard.answer}</span></p>
              <button onClick={nextQuizCard} className="mt-4 brutalist-button bg-white text-black w-full">
                {currentCardIndex === activeSet.cards.length - 1 ? 'FINISH QUIZ' : 'NEXT QUESTION'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex border-2 border-white">
          <button 
            onClick={() => setActiveTab("my")}
            className={`px-6 py-2 font-black text-sm uppercase transition-all ${activeTab === "my" ? "bg-white text-black" : "text-white hover:bg-zinc-900"}`}
          >
            My Sets
          </button>
          <button 
            onClick={() => setActiveTab("discover")}
            className={`px-6 py-2 font-black text-sm uppercase transition-all ${activeTab === "discover" ? "bg-white text-black" : "text-white hover:bg-zinc-900"}`}
          >
            Discover
          </button>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="brutalist-button bg-[#00FF00] flex items-center gap-2"
        >
          <Plus size={20} /> CREATE NEW SET
        </button>
      </div>

      {isCreating ? (
        <div className="brutalist-card bg-zinc-900 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-zinc-400">Set Title</label>
              <input 
                type="text" 
                value={newSetTitle}
                onChange={(e) => setNewSetTitle(e.target.value)}
                placeholder="e.g. AP Bio Unit 4"
                className="w-full bg-black border-2 border-white p-3 font-bold focus:border-[#00FF00] outline-none"
              />
            </div>
            <div className="flex items-center gap-4 pt-6">
              <input 
                type="checkbox" 
                id="isPublic"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="w-6 h-6 accent-[#00FF00]"
              />
              <label htmlFor="isPublic" className="font-bold uppercase cursor-pointer">Make Public (Share with classmates)</label>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold uppercase text-zinc-400">Flashcards</label>
            {newCards.map((card, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border-2 border-zinc-800 bg-black">
                <input 
                  placeholder="Question" 
                  value={card.question || ""}
                  onChange={(e) => {
                    const updated = [...newCards];
                    updated[i].question = e.target.value;
                    setNewCards(updated);
                  }}
                  className="bg-transparent border-b-2 border-zinc-800 p-2 focus:border-[#00FF00] outline-none"
                />
                <input 
                  placeholder="Answer" 
                  value={card.answer || ""}
                  onChange={(e) => {
                    const updated = [...newCards];
                    updated[i].answer = e.target.value;
                    setNewCards(updated);
                  }}
                  className="bg-transparent border-b-2 border-zinc-800 p-2 focus:border-[#FF00FF] outline-none"
                />
              </div>
            ))}
            <button 
              onClick={() => setNewCards([...newCards, { question: "", answer: "" }])}
              className="text-xs font-bold text-[#00FF00] hover:underline"
            >
              + ADD ANOTHER CARD
            </button>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={handleCreateSet} className="brutalist-button bg-[#00FF00]">SAVE SET</button>
            <button onClick={() => setIsCreating(false)} className="brutalist-button bg-zinc-800 text-white border-white">CANCEL</button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(activeTab === "my" ? sets : publicSets).map(set => (
            <div key={set.id} className="brutalist-card flex flex-col h-full group">
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-[#FFFF00] text-black flex items-center justify-center brutalist-border">
                    <BookOpen size={20} />
                  </div>
                  <div className="flex gap-2">
                    {set.authorId === auth.currentUser?.uid && (
                      <button onClick={() => copyShareLink(set.id)} className="text-zinc-600 hover:text-[#00FF00]">
                        <Share2 size={18} />
                      </button>
                    )}
                    {set.authorId === auth.currentUser?.uid && (
                      <button onClick={() => deleteSet(set.id)} className="text-zinc-600 hover:text-red-500">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
                <h4 className="text-xl font-black mb-2">{set.title}</h4>
                <p className="text-[10px] font-mono text-zinc-500 uppercase">
                  {set.cards.length} CARDS • BY {set.authorName}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-8">
                <button 
                  onClick={() => startStudy(set)}
                  className="brutalist-button bg-white text-black text-xs flex items-center justify-center gap-2 hover:bg-[#00FF00]"
                >
                  <Brain size={14} /> STUDY
                </button>
                <button 
                  onClick={() => startQuiz(set)}
                  className="brutalist-button bg-black text-white text-xs flex items-center justify-center gap-2 hover:bg-[#FF00FF]"
                >
                  <Trophy size={14} /> QUIZ
                </button>
              </div>
            </div>
          ))}
          {(activeTab === "my" ? sets : publicSets).length === 0 && (
            <div className="col-span-full py-20 text-center brutalist-border border-dashed">
              <p className="text-zinc-500 font-mono italic">
                {activeTab === "my" ? "No study sets yet. Time to lock in." : "No public sets found. Be the first to share! 🚀"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
