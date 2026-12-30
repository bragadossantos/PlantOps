export type PerfilUtilizador = "tecnico" | "supervisor" | "gestor" | "admin";

export interface Utilizador {
  id: number;
  email: string;
  nome: string;
  perfil: PerfilUtilizador;
  perfil_rotulo: string;
  is_active: boolean;
  criado_em: string;
}

export interface RespostaToken {
  access: string;
  refresh: string;
  utilizador: Utilizador;
}
