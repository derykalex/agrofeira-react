
/* ==========================================
   AGROFEIRA - PONTOS DE RETIRADA
   ETAPA 9.4 - REQUISITO R6
   ========================================== */

export default function PontosRetirada({
  produtores = [],
  selecionados = {},
  onChange,
}) {

  function selecionarPonto(produtorId, pontoId) {
    onChange((anterior) => ({
      ...anterior,
      [produtorId]: pontoId,
    }));
  }

  const totalSelecionados = produtores.filter(
    (produtor) =>
      (produtor.pontosRetirada || []).some(
        (ponto) =>
          String(ponto.id) ===
          String(selecionados[produtor.id])
      )
  ).length;

  const todosSelecionados =
    produtores.length > 0 &&
    totalSelecionados === produtores.length;

  return (
    <section className="pontos-retirada">

      <h2>🏪 Pontos de retirada</h2>

      <p className="descricao-entrega">
        Escolha um ponto de retirada para
        cada produtor do seu pedido.
      </p>

      {/* PROGRESSO DA SELECAO */}

      <div
        className="progresso-retirada"
        role="status"
      >
        <strong>
          {totalSelecionados} de {produtores.length}
          {" "}produtores selecionados
        </strong>

        <progress
          value={totalSelecionados}
          max={Math.max(produtores.length, 1)}
          aria-label="Progresso da seleção"
        />

        {todosSelecionados && (
          <p className="retirada-sucesso">
            ✓ Todos os pontos foram selecionados.
          </p>
        )}
      </div>

      {/* LISTAGEM DOS PRODUTORES */}

      {produtores.length === 0 && (
        <div className="estado-vazio">
          <p>
            Nenhum produtor disponível
            para retirada.
          </p>
        </div>
      )}

      {produtores.map((produtor) => {

        const pontos =
          produtor.pontosRetirada || [];

        const pontoSelecionado =
          selecionados[produtor.id];

        const possuiSelecao = pontos.some(
          (ponto) =>
            String(ponto.id) ===
            String(pontoSelecionado)
        );

        return (
          <fieldset
            key={produtor.id}
            className="grupo-retirada"
          >

            <legend>
              🌱 {produtor.nome}
            </legend>

            <div className="status-retirada">

              {possuiSelecao ? (
                <span className="retirada-sucesso">
                  ✓ Ponto selecionado
                </span>
              ) : (
                <span className="retirada-pendente">
                  Aguardando seleção
                </span>
              )}

            </div>

            {/* PRODUTOR SEM PONTOS */}

            {pontos.length === 0 && (
              <div
                className="erro-entrega"
                role="alert"
              >
                Este produtor não possui
                pontos de retirada disponíveis.
                Escolha outra modalidade,
                caso esteja disponível.
              </div>
            )}

            {/* OPCOES DE RETIRADA */}

            <div className="lista-pontos-retirada">

              {pontos.map((ponto) => {

                const ativo =
                  String(pontoSelecionado) ===
                  String(ponto.id);

                return (
                  <label
                    key={ponto.id}
                    className={`opcao-retirada ${
                      ativo
                        ? "opcao-selecionada"
                        : ""
                    }`}
                  >

                    <input
                      type="radio"
                      name={`retirada-${produtor.id}`}
                      value={ponto.id}
                      checked={ativo}
                      required
                      onChange={() =>
                        selecionarPonto(
                          produtor.id,
                          ponto.id
                        )
                      }
                    />

                    <span
                      className="icone-retirada"
                      aria-hidden="true"
                    >
                      📍
                    </span>

                    <div className="info-retirada">

                      <h3>{ponto.nome}</h3>

                      {ponto.endereco && (
                        <p>
                          📌 {ponto.endereco}
                        </p>
                      )}

                      {ponto.quando && (
                        <p>
                          🕒 {ponto.quando}
                        </p>
                      )}

                      {ponto.tipo && (
                        <span className="etiqueta">
                          {ponto.tipo}
                        </span>
                      )}

                      {ponto.observacao && (
                        <p className="observacao-retirada">
                          {ponto.observacao}
                        </p>
                      )}

                    </div>

                    {ativo && (
                      <span
                        className="indicador-selecao"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    )}

                  </label>
                );
              })}

            </div>

          </fieldset>
        );
      })}

      {/* INFORMACOES IMPORTANTES */}

      <div className="aviso-retirada">

        <h3>ℹ️ Informações importantes</h3>

        <ul>
          <li>
            Confira o local e o horário
            de retirada de cada produtor.
          </li>

          <li>
            Aguarde a confirmação do pedido
            antes de realizar a retirada.
          </li>

          <li>
            Apresente o número do pedido
            no momento do recebimento.
          </li>

          <li>
            A retirada presencial não possui
            cobrança de frete nesta modalidade.
          </li>
        </ul>

      </div>

    </section>
  );
}

/* FIM DO COMPONENTE PONTOSRETIRADA */
