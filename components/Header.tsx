
import React from 'react';
import { WhatsAppIcon } from './icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <WhatsAppIcon className="h-10 w-10 text-emerald-500" />
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Gerador de Conteúdo</h1>
            <p className="text-sm text-slate-500">Para WhatsApp Business</p>
          </div>
        </div>
      </div>
    </header>
  );
};
