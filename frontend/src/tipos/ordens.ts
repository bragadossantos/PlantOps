export type TipoOrdem = "corretiva" | "preventiva";

export type PrioridadeOrdem = "baixa" | "media" | "alta" | "urgente";

export type EstadoOrdem =
  | "aberta"
  | "atribuida"
  | "em_execucao"
  | "concluida"
  | "aprovada"
  | "cancelada";

export interface OrdemEstadoHistorico {
  id: number;
  estado_anterior: string;
  estado_novo: string;
  alterado_por: number;
  alterado_por_nome: string;
  alterado_em: string;
  observacao: string;
}

export interface OrdemServico {
  id: string;
  equipamento: number;
  equipamento_codigo: string;
  equipamento_nome: string;
  area_nome: string;
  tipo: TipoOrdem;
  tipo_rotulo: string;
  prioridade: PrioridadeOrdem;
  prioridade_rotulo: string;
  estado: EstadoOrdem;
  estado_rotulo: string;
  descricao: string;
  criada_por: number;
  criada_por_nome: string;
  atribuida_a: number | null;
  atribuida_a_nome: string | null;
  criada_em: string;
  atualizada_em: string;
  prazo: string | null;
  concluida_em: string | null;
  aprovada_em: string | null;
  historico_estados: OrdemEstadoHistorico[];
}

export interface FiltrosOrdens {
  estado?: string;
  tipo?: string;
  prioridade?: string;
  search?: string;
}

export interface DadosNovaOrdem {
  equipamento: number;
  tipo: TipoOrdem;
  prioridade: PrioridadeOrdem;
  descricao: string;
  prazo?: string | null;
}
