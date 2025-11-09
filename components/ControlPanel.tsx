
import React from 'react';
import { ContentType } from '../types';
import { PromoIcon, CatalogIcon, ResponseIcon } from './icons';

interface ControlPanelProps {
  activeType: ContentType;
  onTypeChange: (type: ContentType) => void;
}

const controlOptions = [
  { type: ContentType.Promotional, label: 'Mensagem Promocional', icon: <PromoIcon /> },
  { type: ContentType.Catalog, label: 'Descrição de Catálogo', icon: <CatalogIcon /> },
  { type: ContentType.Response, label: 'Resposta Automática', icon: <ResponseIcon /> },
];

export const ControlPanel: React.FC<ControlPanelProps> = ({ activeType, onTypeChange }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold text-slate-700 mb-4">Tipo de Conteúdo</h2>
      <div className="space-y-3">
        {controlOptions.map(({ type, label, icon }) => (
          <button
            key={type}
            onClick={() => onTypeChange(type)}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all duration-200 ${
              activeType === type
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <div className="flex-shrink-0 w-5 h-5">{icon}</div>
            <span className="font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
