import { GoogleGenAI, Type } from "@google/genai";
import { ContentType, FormInputs, CatalogGenerationResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generatePrompt = (type: ContentType, inputs: FormInputs): string => {
  switch (type) {
    case ContentType.Promotional:
      return `
        Gere uma mensagem promocional curta e impactante para o WhatsApp Business, em português do Brasil.
        A mensagem deve ser amigável, clara e usar emojis relevantes para chamar a atenção.
        Foque em criar um senso de urgência ou exclusividade.

        Detalhes da Promoção:
        - Produto/Serviço: ${inputs.product || 'Não especificado'}
        - Desconto/Oferta: ${inputs.offer || 'Não especificado'}
        - Call to Action (Chamada para Ação): ${inputs.cta || 'Saiba mais'}
        - Tom de Voz: ${inputs.tone || 'Empolgado e amigável'}
      `;
    case ContentType.Catalog:
      return `
        Crie uma descrição de produto concisa e persuasiva para um catálogo do WhatsApp Business, em português do Brasil.
        Destaque os principais benefícios e características. Use uma linguagem vendedora e adicione emojis que combinem com o produto.

        Detalhes do Produto:
        - Nome do Produto: ${inputs.productName || 'Não especificado'}
        - Características Principais: ${inputs.features || 'Não especificadas'}
        - Preço: ${inputs.price || 'Consultar'}
        - Público-alvo: ${inputs.audience || 'Geral'}
        - Link do Marketplace (se houver): ${inputs.productUrl || 'Não fornecido'}
      `;
    case ContentType.Response:
        return `
            Crie uma resposta automática profissional e prestativa para o WhatsApp Business, em português do Brasil. 
            A resposta deve ser clara, concisa e orientar o cliente sobre os próximos passos.

            Contexto da Resposta:
            - Tipo de Resposta: ${inputs.responseType || 'Saudação'}
            - Informação Adicional: ${inputs.context || 'Agradecemos o seu contato. Responderemos em breve.'}
            - Horário de Atendimento (se aplicável): ${inputs.businessHours || 'Não informado'}
        `;
    default:
      return '';
  }
};

const catalogSchema = {
    type: Type.OBJECT,
    properties: {
        productName: { type: Type.STRING, description: 'O nome claro e conciso do produto.' },
        features: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Uma lista de 3 a 5 características ou benefícios chave do produto.' },
        price: { type: Type.STRING, description: 'O preço sugerido do produto. Se não for óbvio, retorne "Consultar preço".' },
        audience: { type: Type.STRING, description: 'O público-alvo principal para este produto.' },
        whatsappMessage: { type: Type.STRING, description: 'A mensagem final, formatada para um catálogo do WhatsApp, incluindo nome, características, preço e emojis.' },
    },
    required: ['productName', 'features', 'price', 'audience', 'whatsappMessage'],
};


export const generateWhatsAppMessage = async (type: ContentType, inputs: FormInputs, imageBase64?: string | null): Promise<string | CatalogGenerationResult> => {
  
  const wantsAutoGeneration = type === ContentType.Catalog && (imageBase64 || inputs.productUrl);

  if (wantsAutoGeneration) {
    const model = 'gemini-2.5-flash';
    const parts: any[] = [];
    let textPrompt = `
      Analise a imagem do produto ou o conteúdo do link fornecido. Com base na análise, gere os seguintes detalhes do produto em formato JSON.
      O objetivo é criar uma descrição de produto completa e persuasiva para um catálogo do WhatsApp Business em português do Brasil.
      A `whatsappMessage` final deve ser vendedora, destacar os principais benefícios e características, e usar emojis que combinem com o produto.
    `;

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageBase64.startsWith('/9j/') ? 'image/jpeg' : 'image/png',
          data: imageBase64,
        },
      });
      textPrompt += `\nPriorize a análise da imagem fornecida.`;
    } else if (inputs.productUrl) {
       textPrompt += `\nAnalise o conteúdo da seguinte URL: ${inputs.productUrl}`;
    }
    
    parts.push({ text: textPrompt });

    try {
      const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
            responseMimeType: "application/json",
            responseSchema: catalogSchema,
        }
      });
      const jsonText = response.text.trim();
      return JSON.parse(jsonText) as CatalogGenerationResult;
    } catch (error) {
      console.error('Error calling Gemini API with auto-generation:', error);
      throw new Error('Failed to generate content from Gemini API.');
    }
  }
  
  const prompt = generatePrompt(type, inputs);
  if (!prompt) {
    throw new Error('Invalid content type');
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to generate content from Gemini API.');
  }
};