import React, { useState, useCallback, useEffect } from 'react';
import { ContentType, FormInputs, CatalogGenerationResult } from './types';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { InputForm } from './components/InputForm';
import { OutputDisplay } from './components/OutputDisplay';
import { Footer } from './components/Footer';
import { generateWhatsAppMessage } from './services/geminiService';
import { LoadingIcon } from './components/icons';

const App: React.FC = () => {
  const [contentType, setContentType] = useState<ContentType>(ContentType.Promotional);
  const [generatedMessage, setGeneratedMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formInputs, setFormInputs] = useState<FormInputs>({});

  useEffect(() => {
    // Reset state when content type changes
    setFormInputs({});
    setGeneratedMessage('');
    setError(null);
  }, [contentType]);

  const handleGenerate = useCallback(async (inputs: FormInputs, imageBase64?: string | null) => {
    setIsLoading(true);
    setError(null);
    setGeneratedMessage('');
    try {
      const result = await generateWhatsAppMessage(contentType, inputs, imageBase64);
      
      if (typeof result === 'object' && 'whatsappMessage' in result) {
        const structuredResult = result as CatalogGenerationResult;
        setGeneratedMessage(structuredResult.whatsappMessage);

        const updatedInputs: FormInputs = {
          productName: structuredResult.productName,
          features: Array.isArray(structuredResult.features) ? structuredResult.features.join(', ') : structuredResult.features,
          price: structuredResult.price,
          audience: structuredResult.audience,
          productUrl: inputs.productUrl || '',
        };
        setFormInputs(updatedInputs);
      } else if (typeof result === 'string') {
        setGeneratedMessage(result);
      }

    } catch (err) {
      setError('Falha ao gerar conteúdo. Verifique sua chave de API e tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [contentType]);

  return (
    <div className="min-h-screen bg-gray-50 text-slate-800 flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3">
          <ControlPanel activeType={contentType} onTypeChange={setContentType} />
        </div>
        
        <div className="lg:col-span-5">
          <InputForm
            contentType={contentType}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            inputs={formInputs}
            onInputsChange={setFormInputs}
          />
        </div>

        <div className="lg:col-span-4 sticky top-8">
            <h2 className="text-xl font-bold text-slate-700 mb-4">Conteúdo Gerado</h2>
            {isLoading ? (
                <div className="flex justify-center items-center bg-white p-6 rounded-lg shadow-md h-64">
                    <LoadingIcon />
                </div>
            ) : (
                <OutputDisplay message={generatedMessage} error={error} />
            )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;