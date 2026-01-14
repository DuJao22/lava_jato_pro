
export enum Porte {
  PEQUENO = 'Pequeno',
  MEDIO = 'Médio',
  GRANDE = 'Grande'
}

export interface Faturamento {
  id: string;
  carro: string;
  placa: string;
  porte: Porte;
  valor: number;
  data: string;
}

export interface Despesa {
  id: string;
  freelancer: number;
  lanche: number;
  outros: number;
  valorTotal: number;
  data: string;
}

export interface FinancialSummary {
  totalFaturado: number;
  totalDespesas: number;
  lucro: number;
  quantidadeCarros: number;
}
