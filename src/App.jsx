import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Zap, Terminal, Loader2, AlertCircle, Sparkles, Cpu, Binary, Layers } from 'lucide-react';

// Initialize with the key from your .env.local
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function App() {
  const [topic, setTopic] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Using the exact 2026 Preview IDs you specified
  const [selectedModel, setSelectedModel] = useState('gemini-3.1-flash-lite-preview');

  // Persistence: Load previous cards from local storage on boot
  useEffect(() => {
    const saved = localStorage.getItem('hizaki_cards');
    if (saved) setFlashcards(JSON.parse(saved));
  }, []);

  const generateDecks = async (e) => {
    e.preventDefault();
    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      setError("VITE_GEMINI_API_KEY is missing. Check your .env.local file.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Setup the model with 2026-specific "Thinking" parameters
      const model = genAI.getGenerativeModel({ 
        model: selectedModel,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 2048,
        }
      });
      
      const prompt = `System Role: Technical Flashcard Generator.
      Topic: ${topic}. 
      Task: Generate 6 high-density technical flashcards.
      Format: Return ONLY a raw JSON array of objects with "q" and "a" keys.
      Constraint: No markdown code blocks, no intro text, no backticks.`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      
      // Sanitization logic for "Preview" model outputs
      const cleanedText = text.replace(/```json|```/g, "").trim();
      const data = JSON.parse(cleanedText);
      
      setFlashcards(data);
      localStorage.setItem('hizaki_cards', JSON.stringify(data));
    } catch (err) {
      console.error("NEURAL_LINK_ERR:", err);
      setError(`Link Failed: ${err.message || "Model ID mismatch or API timeout."}`);
    } finally {
      setLoading(false);
    }
  };

  const clearStorage = () => {
    localStorage.removeItem('hizaki_cards');
    setFlashcards([]);
  };

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-300 font-sans selection:bg-indigo-500/30">
      {/* Top HUD */}
      <nav className="border-b border-slate-800/50 bg-[#060b14]/80 backdrop-blur-xl sticky top-0 z-50 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Binary size={18} className="text-white" />
          </div>
          <div className="text-xl font-bold text-white tracking-tighter">
            HIZAKI <span className="text-indigo-500 underline decoration-indigo-500/30 underline-offset-4">LABS</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 gap-2 group">
            <Cpu size={14} className="text-indigo-400 group-hover:rotate-90 transition-transform duration-500" />
            <select 
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-transparent text-[10px] font-mono text-indigo-400 outline-none cursor-pointer uppercase tracking-widest"
            >
              <option value="gemini-3.1-flash-lite-preview">3.1 Flash Lite (P)</option>
              <option value="gemini-3-flash-preview">3 Flash (P)</option>
              <option value="gemini-2.5-flash">2.5 Flash (S)</option>
            </select>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter italic">
            INFINITE
          </h1>
          <p className="text-indigo-500 font-mono text-xs tracking-[0.8em] uppercase flex items-center justify-center gap-3">
            <Layers size={12} /> Knowledge // Synthesis // Engine
          </p>
        </div>

        {/* Command Input */}
        <div className="max-w-2xl mx-auto mb-20">
          <form onSubmit={generateDecks} className="bg-slate-900/40 p-1.5 rounded-2xl border border-slate-800/60 backdrop-blur-sm shadow-2xl flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 bg-slate-950/60 rounded-xl border border-white/5 focus-within:border-indigo-500 transition-all duration-300">
              <Terminal size={16} className="text-indigo-500 mr-3" />
              <input 
                type="text" 
                placeholder="Enter technical topic..." 
                className="bg-transparent w-full py-4 outline-none text-white text-sm font-medium placeholder:text-slate-700"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 shadow-xl shadow-indigo-600/20"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
              {loading ? 'SYNCING...' : 'GENERATE'}
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 text-xs font-mono">
              <AlertCircle size={14} /> [CORE_ERR]: {error}
            </div>
          )}
        </div>

        {/* Output Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {flashcards.map((card, i) => (
            <div key={i} className="group relative bg-slate-900/30 border border-slate-800/50 p-8 rounded-[2rem] hover:bg-slate-900/50 hover:border-indigo-500/40 transition-all duration-500">
              <div className="absolute top-6 right-8 text-[10px] font-mono text-slate-700 group-hover:text-indigo-500 transition-colors">
                NODE_0{i + 1}
              </div>
              
              <div className="mb-8">
                <span className="text-[10px] font-black text-indigo-500/60 uppercase tracking-widest block mb-3">The Inquiry</span>
                <p className="text-white text-lg font-semibold leading-tight tracking-tight">{card.q}</p>
              </div>
              
              <div className="pt-6 border-t border-slate-800/40">
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-3">Synthesized Data</span>
                <p className="text-slate-400 text-sm leading-relaxed font-light">{card.a}</p>
              </div>
            </div>
          ))}
        </div>

        {flashcards.length > 0 && (
          <div className="mt-12 text-center">
            <button 
              onClick={clearStorage}
              className="text-[10px] font-mono text-slate-600 hover:text-red-400 transition-colors uppercase tracking-[0.3em]"
            >
              [ Wipe Memory Buffer ]
            </button>
          </div>
        )}
      </main>

      <footer className="py-20 text-center opacity-20 text-[9px] font-mono tracking-[0.4em] uppercase">
        Network Communications // Hizaki Labs // Terminal 0.3
      </footer>
    </div>
  );
}