
export default function ModalidadeEntrega({
  modalidade,
  onChange,
  entregaDisponivel = true,
  retiradaDisponivel = true,
}) {
  return (
    <section className="modalidade-entrega">

      <h2>🚚 Modalidade de recebimento</h2>

      <p className="descricao-entrega">
        Escolha como deseja receber os produtos
        da agricultura familiar.
      </p>

      <fieldset className="opcoes-entrega">

        <legend>
          Forma de recebimento
        </legend>

        {/* ENTREGA DOMICILIAR */}

        <label
          className={`opcao-entrega ${
            modalidade === "entrega"
              ? "opcao-selecionada"
              : ""
          } ${
            !entregaDisponivel
              ? "opcao-indisponivel"
              : ""
          }`}
        >
          <input
            type="radio"
            name="modalidade"
            value="entrega"
            checked={modalidade === "entrega"}
            disabled={!entregaDisponivel}
            onChange={() => onChange("entrega")}
          />

          <span
            className="icone-modalidade"
            aria-hidden="true"
          >
            🚚
          </span>

          <div className="informacoes-modalidade">

            <h3>Entrega domiciliar</h3>

            <p>
              Receba os produtos diretamente
              no endereço informado.
            </p>

            <span className="etiqueta-modalidade">
              {entregaDisponivel
                ? "Frete calculado conforme as regras de entrega"
                : "Entrega indisponível"}
            </span>

          </div>

          {modalidade === "entrega" && (
            <span
              className="indicador-selecao"
              aria-hidden="true"
            >
              ✓
            </span>
          )}

        </label>

        {/* RETIRADA PRESENCIAL */}

        <label
          className={`opcao-entrega ${
            modalidade === "retirada"
              ? "opcao-selecionada"
              : ""
          } ${
            !retiradaDisponivel
              ? "opcao-indisponivel"
              : ""
          }`}
        >
          <input
            type="radio"
            name="modalidade"
            value="retirada"
            checked={modalidade === "retirada"}
            disabled={!retiradaDisponivel}
            onChange={() => onChange("retirada")}
          />

          <span
            className="icone-modalidade"
            aria-hidden="true"
          >
            🏪
          </span>

          <div className="informacoes-modalidade">

            <h3>Retirada presencial</h3>

            <p>
              Retire os produtos nos pontos
              disponibilizados pelos produtores.
            </p>

            <span className="etiqueta-modalidade">
              {retiradaDisponivel
                ? "Sem cobrança de frete"
                : "Retirada indisponível"}
            </span>

          </div>

          {modalidade === "retirada" && (
            <span
              className="indicador-selecao"
              aria-hidden="true"
            >
              ✓
            </span>
          )}

        </label>

      </fieldset>

      {/* INFORMACOES DA MODALIDADE */}

      <div
        className="aviso-modalidade"
        role="status"
        aria-live="polite"
      >

        {modalidade === "entrega" && (
          <p>
            📍 Informe seu CEP e endereço completo
            para organizar a entrega.
          </p>
        )}

        {modalidade === "retirada" && (
          <p>
            🌱 Selecione os pontos de retirada
            disponíveis para cada produtor.
          </p>
        )}

        {!modalidade && (
          <p>
            Selecione uma modalidade para continuar.
          </p>
        )}

      </div>

      {!entregaDisponivel &&
        !retiradaDisponivel && (
          <p
            className="erro-entrega"
            role="alert"
          >
            Nenhuma modalidade está disponível
            para os produtos selecionados.
          </p>
        )}

    </section>
  );
}
