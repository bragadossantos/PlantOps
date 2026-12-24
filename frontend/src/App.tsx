import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProvedorAutenticacao } from "./funcionalidades/autenticacao/ContextoAutenticacao";
import { PaginaInicio } from "./funcionalidades/autenticacao/PaginaInicio";
import { PaginaLogin } from "./funcionalidades/autenticacao/PaginaLogin";
import { RotaProtegida } from "./funcionalidades/autenticacao/RotaProtegida";

export function App() {
  return (
    <ProvedorAutenticacao>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PaginaLogin />} />
          <Route
            path="/"
            element={
              <RotaProtegida>
                <PaginaInicio />
              </RotaProtegida>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProvedorAutenticacao>
  );
}
