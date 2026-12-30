export type TipoOrdem = "corretiva" | "preventiva";

export type PrioridadeOrdem = "baixa" | "media" | "alta" | "urgente";

export type EstadoOrdem =
  | "aberta"
  | "atribuida"
  | "em_execucao"
  | "concluida"
  | "aprovada"
  | "cancelada";

export type TipoRespostaPasso = "ok" | "valor" | "foto";

export interface PassoProcedimento {
  id: number;
  ordem: number;
  descricao: string;
  tipo_resposta: TipoRespostaPasso;
  tipo_resposta_rotulo: string;
}

export interface Procedimento {
  id: number;
  tipo_equipamento: string;
  tipo_equipamento_rotulo: string;
  titulo: string;
  versao: number;
  ativo: boolean;
  passos: PassoProcedimento[];
}

export interface RespostaPasso {
  id: number;
  passo: number;
  passo_ordem: number;
  passo_descricao: string;
  valor: string;
  conforme: boolean | null;
}

export interface Execucao {
  id: number;
  tecnico: number;
  tecnico_nome: string;
  inicio: string;
  fim: string | null;
  houve_paragem: boolean;
  minutos_paragem: number;
  causa_avaria: string;
  notas: string;
  respostas: RespostaPasso[];
}

export interface Anexo {
  id: number;
  tipo: string;
  url: string;
  enviado_por: number;
  enviado_por_nome: string;
  enviado_em: string;
}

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
  execucao?: Execucao | null;
  anexos?: Anexo[];
  procedimento_sugerido?: Procedimento | null;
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

export interface RespostaPassoEntrada {
  passo: number;
  valor: string;
  conforme: boolean | null;
}

export interface DadosConclusaoOrdem {
  observacao?: string;
  houve_paragem?: boolean;
  minutos_paragem?: number;
  causa_avaria?: string;
  notas?: string;
  respostas?: RespostaPassoEntrada[];
}
