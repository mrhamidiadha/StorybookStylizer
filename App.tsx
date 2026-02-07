
import React, { useState, useCallback } from 'react';
import Layout from './components/Layout';
import Uploader from './components/Uploader';
import { AspectRatio, StylizeResult } from './types';
import { transformImage } from './services/geminiService';

const App: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<{file: File, base64: string} | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<StylizeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTransform = async () => {
    if (!sourceImage) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const stylizeResult = await transformImage({
        image: sourceImage.base64,
        mimeType: sourceImage.file.type,
        ratio: aspectRatio
      });
      setResult(stylizeResult);
    } catch (err: any) {
      setError(err.message || 'Something went wrong during transformation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = useCallback(() => {
    if (!result?.imageUrl) return;
    const link = document.createElement('a');
    link.href = result.imageUrl;
    link.download = `storybook-illustration-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [result]);

  return (
    <Layout>
      <div className="space-y-12">
        {/* Step 1: Upload */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-stone-200 pb-4">
            <span className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold">1</span>
            <h2 className="text-2xl font-bold text-stone-800">Select Your Image</h2>
          </div>
          <Uploader 
            onImageSelect={(file, base64) => setSourceImage({file, base64})} 
            currentPreview={sourceImage?.base64 || null} 
          />
        </section>

        {/* Step 2: Configure & Generate */}
        <section className={`space-y-6 transition-opacity duration-500 ${sourceImage ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="flex items-center gap-4 border-b border-stone-200 pb-4">
            <span className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold">2</span>
            <h2 className="text-2xl font-bold text-stone-800">Customize Style</h2>
          </div>
          
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-100 space-y-8">
            <div>
              <label className="block text-stone-700 font-semibold mb-3">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-3">
                {(['1:1', '9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`
                      py-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                      ${aspectRatio === ratio 
                        ? 'border-amber-500 bg-amber-50 text-amber-700 font-bold' 
                        : 'border-stone-100 hover:border-amber-200 text-stone-500'}
                    `}
                  >
                    <div className={`
                      bg-stone-200 rounded-sm
                      ${ratio === '1:1' ? 'w-6 h-6' : ratio === '16:9' ? 'w-8 h-4.5' : 'w-4.5 h-8'}
                    `}></div>
                    <span className="text-sm">{ratio}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleTransform}
              disabled={isLoading || !sourceImage}
              className={`
                w-full py-4 rounded-2xl text-xl font-bold transition-all shadow-md flex items-center justify-center gap-3
                ${isLoading 
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
                  : 'bg-amber-500 hover:bg-amber-600 text-white active:scale-[0.98]'}
              `}
            >
              {isLoading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  Brewing Magic...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                  Illustrate Now
                </>
              )}
            </button>
          </div>
        </section>

        {/* Step 3: Result */}
        {(result || isLoading || error) && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center gap-4 border-b border-stone-200 pb-4">
              <span className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold">3</span>
              <h2 className="text-2xl font-bold text-stone-800">Your Storybook Piece</h2>
            </div>

            {error ? (
              <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-3xl flex items-center gap-4">
                <i className="fa-solid fa-circle-exclamation text-2xl"></i>
                <p>{error}</p>
              </div>
            ) : isLoading ? (
              <div className="bg-white rounded-3xl p-12 shadow-sm border border-stone-100 flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <i className="fa-solid fa-feather text-amber-500 text-2xl animate-bounce"></i>
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-stone-700">Our illustrators are at work</h3>
                  <p className="text-stone-500 mt-2">Transforming lines and shades into a story...</p>
                </div>
              </div>
            ) : result && (
              <div className="space-y-6">
                <div className="bg-white p-4 rounded-3xl shadow-xl border-8 border-stone-800 overflow-hidden">
                  <img
                    src={result.imageUrl}
                    alt="Storybook Result"
                    className="w-full h-auto rounded-xl"
                  />
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handleDownload}
                    className="flex-1 bg-stone-800 hover:bg-stone-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <i className="fa-solid fa-download"></i>
                    Save Illustration
                  </button>
                  <button
                    onClick={() => {
                      setResult(null);
                      setSourceImage(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex-1 bg-white border-2 border-stone-200 hover:border-amber-500 text-stone-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
                  >
                    <i className="fa-solid fa-rotate-left"></i>
                    Start Over
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Floating Action Hint for Desktop */}
      {!sourceImage && (
        <div className="hidden lg:flex fixed bottom-12 right-12 animate-bounce pointer-events-none">
          <div className="bg-amber-100 border border-amber-300 px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
            <span className="text-amber-800 font-bold">Start here!</span>
            <i className="fa-solid fa-arrow-up text-amber-600"></i>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
