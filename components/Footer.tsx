
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white mt-8 py-4 border-t">
      <div className="container mx-auto px-4 md:px-8 text-center text-sm text-slate-500">
        <p>
          Potencializado por Gemini API. Este aplicativo é uma ferramenta de auxílio e não possui vínculo direto com o WhatsApp.
        </p>
        <p className="mt-1">
          A integração total com a API do WhatsApp Business requer uma configuração de backend.
        </p>
      </div>
    </footer>
  );
};
