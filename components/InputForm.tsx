import React, { useState } from 'react';
import { ContentType, FormInputs } from '../types';
import { GenerateIcon, UploadIcon, TrashIcon, SparklesIcon } from './icons';

interface InputFormProps {
  contentType: ContentType;
  onGenerate: (inputs: FormInputs, imageBase64?: string | null) => void;
  isLoading: boolean;
  inputs: FormInputs;
  onInputsChange: (inputs: FormInputs) => void;
}

const InputField: React.FC<{ id: string; label: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; type?: string; children?: React.ReactNode; }> = ({ id, label, placeholder, value, onChange, type = 'text', children }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="relative">
            {type === 'textarea' ? (
                <textarea id={id} name={id} value={value} onChange={onChange} placeholder={placeholder} rows={3} className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition" />
            ) : (
                <input type={type} id={id} name={id} value={value} onChange={onChange} placeholder={placeholder} className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition" />
            )}
            {children}
        </div>
    </div>
);


export const InputForm: React.FC<InputFormProps> = ({ contentType, onGenerate, isLoading, inputs, onInputsChange }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onInputsChange({ ...inputs, [name]: value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImagePreview(reader.result as string);
        setImageBase64(base64String);
        // Automatically trigger generation on image upload
        onGenerate({}, base64String);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleUrlAnalysis = () => {
      if (inputs.productUrl && !isLoading) {
          onGenerate({ productUrl: inputs.productUrl });
      }
  }

  const removeImage = () => {
      setImagePreview(null);
      setImageBase64(null);
      const fileInput = document.getElementById('imageUpload') as HTMLInputElement;
      if (fileInput) {
          fileInput.value = '';
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(inputs, imageBase64);
  };

  const renderFormFields = () => {
    switch (contentType) {
      case ContentType.Promotional:
        return (
          <>
            <InputField id="product" label="Produto/Serviço" placeholder="Ex: Pizza Grande" value={inputs.product || ''} onChange={handleChange} />
            <InputField id="offer" label="Desconto/Oferta" placeholder="Ex: 20% OFF, Leve 2 Pague 1" value={inputs.offer || ''} onChange={handleChange} />
            <InputField id="cta" label="Chamada para Ação (CTA)" placeholder="Ex: Peça agora!, Clique aqui" value={inputs.cta || ''} onChange={handleChange} />
            <InputField id="tone" label="Tom de Voz" placeholder="Ex: Divertido, Urgente, Profissional" value={inputs.tone || ''} onChange={handleChange} />
          </>
        );
      case ContentType.Catalog:
        return (
          <>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-600 mb-2">Geração Automática ✨</h3>
                <p className="text-sm text-slate-500 mb-4">Envie uma imagem ou cole um link para a IA gerar a descrição completa para você.</p>
                
                <label htmlFor="imageUpload" className="w-full flex items-center justify-center space-x-2 bg-white border border-slate-300 cursor-pointer p-3 rounded-lg text-slate-700 hover:bg-slate-100 transition mb-4">
                    <UploadIcon className="w-5 h-5 text-emerald-500" />
                    <span className="font-semibold">Importar Imagem do Produto</span>
                </label>
                <input id="imageUpload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                
                {imagePreview && (
                    <div className="mb-4 relative">
                        <img src={imagePreview} alt="Prévia do produto" className="w-full h-auto rounded-lg shadow-sm" />
                        <button 
                            type="button"
                            onClick={removeImage} 
                            className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition"
                            aria-label="Remover imagem"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
                
                <div className="relative flex items-center my-4">
                    <div className="flex-grow border-t border-slate-200"></div>
                    <span className="flex-shrink mx-4 text-slate-400 text-sm">OU</span>
                    <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <InputField id="productUrl" label="Link do Marketplace" placeholder="Cole o link do produto aqui" value={inputs.productUrl || ''} onChange={handleChange}>
                    <button 
                        type="button"
                        onClick={handleUrlAnalysis}
                        disabled={!inputs.productUrl || isLoading}
                        className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center space-x-1.5 bg-slate-200 hover:bg-slate-300 disabled:bg-slate-100 disabled:cursor-not-allowed text-slate-700 font-semibold px-3 py-1.5 text-xs rounded-md transition"
                        aria-label="Analisar link do produto"
                    >
                       <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
                       <span>Analisar</span>
                    </button>
                </InputField>
            </div>

            <h3 className="font-semibold text-slate-600 pt-4 border-t mt-6">Detalhes do Produto</h3>
            <p className="text-sm text-slate-500 mb-4">As informações aparecerão aqui após a análise. Você pode editá-las e gerar novamente.</p>
            <InputField id="productName" label="Nome do Produto" placeholder="Ex: Tênis de Corrida Ultra" value={inputs.productName || ''} onChange={handleChange} />
            <InputField id="features" label="Características Principais" placeholder="Ex: Leve, solado com amortecimento" value={inputs.features || ''} onChange={handleChange} type="textarea" />
            <InputField id="price" label="Preço" placeholder="Ex: R$ 299,90" value={inputs.price || ''} onChange={handleChange} />
            <InputField id="audience" label="Público-alvo" placeholder="Ex: Corredores amadores" value={inputs.audience || ''} onChange={handleChange} />
          </>
        );
      case ContentType.Response:
        return (
          <>
            <InputField id="responseType" label="Tipo de Resposta" placeholder="Ex: Saudação, Fora do horário, Agradecimento" value={inputs.responseType || ''} onChange={handleChange} />
            <InputField id="context" label="Informação Adicional/Contexto" placeholder="Ex: Informe seu nome e pedido" value={inputs.context || ''} onChange={handleChange} type="textarea" />
            <InputField id="businessHours" label="Horário de Atendimento" placeholder="Ex: Segunda a Sexta, das 9h às 18h" value={inputs.businessHours || ''} onChange={handleChange} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h2 className="text-xl font-bold text-slate-700 mb-2">Detalhes do Conteúdo</h2>
      {renderFormFields()}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center space-x-2 bg-emerald-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-emerald-700 active:bg-emerald-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors duration-300 shadow-sm"
      >
        <GenerateIcon className="w-5 h-5" />
        <span>{isLoading ? 'Gerando...' : 'Gerar Conteúdo'}</span>
      </button>
    </form>
  );
};