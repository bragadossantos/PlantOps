export type TipoEquipamento =
  | "camara_frigorifica"
  | "compressor"
  | "evaporador"
  | "condensador"
  | "gerador"
  | "quadro_eletrico"
  | "bomba"
  | "outro";

export type CriticidadeEquipamento = "A" | "B" | "C";

export type EstadoEquipamento =
  | "operacional"
  | "em_manutencao"
  | "avariado"
  | "inativo";

export interface Site {
  id: number;
  nome: string;
  localizacao: string;
  total_areas: number;
}

export interface Area {
  id: number;
  site: number;
  site_nome: string;
  nome: string;
  descricao: string;
  total_equipamentos: number;
}

export interface Equipamento {
  id: number;
  area: number;
  area_nome: string;
  site_id: number;
  site_nome: string;
  codigo: string;
  nome: string;
  tipo: TipoEquipamento;
  tipo_rotulo: string;
  fabricante: string;
  modelo: string;
  n_serie: string;
  criticidade: CriticidadeEquipamento;
  criticidade_rotulo: string;
  estado: EstadoEquipamento;
  estado_rotulo: string;
  data_instalacao: string | null;
  observacoes: string;
  criado_em: string;
  atualizado_em: string;
}

export interface HistoricoEquipamento {
  equipamento: Equipamento;
  ordens: Record<string, unknown>[];
  total_paragem_minutos: number;
}

export interface FiltrosEquipamentos {
  area?: string;
  estado?: string;
  criticidade?: string;
  search?: string;
}

export interface DadosNovoEquipamento {
  area: number;
  codigo: string;
  nome: string;
  tipo: TipoEquipamento;
  fabricante: string;
  modelo: string;
  n_serie: string;
  criticidade: CriticidadeEquipamento;
  estado: EstadoEquipamento;
  data_instalacao: string | null;
  observacoes: string;
}
