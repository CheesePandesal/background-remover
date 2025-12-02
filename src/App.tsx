import { useState, useCallback } from 'react';
import { removeBackground } from "@imgly/background-removal";
import { useDropzone } from 'react-dropzone';
import { Download, Image as ImageIcon, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility for cleaner tailwind classes ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Neo-Brutalist Card Component ---
const NeoCard = ({ children, className, color = "bg-white" }: { children: React.ReactNode, className?: string, color?: string }) => {
  return (
    <div className={cn(
      "border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-xl overflow-hidden",
      color,
      className
    )}>
      {children}
    </div>
  );
};

// --- Neo-Brutalist Button Component ---
const NeoButton = ({ onClick, disabled, children, className, variant = "primary" }: any) => {
  const variants = {
    primary: "bg-[#B8FF9F] hover:bg-[#9bf07f]", // Lime Green
    secondary: "bg-[#A0C4FF] hover:bg-[#8bb0eb]", // Periwinkle
    danger: "bg-[#FF9F9F] hover:bg-[#eb8b8b]", // Soft Red
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full px-6 py-4 font-black text-lg uppercase tracking-wider border-4 border-black transition-all",
        "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none",
        variants[variant as keyof typeof variants],
        className
      )}
    >
      <div className="flex items-center justify-center gap-2">
        {children}
      </div>
    </button>
  );
};

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState("Initializing...");

  // Handle Image Drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setOriginalImage(url);
      setProcessedImage(null); // Reset previous result
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    multiple: false 
  });

  // Handle Background Removal
  const handleRemoveBackground = async () => {
    if (!originalImage) return;
    
    setIsProcessing(true);
    setLoadingText("Loading AI Model..."); // First time load is heavy
    
    try {
      // The library downloads assets on first run (~40MB), then caches them.
      const blob = await removeBackground(originalImage, {
        progress: (key, current, total) => {
          const percent = Math.round((current / total) * 100);
          setLoadingText(`Fetching ${key.split('/').pop()} (${percent}%)`);
        }
      });
      
      const url = URL.createObjectURL(blob);
      setProcessedImage(url);
    } catch (error) {
      console.error("Failed to remove background:", error);
      alert("Something went wrong! Check console.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setProcessedImage(null);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 font-sans selection:bg-black selection:text-white">
      
      {/* --- Header Section --- */}
      <header className="max-w-6xl mx-auto mb-12 text-center md:text-left">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] mb-4">
          GHOST<span className="text-[#FF6B6B]">POP</span>
        </h1>
        <p className="text-xl font-bold bg-black text-white inline-block px-4 py-2 rotate-1 border-2 border-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
          The Unapologetic Background Remover.
        </p>
      </header>

      {/* --- Main Bento Grid --- */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">

        {/* 1. UPLOAD / PREVIEW AREA (Spans 8 columns) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <NeoCard className="h-[500px] bg-white relative flex flex-col items-center justify-center p-4">
            
            {/* If Processing */}
            {isProcessing && (
              <div className="absolute inset-0 z-50 bg-white/90 flex flex-col items-center justify-center">
                <Loader2 className="w-16 h-16 animate-spin mb-4 text-black" />
                <h3 className="text-2xl font-black uppercase animate-pulse">{loadingText}</h3>
                <p className="font-mono text-sm mt-2 text-gray-500">Wait for it...</p>
              </div>
            )}

            {/* Display Logic */}
            {!originalImage ? (
              // Empty State (Dropzone)
              <div {...getRootProps()} className="w-full h-full border-4 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-black transition-colors">
                <input {...getInputProps()} />
                <div className="bg-[#FFD6FF] p-6 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-6">
                  <ImageIcon className="w-12 h-12" />
                </div>
                {isDragActive ? (
                  <p className="text-2xl font-black">DROP IT LIKE IT'S HOT!</p>
                ) : (
                  <div className="text-center">
                    <p className="text-2xl font-black">DRAG IMAGE HERE</p>
                    <p className="text-lg font-bold text-gray-400 mt-2">OR CLICK TO UPLOAD</p>
                  </div>
                )}
              </div>
            ) : (
              // Image Preview Area
              <div className="relative w-full h-full flex items-center justify-center bg-[url('https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fpng.pngtree.com%2Fpng-vector%2F20220623%2Fourmid%2Fpngtree-transparent-background-pattern-png-image_5326758.png&f=1&nofb=1')] bg-repeat">
                
                {/* Preview Image */}
                <img 
                  src={processedImage || originalImage} 
                  alt="Preview" 
                  className="max-h-full max-w-full object-contain drop-shadow-2xl" 
                />

                {/* Floating Badge */}
                <div className="absolute top-4 left-4 bg-yellow-300 border-4 border-black px-3 py-1 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  {processedImage ? "RESULT ✨" : "ORIGINAL"}
                </div>
              </div>
            )}
          </NeoCard>
        </div>

        {/* 2. CONTROL PANEL (Spans 4 columns) */}
        <div className="md:col-span-4 flex flex-col gap-6">
          
          {/* Status Card */}
          <NeoCard color="bg-[#CDB4DB]" className="p-6">
            <h2 className="text-2xl font-black mb-2 uppercase border-b-4 border-black pb-2">Status</h2>
            <div className="space-y-4 mt-4 font-mono font-bold">
              <div className="flex justify-between">
                <span>FILE LOADED:</span>
                <span>{originalImage ? "YES" : "NO"}</span>
              </div>
              <div className="flex justify-between">
                <span>AI READY:</span>
                <span>YES</span>
              </div>
              <div className="flex justify-between text-blue-600">
                <span>PRIVACY:</span>
                <span>LOCAL</span>
              </div>
            </div>
          </NeoCard>

          {/* Action Buttons */}
          <div className="flex flex-col gap-4">
            {!processedImage ? (
              <NeoButton 
                onClick={handleRemoveBackground} 
                disabled={!originalImage || isProcessing}
                variant="primary"
              >
                <Sparkles className="w-5 h-5" />
                REMOVE BACKGROUND
              </NeoButton>
            ) : (
              <a href={processedImage} download="ghostpop-result.png" className="w-full block">
                <NeoButton variant="primary">
                  <Download className="w-5 h-5" />
                  DOWNLOAD PNG
                </NeoButton>
              </a>
            )}

            <NeoButton 
              onClick={handleReset} 
              variant="danger"
              disabled={!originalImage}
            >
              <Trash2 className="w-5 h-5" />
              RESET
            </NeoButton>
          </div>

          {/* Decorative / Info Card */}
          

        </div>

      </main>
    </div>
  );
}

export default App;