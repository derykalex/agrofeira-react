
import { Outlet } from "react-router";
import Cabecalho from "./Cabecalho.jsx";
import Rodape from "./Rodape.jsx";

export default function Layout() {
  return (
    <div className="aplicacao">
      <Cabecalho />

      <main>
        <Outlet />
      </main>

      <Rodape />
    </div>
  );
}
