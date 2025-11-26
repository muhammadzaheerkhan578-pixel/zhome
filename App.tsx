import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisView } from './components/AnalysisView';
import { ExchangeRateWidget } from './components/ExchangeRateWidget';
import { AdSenseBanner } from './components/AdSenseBanner';
import { analyzeCurrencyImage, getExchangeRates } from './services/geminiService';
import { ImageFile, AnalysisResult, ExchangeRate } from './types';
import { ScanLine, Banknote, Loader2, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Exchange Rates State
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loadingRates, setLoadingRates] = useState(false);

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoadingRates(true);
    try {
      const data = await getExchangeRates();
      setRates(data);
    } catch (e) {
      console.error("Failed to fetch rates", e);
    } finally {
      setLoadingRates(false);
    }
  };

  const handleImageSelect = (image: ImageFile) => {
    setSelectedImage(image);
    setError(null);
  };

  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await analyzeCurrencyImage(selectedImage.base64, selectedImage.mimeType);
      setResult(analysisResult);
    } catch (err: any) {
      setError(err.message || "Something went wrong during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <ScanLine className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">CurrencyVerifier<span className="text-blue-500">.ai</span></h1>
          </div>
          <div className="text-xs font-mono text-slate-500 border border-slate-800 px-2 py-1 rounded">
            v1.2 • Gemini Powered
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center">
        
        {!selectedImage && !result && (
          <div className="w-full flex flex-col items-center">
            <div className="text-center mb-10 max-w-2xl animate-fade-in-up">
              <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-6">
                Instant Currency Analysis
              </h2>
              <p className="text-lg text-slate-400 mb-8 leading-relaxed">
                Upload a clear photo of any banknote. Our AI analyzes security features like watermarks, 
                microprinting, and serial numbers to detect potential counterfeits.
              </p>
              
              <div className="flex justify-center w-full">
                <ImageUploader onImageSelected={handleImageSelect} />
              </div>
            </div>

            <AdSenseBanner />

            {/* Exchange Rate Widget displayed on home screen */}
            <ExchangeRateWidget 
              rates={rates} 
              isLoading={loadingRates} 
              onRefresh={fetchRates} 
            />
          </div>
        )}

        {selectedImage && !result && (
          <div className="w-full max-w-2xl animate-fade-in flex flex-col items-center mt-4">
            <div className="relative w-full aspect-video bg-slate-800 rounded-3xl overflow-hidden mb-8 border border-slate-700 shadow-2xl">
              <img 
                src={selectedImage.previewUrl} 
                alt="Preview" 
                className="w-full h-full object-contain"
              />
              <button 
                onClick={handleReset}
                className="absolute top-4 right-4 bg-slate-900/80 text-white p-2 rounded-full hover:bg-red-500/80 transition-colors"
                title="Remove image"
              >
                <AlertCircle className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="w-full bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6 flex items-center">
                <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className={`w-full py-4 text-lg font-bold rounded-xl shadow-xl flex items-center justify-center transition-all
                ${isAnalyzing 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white hover:scale-[1.02]'
                }`}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Analyzing Security Features...
                </>
              ) : (
                <>
                  <Banknote className="w-6 h-6 mr-3" />
                  Analyze Authenticity
                </>
              )}
            </button>
          </div>
        )}

        {result && (
          <div className="w-full flex flex-col items-center">
             <AnalysisView result={result} onReset={handleReset} />
             
             <AdSenseBanner />

             {/* Also show rates at the bottom of analysis for reference */}
             <div className="w-full max-w-3xl mt-12 border-t border-slate-800 pt-8">
               <ExchangeRateWidget 
                  rates={rates} 
                  isLoading={loadingRates} 
                  onRefresh={fetchRates} 
                />
             </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} CurrencyVerifier.ai. Use for educational purposes only.</p>
      </footer>
    </div>
  );
};

export default App;