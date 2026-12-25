
import useTema from "../hooks/useTema.js";
import { Outlet } from "react-router";
import Cabecalho from "./Cabecalho.jsx";
import Rodape from "./Rodape.jsx";

export default function Layout() {
  const { tema } = useTema();
  return (
    <div className="aplicacao" data-tema={tema}>
      <Cabecalho />

      <main>
        <Outlet />
      </main>

      <Rodape />
    </div>
  );
}
