
import { Link } from "react-router";

export default function Inicio() {
  return (
    <section className="hero">
      <span className="etiqueta">
        🌿 Agricultura familiar
      </span>

      <h1>Da terra para a sua mesa.</h1>

      <p>
        Conheça os produtos dos agricultores de
        Paragominas e valorize a produção local.
      </p>

      <Link className="botao" to="/catalogo">
        Explorar catálogo →
      </Link>
    </section>
  );
}
