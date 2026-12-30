import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAutenticacao } from "./ContextoAutenticacao";

export function RotaProtegida({ children }: { children: ReactNode }) {
  const { utilizador, carregando } = useAutenticacao();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
        A verificar sessão...
      </div>
    );
  }

  if (!utilizador) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
