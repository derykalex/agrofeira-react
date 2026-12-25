
import { Link } from "react-router";
import Checkout from "./Checkout.jsx";
import useCarrinho from "../hooks/useCarrinho.js";
import useApi from "../hooks/useApi.js";
import { API_BASE, formatarPreco } from "../api.js";

import "../carrinho.css";

export default function Carrinho() {
  const {
    itens,
    totalCentavos,
    alterarQuantidade,
    remover,
    limpar,
  } = useCarrinho();

  const grupos = Object.values(
    itens.reduce((resultado, item) => {
      const id = item.produto.produtorId;

      if (!resultado[id]) {
        resultado[id] = {
          id,
          nome: item.produto.produtorNome,
          itens: [],
          subtotal: 0,
        };
      }

      resultado[id].itens.push(item);

      resultado[id].subtotal += Math.round(
        item.produto.precoCentavos *
          item.quantidade
      );

      return resultado;
    }, {})
  );

  /* CARRINHO VAZIO */

  if (itens.length === 0) {
    return (
      <section className="carrinho-vazio">
        <div className="icone-carrinho">
          🛒
        </div>

        <h1>Seu carrinho está vazio</h1>

        <p>
          Conheça os produtos dos agricultores
          da nossa região. Não é possível finalizar um pedido com o carrinho vazio.
        </p>

        <Link className="botao" to="/catalogo">
          Explorar catálogo
        </Link>
      </section>
    );
  }

  /* INTERFACE PRINCIPAL */

  return (
    <section className="pagina-carrinho">

      <h1>Meu carrinho</h1>

      <p>
        Confira os produtos selecionados.
      </p>

      <div className="carrinho-layout">

        {/* PRODUTOS AGRUPADOS POR PRODUTOR */}

        <div className="grupos-carrinho">

          {grupos.map((grupo) => (
            <article
              className="grupo-produtor"
              key={grupo.id}
            >

              <h2>🌿 {grupo.nome}</h2>

              {grupo.itens.map((item) => {

                const { produto, quantidade } = item;

                const passo = Number(
                  produto.unidadeDetalhe?.passo ?? 1
                );

                const subtotal = Math.round(
                  produto.precoCentavos * quantidade
                );

                return (
                  <div
                    className="item-carrinho"
                    key={produto.id}
                  >

                    <img
                      src={produto.foto}
                      alt={produto.fotoAlt || produto.nome}
                    />

                    <div className="item-informacoes">

                      <Link to={`/produto/${produto.id}`}>
                        <h3>{produto.nome}</h3>
                      </Link>

                      <p>{produto.variedade}</p>

                      <p>
                        {formatarPreco(
                          produto.precoCentavos
                        )}
                        {" por "}
                        {produto.unidadeNome}
                      </p>

                      {/* CONTROLE DE QUANTIDADE */}

                      <div className="controle-quantidade">

                        <button
                          type="button"
                          aria-label={`Diminuir ${produto.nome}`}
                          disabled={quantidade - passo <= 0}
                          onClick={() =>
                            alterarQuantidade(
                              produto.id,
                              Number(
                                (quantidade - passo).toFixed(6)
                              )
                            )
                          }
                        >
                          −
                        </button>

                        <strong>
                          {quantidade.toLocaleString("pt-BR")}
                        </strong>

                        <button
                          type="button"
                          aria-label={`Aumentar ${produto.nome}`}
                          disabled={
                            quantidade + passo >
                            Number(produto.estoque) + 0.000001
                          }
                          onClick={() =>
                            alterarQuantidade(
                              produto.id,
                              Number(
                                (quantidade + passo).toFixed(6)
                              )
                            )
                          }
                        >
                          +
                        </button>

                      </div>

                      {/* REMOVER PRODUTO */}

                      <button
                        type="button"
                        className="remover-item"
                        onClick={() => remover(produto.id)}
                      >
                        Remover
                      </button>

                    </div>

                    <strong className="total-item">
                      {formatarPreco(subtotal)}
                    </strong>

                  </div>
                );
              })}

              {/* SUBTOTAL DO PRODUTOR */}

              <div className="subtotal-produtor">

                <span>Subtotal do produtor</span>

                <strong>
                  {formatarPreco(grupo.subtotal)}
                </strong>

              </div>

              <PedidoMinimo grupo={grupo} />

            </article>
          ))}

        </div>

        {/* RESUMO DO CARRINHO */}

        <aside className="resumo-carrinho">

          <h2>Resumo do pedido</h2>

          <p>
            Produtos diferentes: {itens.length}
          </p>

          <p>
            Produtores: {grupos.length}
          </p>

          <hr />

          <div className="total-carrinho">

            <span>Total dos produtos</span>

            <strong>
              {formatarPreco(totalCentavos)}
            </strong>

          </div>

          <p className="aviso-carrinho">
            Escolha o ponto de recebimento e informe seus dados no formulário abaixo.
          </p>

          {/* NOVO BOTAO DE CHECKOUT */}

          <button type="button" className="botao botao-continuar-pedido" onClick={() => document.getElementById("finalizar-pedido")?.scrollIntoView({ block: "start" })}>
            Continuar pedido ↓
          </button>

          {/* CONTINUAR COMPRANDO */}

          <Link
            className="continuar-comprando"
            to="/catalogo"
          >
            ← Continuar comprando
          </Link>

          {/* ESVAZIAR CARRINHO */}

          <button
            type="button"
            className="limpar-carrinho"
            onClick={() => {
              if (
                window.confirm(
                  "Deseja esvaziar o carrinho?"
                )
              ) {
                limpar();
              }
            }}
          >
            Esvaziar carrinho
          </button>

        </aside>

      </div>

      <Checkout integrado />
    </section>
  );
}

/* ==========================================
   VALIDACAO DO PEDIDO MINIMO POR PRODUTOR
   ========================================== */

function PedidoMinimo({ grupo }) {

  const {
    dados: produtor,
    carregando,
    erro,
    tentarNovamente,
  } = useApi(
    `${API_BASE}/produtores/${grupo.id}.json`
  );

  /* CARREGAMENTO */

  if (carregando) {
    return (
      <p role="status">
        Verificando pedido mínimo...
      </p>
    );
  }

  /* TRATAMENTO DE ERROS */

  if (erro) {
    return (
      <div role="alert">

        <p>
          Não foi possível verificar o pedido mínimo.
        </p>

        <button
          type="button"
          onClick={tentarNovamente}
        >
          Tentar novamente
        </button>

      </div>
    );
  }

  /* VALOR MINIMO DO PRODUTOR */

  const minimo = produtor?.pedidoMinimoCentavos;

  if (minimo == null) {
    return (
      <p>Pedido mínimo não informado.</p>
    );
  }

  const falta = Math.max(
    0,
    minimo - grupo.subtotal
  );

  return (
    <div
      className={
        falta > 0
          ? "pedido-pendente"
          : "pedido-valido"
      }
    >

      <p>
        Pedido mínimo: {formatarPreco(minimo)}
      </p>

      <p>
        {falta > 0
          ? `Faltam ${formatarPreco(falta)} para atingir o pedido mínimo.`
          : "✓ Pedido mínimo atingido."}
      </p>

    </div>
  );
}

/* FIM DO COMPONENTE CARRINHO */
