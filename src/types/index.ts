export enum ServiceType {
  Normal = 'Normal',
  VIP = 'VIP',
}

export enum PriceOptionType {
  Hourly = 'Hourly',
  Weekly = 'Weekly',
  Monthly = 'Monthly',
}

export interface CreateCategoryDto {
  name: string;
}

export interface UpdateCategoryDto {
  name?: string;
}

export interface CreateServiceDto {
  name: string;
  type: ServiceType;
  priceOptions?: CreatePriceOptionDto[];
}

export interface UpdateServiceDto {
  name?: string;
  type?: ServiceType;
  priceOptions?: CreatePriceOptionDto[];
}

export interface CreatePriceOptionDto {
  duration: string;
  price: number;
  type: PriceOptionType;
}

