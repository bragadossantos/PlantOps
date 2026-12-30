export interface PlanoPreventivo {
  id: number;
  equipamento: number;
  equipamento_codigo: string;
  equipamento_nome: string;
  area_nome: string;
  procedimento: number | null;
  procedimento_titulo: string | null;
  titulo: string;
  intervalo_dias: number;
  proxima_data: string;
  ativo: boolean;
  criado_em: string;
  atualizado_em: string;
}

export interface DadosNovoPlano {
  equipamento: number;
  titulo: string;
  intervalo_dias: number;
  proxima_data: string;
  ativo?: boolean;
}

export interface ResultadoGeracaoPreventivas {
  geradas: number;
  ordens_ids: string[];
}
