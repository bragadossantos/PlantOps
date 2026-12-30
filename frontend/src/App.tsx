import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProvedorAutenticacao } from "./funcionalidades/autenticacao/ContextoAutenticacao";
import { PaginaInicio } from "./funcionalidades/autenticacao/PaginaInicio";
import { PaginaLogin } from "./funcionalidades/autenticacao/PaginaLogin";
import { RotaProtegida } from "./funcionalidades/autenticacao/RotaProtegida";
import { PaginaDetalheEquipamento } from "./funcionalidades/equipamentos/PaginaDetalheEquipamento";
import { PaginaEquipamentos } from "./funcionalidades/equipamentos/PaginaEquipamentos";
import { PaginaDetalheOrdem } from "./funcionalidades/ordens/PaginaDetalheOrdem";
import { PaginaOrdens } from "./funcionalidades/ordens/PaginaOrdens";
import { PaginaPreventivas } from "./funcionalidades/preventiva/PaginaPreventivas";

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
          <Route
            path="/equipamentos"
            element={
              <RotaProtegida>
                <PaginaEquipamentos />
              </RotaProtegida>
            }
          />
          <Route
            path="/equipamentos/:id"
            element={
              <RotaProtegida>
                <PaginaDetalheEquipamento />
              </RotaProtegida>
            }
          />
          <Route
            path="/ordens"
            element={
              <RotaProtegida>
                <PaginaOrdens />
              </RotaProtegida>
            }
          />
          <Route
            path="/ordens/:id"
            element={
              <RotaProtegida>
                <PaginaDetalheOrdem />
              </RotaProtegida>
            }
          />
          <Route
            path="/preventiva"
            element={
              <RotaProtegida>
                <PaginaPreventivas />
              </RotaProtegida>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProvedorAutenticacao>
  );
}
