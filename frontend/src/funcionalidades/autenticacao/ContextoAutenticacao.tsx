import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { limparTokens, obterTokenAcesso } from "../../servicos/api";
import {
  fazerLogin,
  obterPerfilAtual,
  terminarSessao,
} from "../../servicos/autenticacao";
import type { Utilizador } from "../../tipos/autenticacao";

interface ValorContextoAutenticacao {
  utilizador: Utilizador | null;
  carregando: boolean;
  entrar: (email: string, password: string) => Promise<void>;
  sair: () => void;
}

const ContextoAutenticacao = createContext<ValorContextoAutenticacao | null>(
  null,
);

export function ProvedorAutenticacao({ children }: { children: ReactNode }) {
  const [utilizador, setUtilizador] = useState<Utilizador | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function restaurarSessao() {
      if (!obterTokenAcesso()) {
        if (ativo) setCarregando(false);
        return;
      }
      try {
        const perfil = await obterPerfilAtual();
        if (ativo) setUtilizador(perfil);
      } catch {
        limparTokens();
        if (ativo) setUtilizador(null);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void restaurarSessao();
    return () => {
      ativo = false;
    };
  }, []);

  async function entrar(email: string, password: string) {
    const perfil = await fazerLogin(email, password);
    setUtilizador(perfil);
  }

  function sair() {
    terminarSessao();
    setUtilizador(null);
  }

  return (
    <ContextoAutenticacao.Provider
      value={{ utilizador, carregando, entrar, sair }}
    >
      {children}
    </ContextoAutenticacao.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAutenticacao(): ValorContextoAutenticacao {
  const contexto = useContext(ContextoAutenticacao);
  if (!contexto) {
    throw new Error(
      "useAutenticacao tem de ser usado dentro de ProvedorAutenticacao.",
    );
  }
  return contexto;
}
