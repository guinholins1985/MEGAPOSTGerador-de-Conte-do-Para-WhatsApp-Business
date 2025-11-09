
import React, { useState, useEffect } from 'react';
import { CopyIcon, SendIcon } from './icons';

interface OutputDisplayProps {
  message: string;
  error: string | null;
}

export const OutputDisplay: React.FC<OutputDisplayProps> = ({ message, error }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = () => {
    if (message) {
      navigator.clipboard.writeText(message);
      setCopied(true);
    }
  };

  const handleSend = () => {
    if (message) {
      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
    }
  };

  const hasContent = message && !error;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md min-h-[16rem] flex flex-col justify-between">
      {error && <div className="text-red-600 bg-red-100 p-3 rounded-md">{error}</div>}
      
      {!error && !message && (
          <div className="text-slate-400 text-center self-center">
              Seu conteúdo gerado aparecerá aqui...
          </div>
      )}
      
      {hasContent && (
        <pre className="whitespace-pre-wrap font-sans text-slate-700 text-base leading-relaxed break-words">
          {message}
        </pre>
      )}

      {hasContent && (
        <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-slate-200">
          <button
            onClick={handleCopy}
            className={`w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${
              copied
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <CopyIcon className="w-4 h-4" />
            <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
          </button>
          <button
            onClick={handleSend}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-500 rounded-md hover:bg-emerald-600 transition-colors duration-200"
          >
            <SendIcon className="w-4 h-4" />
            <span>Enviar</span>
          </button>
        </div>
      )}
    </div>
  );
};
