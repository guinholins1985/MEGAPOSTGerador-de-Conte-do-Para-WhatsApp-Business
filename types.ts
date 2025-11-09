export enum ContentType {
  Promotional = 'promotional',
  Catalog = 'catalog',
  Response = 'response',
}

export interface FormInputs {
  [key: string]: string;
}

export interface CatalogGenerationResult {
  productName: string;
  features: string[] | string;
  price: string;
  audience: string;
  whatsappMessage: string;
}
