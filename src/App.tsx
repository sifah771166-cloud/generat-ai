import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Video, 
  Image as ImageIcon, 
  Upload, 
  Download, 
  ArrowRight, 
  Loader2, 
  ChevronRight,
  Maximize2,
  Edit3,
  RefreshCw,
  Play
} from 'lucide-react';
import { editImage, generateVideo, ensureApiKeySelected } from './lib/gemini';

// Simple types
type Mode = 'idle' | 'editing' | 'video';

export default function App() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<Mode>('idle');
  const [activeTab, setActiveTab] = useState<'image' | 'video'>('image');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSourceImage(event.target?.result as string);
        setMode('editing');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (!sourceImage || !prompt) return;
    
    // Ensure API Key for paid models
    await ensureApiKeySelected();
    
    setLoading(true);
    setResultImage(null);
    setResultVideo(null);
    
    try {
      if (activeTab === 'image') {
        const result = await editImage(sourceImage, prompt);
        setResultImage(result);
      } else {
        const result = await generateVideo(sourceImage, prompt);
        setResultVideo(result);
      }
    } catch (error) {
      console.error(error);
      alert('Gagal memproses. Pastikan API Key sudah dikonfigurasi.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSourceImage(null);
    setResultImage(null);
    setResultVideo(null);
    setPrompt('');
    setMode('idle');
  };

  if (mode === 'idle') {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6 sm:p-24">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-[120px]" />
          <div className="noise absolute inset-0 pointer-events-none" />
        </div>

        <main className="relative z-10 max-w-4xl w-full text-center space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-center space-x-2 text-studio-muted mb-4 uppercase tracking-[0.3em] text-xs font-mono">
              <span className="w-8 h-[1px] bg-studio-border" />
              <span>Personal AI Studio</span>
              <span className="w-8 h-[1px] bg-studio-border" />
            </div>
            <h1 className="text-6xl sm:text-9xl font-display font-medium leading-[0.85] text-white">
              LUMINA <br /> <span className="text-studio-muted">STUDIO</span>
            </h1>
            <p className="text-studio-muted max-w-xl mx-auto text-lg leading-relaxed font-light">
              Transform your photographs into cinematic wonders. Edit with surgical precision or bring them to life with AI video generation.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="group relative w-full sm:w-auto px-12 py-6 glass rounded-full overflow-hidden hover:bg-white hover:text-black transition-all duration-500"
            >
              <div className="relative z-10 flex items-center justify-center space-x-3">
                <Upload className="w-5 h-5" />
                <span className="text-lg font-medium">Start Creation</span>
              </div>
              <div className="absolute inset-0 bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500 z-0" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </motion.div>

          {/* Featured Example Preview */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1, duration: 2 }}
            className="pt-12 grid grid-cols-3 gap-4"
          >
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-[3/4] rounded-2xl border border-white/5 overflow-hidden filter grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-700 cursor-pointer">
                <img 
                  src={`https://picsum.photos/seed/studio-${i}/600/800`} 
                  alt="Sample" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-studio-bg flex flex-col">
      {/* Header */}
      <nav className="h-20 border-bottom-1 border-studio-border flex items-center justify-between px-8 z-50 glass sticky top-0">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-display font-bold tracking-tight">LUMINA</h2>
          <div className="h-4 w-[1px] bg-studio-border" />
          <div className="text-xs font-mono text-studio-muted uppercase tracking-widest">Workspace v1.0</div>
        </div>
        <div className="flex items-center space-x-6">
          <button 
            onClick={reset}
            className="text-studio-muted hover:text-white transition-colors flex items-center space-x-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button className="bg-white text-black px-6 py-2 rounded-full text-sm font-medium hover:bg-white/90 transition-all flex items-center space-x-2 shadow-2xl shadow-white/10">
            <Sparkles className="w-4 h-4" />
            <span>Premium</span>
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Workspace Sidebar - Canvas View */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Source Panel */}
              <motion.div 
                layout
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-studio-muted uppercase tracking-widest">Source Image</span>
                  <button className="p-2 glass rounded-lg hover:bg-white/10 transition-colors">
                    <Maximize2 className="w-4 h-4 text-studio-muted" />
                  </button>
                </div>
                <div className="aspect-[3/4] rounded-3xl overflow-hidden border border-studio-border bg-studio-card relative group">
                  <img 
                    src={sourceImage!} 
                    alt="Source" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </motion.div>

              {/* Result Panel */}
              <motion.div 
                layout
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-studio-muted uppercase tracking-widest">AI Output</span>
                  <div className="flex space-x-2">
                    {resultImage && (
                      <button className="p-2 glass rounded-lg hover:bg-white/10 transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="aspect-[3/4] rounded-3xl overflow-hidden border border-studio-border bg-studio-card flex items-center justify-center relative shadow-2xl shadow-black/50 overflow-hidden">
                  <AnimatePresence mode="wait">
                    {loading ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center space-y-4"
                      >
                        <Loader2 className="w-12 h-12 text-white animate-spin opacity-50" />
                        <div className="text-sm font-mono text-studio-muted animate-pulse">Processing artistic vision...</div>
                      </motion.div>
                    ) : resultImage || resultVideo ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full h-full"
                      >
                        {resultImage && (
                          <img 
                            src={resultImage} 
                            alt="Result" 
                            className="w-full h-full object-cover" 
                            referrerPolicy="no-referrer"
                          />
                        )}
                        {resultVideo && (
                          <video 
                            src={resultVideo} 
                            controls 
                            autoPlay 
                            loop 
                            className="w-full h-full object-cover" 
                          />
                        )}
                      </motion.div>
                    ) : (
                      <div className="text-center p-12 space-y-4 opacity-20">
                        <Sparkles className="w-16 h-16 mx-auto mb-4" />
                        <p className="text-sm font-light uppercase tracking-[0.2em]">Awaiting Generation</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Control Interface */}
        <div className="w-full lg:w-[450px] border-l border-studio-border glass p-8 space-y-8 overflow-y-auto">
          <div className="space-y-6">
            <div className="flex p-1 bg-white/5 rounded-2xl">
              <button 
                onClick={() => setActiveTab('image')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl transition-all ${activeTab === 'image' ? 'bg-white text-black font-medium' : 'text-studio-muted hover:text-white'}`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>AI Edit</span>
              </button>
              <button 
                onClick={() => setActiveTab('video')}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl transition-all ${activeTab === 'video' ? 'bg-white text-black font-medium' : 'text-studio-muted hover:text-white'}`}
              >
                <Video className="w-4 h-4" />
                <span>Animate</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono text-studio-muted uppercase tracking-widest">Prompts & Vision</label>
                <div className="text-[10px] bg-white/10 px-2 py-1 rounded text-studio-muted italic">Creative Logic v4.2</div>
              </div>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={activeTab === 'image' ? "Contoh: Ubah bajunya jadi gaun merah mewah, tambahkan efek cahaya neon..." : "Contoh: Buat subjek ini tersenyum dan melambai ke arah kamera dengan latar belakang yang bergerak..."}
                className="w-full h-48 bg-studio-card border border-studio-border rounded-3xl p-6 text-white placeholder:text-studio-muted/50 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all resize-none shadow-inner leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 glass rounded-2xl space-y-2">
                <div className="text-[10px] text-studio-muted uppercase tracking-tighter">Resolution</div>
                <div className="text-sm font-medium">4K Ultra HD</div>
              </div>
              <div className="p-4 glass rounded-2xl space-y-2">
                <div className="text-[10px] text-studio-muted uppercase tracking-tighter">Style</div>
                <div className="text-sm font-medium">Cinematic</div>
              </div>
            </div>

            <button 
              onClick={handleProcess}
              disabled={loading || !prompt}
              className="w-full bg-white text-black p-6 rounded-3xl font-display font-medium text-lg flex items-center justify-center space-x-3 overflow-hidden relative group disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-white/5 active:scale-[0.98] transition-transform"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Edit3 className="w-6 h-6" />
                  <span>Execute {activeTab === 'image' ? 'Vision' : 'Animation'}</span>
                </>
              )}
              <div className="absolute inset-0 bg-black/5 scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom duration-300" />
            </button>

            <div className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-3">
              <div className="flex items-center space-x-2 text-xs text-studio-muted">
                <Play className="w-3 h-3 fill-current" />
                <span className="font-mono uppercase tracking-widest">Tutorial Quick Tip</span>
              </div>
              <p className="text-xs text-studio-muted leading-relaxed italic">
                Coba gunakan kata-kata deskriptif seperti "cinematic lighting", "high fashion", atau "bokeh background" untuk hasil yang lebih memukau.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
