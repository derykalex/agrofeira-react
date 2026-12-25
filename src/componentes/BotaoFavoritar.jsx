
/* ==========================================
   AGROFEIRA REACT
   COMPONENTE DE FAVORITOS
   ETAPA 11.11.3
   ========================================== */

import { useState } from "react";
import { useNavigate } from "react-router";
import useCliente from "../hooks/useCliente.js";

export default function BotaoFavoritar({
  produto,
  compacto = false,
  className = "",
}) {
  const navigate = useNavigate();

  const {
    autenticado,
    ehFavorito,
    alternarFavorito,
  } = useCliente();

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  if (!produto || produto.id == null) {
    return null;
  }

  const favorito = ehFavorito(produto.id);

  function favoritar(evento) {
    evento.preventDefault();
    evento.stopPropagation();

    setMensagem("");
    setErro(false);

    // Solicitar login quando necessário
    if (!autenticado) {
      navigate("/login", {
        state: {
          destino: "/catalogo",
        },
      });

      return;
    }

    // Adicionar ou remover dos favoritos
    const resultado = alternarFavorito(produto);

    if (!resultado.sucesso) {
      setErro(true);

      setMensagem(
        resultado.mensagem ||
        "Não foi possível atualizar os favoritos."
      );

      return;
    }

    setMensagem(
      favorito
        ? "Produto removido dos favoritos."
        : "Produto adicionado aos favoritos!"
    );
  }

  const descricao = favorito
    ? `Remover ${produto.nome} dos favoritos`
    : `Adicionar ${produto.nome} aos favoritos`;

  return (
    <div className="favoritar-componente">

      <button
        type="button"
        className={[
          "botao-favoritar",
          favorito ? "ativo" : "",
          compacto ? "compacto" : "",
          className,
        ].filter(Boolean).join(" ")}
        onClick={favoritar}
        aria-pressed={favorito}
        aria-label={descricao}
        title={descricao}
      >

        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill={favorito ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0
               L12 5.67l-1.06-1.06a5.5 5.5 0 0 0
               -7.78 7.78L12 21.23l8.84-8.84
               a5.5 5.5 0 0 0 0-7.78Z"
          />
        </svg>

        {!compacto && (
          <span>
            {favorito
              ? "Favoritado"
              : "Favoritar produto"}
          </span>
        )}

      </button>

      {mensagem && (
        <small
          role={erro ? "alert" : "status"}
          style={{
            display: "block",
            marginTop: "6px",
            fontSize: "0.75rem",
            color: erro ? "#b83232" : "#397b45",
          }}
        >
          {mensagem}
        </small>
      )}

    </div>
  );
}

/* ==========================================
   FIM DO COMPONENTE BOTAO FAVORITAR
   ========================================== */
