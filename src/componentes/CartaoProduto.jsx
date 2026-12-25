
/* ==========================================
   AGROFEIRA REACT
   CARTAO DE PRODUTO COM FAVORITOS
   ETAPA 11.11.5
   ========================================== */

import { Link } from "react-router";

import {
  formatarPreco,
  estaNaSafra,
} from "../api.js";

import BotaoFavoritar from "./BotaoFavoritar.jsx";

export default function CartaoProduto({ produto }) {
  return (
    <article
      className="cartao-produto"
      style={{
        position: "relative",
      }}
    >

      {/* BOTAO DE FAVORITOS */}

      <div
        className="cartao-favoritos"
        style={{
          position: "absolute",
          top: "12px",
          right: "12px",
          zIndex: 5,
          maxWidth: "calc(100% - 24px)",
        }}
      >
        <BotaoFavoritar
          produto={produto}
          compacto={true}
        />
      </div>

      {/* LINK PARA OS DETALHES DO PRODUTO */}

      <Link to={`/produto/${produto.id}`}>

        {/* IMAGEM DO PRODUTO */}

        <img
          src={produto.foto}
          alt={produto.fotoAlt || produto.nome}
          loading="lazy"
        />

        {/* INFORMACOES DO PRODUTO */}

        <div className="cartao-conteudo">

          {/* SELOS DE DISPONIBILIDADE */}

          <div className="selos">
            <span className="etiqueta">
              {estaNaSafra(produto.safra)
                ? "Na safra"
                : "Fora da safra"}
            </span>

            {produto.estoque === 0 && (
              <span className="esgotado">
                Esgotado
              </span>
            )}
          </div>

          {/* NOME DO PRODUTO */}

          <h2>{produto.nome}</h2>

          {/* VARIEDADE */}

          <p>{produto.variedade}</p>

          {/* PRODUTOR */}

          <p className="produtor-nome">
            {produto.produtorNome}
          </p>

          {/* PRECO E UNIDADE */}

          <p className="preco">
            {formatarPreco(produto.precoCentavos)}

            <small>
              {" "}por {produto.unidadeNome}
            </small>
          </p>

        </div>
      </Link>

    </article>
  );
}

/* ==========================================
   FIM DO ARQUIVO CARTAOPRODUTO.JSX
   ========================================== */
