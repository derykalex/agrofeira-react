
import { Link } from "react-router";

export default function NaoEncontrado() {
  return (
    <section>
      <h1>404 — Página não encontrada</h1>
      <p>O endereço informado não existe.</p>

      <Link className="botao" to="/">
        Voltar ao início
      </Link>
    </section>
  );
}
