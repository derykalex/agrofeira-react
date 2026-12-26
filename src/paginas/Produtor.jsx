
/* ==========================================
   AGROFEIRA REACT
   PERFIL PUBLICO INTEGRADO DO PRODUTOR
   ETAPA 12.15.5 - CORRECAO DO PERFIL
   Arquivo: src/paginas/Produtor.jsx
   ========================================== */

import { useState, useMemo } from "react";

import { Link, useParams } from "react-router";

import useApi from "../hooks/useApi.js";

import {
  API_BASE,
  formatarPreco,
  estaNaSafra,
} from "../api.js";

import "../detalhes.css";

/* ==========================================
   01. FUNCOES AUXILIARES
   ========================================== */

function extrairLista(dados, propriedade) {
  if (Array.isArray(dados)) {
    return dados;
  }

  if (Array.isArray(dados?.[propriedade])) {
    return dados[propriedade];
  }

  return [];
}

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function produtoDisponivel(produto) {
  return (
    produto.ativo !== false &&
    produto.disponivel !== false &&
    Number(produto.estoque) > 0
  );
}

/* ==========================================
   02. PAGINA PRINCIPAL
   ========================================== */

export default function Produtor() {
  const { id } = useParams();

  const {
    dados: produtor,
    carregando,
    erro,
    status,
    tentarNovamente,
  } = useApi(
    `${API_BASE}/produtores/${encodeURIComponent(id)}.json`
  );

  const {
    dados: dadosCatalogo,
    carregando: carregandoCatalogo,
    erro: erroCatalogo,
    tentarNovamente: atualizarCatalogo,
  } = useApi(`${API_BASE}/produtos.json`);

  /* CARREGAMENTO */

  if (carregando) {
    return (
      <p role="status">
        Carregando informações do produtor...
      </p>
    );
  }

  /* PRODUTOR INEXISTENTE */

  if (status === 404) {
    return (
      <section className="estado-vazio">

        <span aria-hidden="true">🌱</span>

        <h1>Produtor não encontrado</h1>

        <p>
          O produtor solicitado não existe ou
          não está mais disponível.
        </p>

        <Link className="botao" to="/catalogo">
          Voltar ao catálogo
        </Link>

      </section>
    );
  }

  /* TRATAMENTO DE ERROS */

  if (erro) {
    return (
      <section role="alert">

        <h1>Erro ao carregar o produtor</h1>

        <p>
          Não foi possível consultar as informações.
        </p>

        <p>{erro}</p>

        <button
          type="button"
          className="botao"
          onClick={tentarNovamente}
        >
          Tentar novamente
        </button>

        <p>
          <Link to="/catalogo">
            Voltar ao catálogo
          </Link>
        </p>

      </section>
    );
  }

  if (!produtor) return null;

  return (
    <PerfilPublicoProdutor
      key={produtor.id ?? id}
      produtor={produtor}
      idProdutor={produtor.id ?? id}
      dadosCatalogo={dadosCatalogo}
      carregandoCatalogo={carregandoCatalogo}
      erroCatalogo={erroCatalogo}
      atualizar={() => {
        tentarNovamente();
        atualizarCatalogo();
      }}
    />
  );
}

/* ==========================================
   03. PERFIL PUBLICO DO PRODUTOR
   ========================================== */

export function PerfilPublicoProdutor({
  produtor,
  idProdutor,
  dadosCatalogo,
  carregandoCatalogo,
  erroCatalogo,
  atualizar,
}) {

  /* ESTADOS DOS FILTROS */

  const [busca, setBusca] = useState("");

  const [somenteDisponiveis, setSomenteDisponiveis] =
    useState(false);

  const [somenteSafra, setSomenteSafra] =
    useState(false);

  const [ordenacao, setOrdenacao] =
    useState("padrao");

  const [fotoComErro, setFotoComErro] =
    useState(false);

  /* ========================================
     04. INFORMACOES COMERCIAIS
     ======================================== */

  const formasPagamento = extrairLista(
    produtor.formasPagamento,
    "formasPagamento"
  );

  const pontosRetirada = extrairLista(
    produtor.pontosRetirada,
    "pontosRetirada"
  ).filter(
    (ponto) =>
      ponto && ponto.disponivel !== false
  );

  const pedidoMinimo = Number(
    produtor.pedidoMinimoCentavos
  );

  const pedidoMinimoValido =
    produtor.pedidoMinimoCentavos != null &&
    Number.isSafeInteger(pedidoMinimo) &&
    pedidoMinimo >= 0;

  const entregaDisponivel =
    produtor.entregaDisponivel === true;

  const retiradaDisponivel =
    pontosRetirada.length > 0;

  const produtorLocal =
    produtor.origem === "local";

  // A API oficial informa "propriedade" como objeto com
  // características rurais. Cadastros locais usam um nome em texto.
  // Apenas o nome textual deve ser renderizado como filho do React.
  const nomeProdutor =
    typeof produtor.nome === "string" && produtor.nome.trim()
      ? produtor.nome.trim()
      : "Produtor rural";

  const propriedade =
    typeof produtor.propriedade === "string"
      ? produtor.propriedade
      : produtor.propriedade?.nome;

  const nomePropriedade =
    typeof propriedade === "string" && propriedade.trim()
      ? propriedade.trim()
      : nomeProdutor;

  /* ========================================
     05. INTEGRACAO DOS PRODUTOS
     ======================================== */

  const produtos = useMemo(() => {

    const produtosPerfil = extrairLista(
      produtor.produtos,
      "produtos"
    );

    const produtosCatalogo = extrairLista(
      dadosCatalogo,
      "produtos"
    );

    const mapa = new Map();

    /* Produtos presentes no perfil original */

    for (const produto of produtosPerfil) {

      if (!produto || produto.id == null) {
        continue;
      }

      mapa.set(
        String(produto.id),
        produto
      );
    }

    /* Produtos atualizados do catalogo */

    for (const produto of produtosCatalogo) {

      if (!produto || produto.id == null) {
        continue;
      }

      if (
        String(produto.produtorId) !==
        String(idProdutor)
      ) {
        continue;
      }

      const anterior = mapa.get(
        String(produto.id)
      );

      mapa.set(
        String(produto.id),
        {
          ...anterior,
          ...produto,
        }
      );
    }

    return Array.from(mapa.values())
      .filter(
        (produto) => produto.ativo !== false
      );

  }, [
    produtor.produtos,
    dadosCatalogo,
    idProdutor,
  ]);

  /* ========================================
     06. FILTROS E ORDENACAO
     ======================================== */

  const filtrados = useMemo(() => {

    const termo = normalizar(busca);

    const resultado = produtos.filter(
      (produto) => {

        const texto = normalizar(
          [
            produto.nome,
            produto.variedade,
            produto.categoriaNome,
          ].filter(Boolean).join(" ")
        );

        const correspondeBusca =
          texto.includes(termo);

        const correspondeEstoque =
          !somenteDisponiveis ||
          produtoDisponivel(produto);

        const correspondeSafra =
          !somenteSafra ||
          estaNaSafra(produto.safra);

        return (
          correspondeBusca &&
          correspondeEstoque &&
          correspondeSafra
        );
      }
    );

    switch (ordenacao) {

      case "nome":

        resultado.sort((a, b) =>
          String(a.nome).localeCompare(
            String(b.nome),
            "pt-BR"
          )
        );

        break;

      case "menor-preco":

        resultado.sort((a, b) =>
          (Number(a.precoCentavos) || Infinity) -
          (Number(b.precoCentavos) || Infinity)
        );

        break;

      case "maior-preco":

        resultado.sort((a, b) =>
          (Number(b.precoCentavos) || 0) -
          (Number(a.precoCentavos) || 0)
        );

        break;

      default:
        break;
    }

    return resultado;

  }, [
    produtos,
    busca,
    somenteDisponiveis,
    somenteSafra,
    ordenacao,
  ]);

  /* ========================================
     07. INDICADORES
     ======================================== */

  const quantidadeDisponiveis =
    produtos.filter(produtoDisponivel).length;

  const quantidadeSafra =
    produtos.filter(
      (produto) => estaNaSafra(produto.safra)
    ).length;

  /* ========================================
     08. LIMPAR FILTROS
     ======================================== */

  function limparFiltros() {

    setBusca("");

    setSomenteDisponiveis(false);

    setSomenteSafra(false);

    setOrdenacao("padrao");
  }

  /* ========================================
     09. INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section>

      <Link className="voltar" to="/catalogo">
        ← Voltar ao catálogo
      </Link>

      <article className="perfil-produtor">

        {/* ==================================
            BANNER DO PRODUTOR
            ================================== */}

        <div className="produtor-banner">

          <span>🌿 Agricultura familiar</span>

          {produtor.foto && !fotoComErro && (
            <img
              src={produtor.foto}
              alt={
                produtor.fotoAlt ||
                produtor.nome
              }
              onError={() =>
                setFotoComErro(true)
              }
              style={{
                width: "100px",
                height: "100px",
                objectFit: "cover",
                borderRadius: "50%",
                border: "3px solid white",
                margin: "16px 0",
              }}
            />
          )}

          <h1>{nomePropriedade}</h1>

          {nomePropriedade !== nomeProdutor && (
            <p>{nomeProdutor}</p>
          )}

          <p>
            📍 {produtor.comunidade ||
              "Comunidade não informada"}
          </p>

          <p>
            {produtor.cidade || "Paragominas"}
            {" — "}
            {produtor.uf || "PA"}
          </p>

          {produtorLocal && (
            <span>
              👨‍🌾 Perfil cadastrado no AgroFeira
            </span>
          )}

        </div>

        <div className="produtor-dados">

          {/* ==================================
              INDICADORES DO PRODUTOR
              ================================== */}

          <section className="bloco-informacao">

            <h2>Produção e disponibilidade</h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(130px, 1fr))",
                gap: "12px",
              }}
            >

              {[
                {
                  icone: "🧺",
                  valor: produtos.length,
                  titulo: "Produtos cadastrados",
                },
                {
                  icone: "🌱",
                  valor: quantidadeDisponiveis,
                  titulo: "Produtos disponíveis",
                },
                {
                  icone: "🍃",
                  valor: quantidadeSafra,
                  titulo: "Produtos na safra",
                },
                {
                  icone: "📍",
                  valor: pontosRetirada.length,
                  titulo: "Pontos de retirada",
                },
              ].map((item) => (
                <div
                  key={item.titulo}
                  style={{
                    background: "var(--paleta-fundo-076)",
                    color: "var(--paleta-texto-062)",
                    padding: "16px",
                    borderRadius: "12px",
                    display: "grid",
                    gap: "6px",
                  }}
                >
                  <span>{item.icone}</span>

                  <strong
                    style={{ fontSize: "1.8rem" }}
                  >
                    {item.valor}
                  </strong>

                  <small>{item.titulo}</small>
                </div>
              ))}

            </div>

          </section>

          {/* ==================================
              SOBRE O PRODUTOR
              ================================== */}

          <section className="bloco-informacao">

            <h2>Sobre o produtor</h2>

            <p>
              <strong>Responsável:</strong>{" "}
              {produtor.responsavel ||
                produtor.nome ||
                "Não informado"}
            </p>

            <p>
              <strong>Propriedade:</strong>{" "}
              {nomePropriedade}
            </p>

            <p>
              <strong>Comunidade:</strong>{" "}
              {produtor.comunidade ||
                "Não informada"}
            </p>

            <p>
              <strong>Município:</strong>{" "}
              {produtor.cidade || "Paragominas"}
              {" — "}
              {produtor.uf || "PA"}
            </p>

            <p>
              <strong>Cooperativa:</strong>{" "}
              {produtor.cooperativa ||
                "Não informada"}
            </p>

            <h3>Conheça nossa produção</h3>

            <p>
              {produtor.descricao ||
                "Produtos da agricultura familiar disponíveis no catálogo AgroFeira."}
            </p>

          </section>

          {/* ==================================
              INFORMACOES COMERCIAIS
              ================================== */}

          <section className="bloco-informacao">

            <h2>Informações comerciais</h2>

            <p>
              <strong>Pedido mínimo:</strong>{" "}

              {!pedidoMinimoValido
                ? "Não informado"
                : pedidoMinimo === 0
                ? "Sem valor mínimo"
                : formatarPreco(pedidoMinimo)}
            </p>

            {pedidoMinimoValido &&
              pedidoMinimo > 0 && (
                <small>
                  O valor mínimo considera os
                  produtos deste produtor.
                </small>
              )}

            <h3>Formas de pagamento</h3>

            {formasPagamento.length > 0 ? (

              <ul>
                {formasPagamento.map(
                  (forma, indice) => (
                    <li key={`${forma}-${indice}`}>
                      {forma}
                    </li>
                  )
                )}
              </ul>

            ) : (

              <p>
                Formas de pagamento ainda não
                informadas pelo produtor.
              </p>

            )}

            <small>
              As compras no AgroFeira são
              demonstrativas e não realizam
              cobranças reais.
            </small>

          </section>

          {/* ==================================
              MODALIDADES DE ENTREGA
              ================================== */}

          <section className="bloco-informacao">

            <h2>Entrega e retirada</h2>

            <div
              className="ponto-retirada"
              style={{ marginBottom: "12px" }}
            >

              <h3>🚚 Entrega em domicílio</h3>

              <p>
                {entregaDisponivel
                  ? "Entrega disponível, sujeita à área atendida."
                  : produtor.entregaDisponivel === false
                  ? "Entrega em domicílio indisponível."
                  : "Disponibilidade de entrega a confirmar no checkout."}
              </p>

              {entregaDisponivel && (
                <small>
                  O frete será calculado durante
                  a finalização da compra.
                </small>
              )}

            </div>

            <div className="ponto-retirada">

              <h3>📦 Retirada presencial</h3>

              <p>
                {retiradaDisponivel
                  ? `${pontosRetirada.length} ponto(s) de retirada disponível(is).`
                  : "Nenhum ponto de retirada informado."}
              </p>

            </div>

          </section>

          {/* ==================================
              PONTOS DE RETIRADA
              ================================== */}

          <section className="bloco-informacao">

            <h2>Pontos de retirada</h2>

            {pontosRetirada.length === 0 ? (

              <p>
                O produtor ainda não possui
                pontos de retirada disponíveis.
              </p>

            ) : (

              pontosRetirada.map((ponto, indice) => (

                <div
                  className="ponto-retirada"
                  key={ponto.id ?? indice}
                >

                  <h3>📍 {ponto.nome}</h3>

                  {ponto.endereco && (
                    <p>
                      <strong>Endereço:</strong>{" "}
                      {ponto.endereco}
                    </p>
                  )}

                  <p>
                    <strong>Horário:</strong>{" "}
                    {ponto.quando ||
                      "A confirmar"}
                  </p>

                  <p>
                    <strong>Modalidade:</strong>{" "}
                    {ponto.tipo ||
                      "Retirada presencial"}
                  </p>

                  {ponto.observacao && (
                    <p>
                      <strong>Observação:</strong>{" "}
                      {ponto.observacao}
                    </p>
                  )}

                </div>

              ))

            )}

          </section>

          {/* ==================================
              CATALOGO DO PRODUTOR
              ================================== */}

          <section className="bloco-informacao">

            <h2>Produtos no catálogo</h2>

            <p>
              Conheça os produtos oferecidos
              por este produtor rural.
            </p>

            <div
              style={{
                display: "grid",
                gap: "12px",
                marginBottom: "20px",
              }}
            >

              <label htmlFor="busca-produtor">
                Buscar produtos
              </label>

              <input
                id="busca-produtor"
                type="search"
                placeholder="Nome ou variedade..."
                value={busca}
                onChange={(e) =>
                  setBusca(e.target.value)
                }
              />

              <label htmlFor="ordenacao-produtor">
                Ordenar por
              </label>

              <select
                id="ordenacao-produtor"
                value={ordenacao}
                onChange={(e) =>
                  setOrdenacao(e.target.value)
                }
              >

                <option value="padrao">
                  Ordem padrão
                </option>

                <option value="nome">
                  Nome: A-Z
                </option>

                <option value="menor-preco">
                  Menor preço
                </option>

                <option value="maior-preco">
                  Maior preço
                </option>

              </select>

              <label className="filtro-safra">

                <input
                  type="checkbox"
                  checked={somenteDisponiveis}
                  onChange={(e) =>
                    setSomenteDisponiveis(
                      e.target.checked
                    )
                  }
                />

                Somente produtos disponíveis

              </label>

              <label className="filtro-safra">

                <input
                  type="checkbox"
                  checked={somenteSafra}
                  onChange={(e) =>
                    setSomenteSafra(
                      e.target.checked
                    )
                  }
                />

                Somente produtos na safra

              </label>

              <button
                type="button"
                className="botao-limpar"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>

            </div>

            {/* ATUALIZACAO DO CATALOGO */}

            {carregandoCatalogo && (
              <p role="status">
                Atualizando preços e estoque...
              </p>
            )}

            {erroCatalogo && (
              <p role="status">
                Não foi possível atualizar o
                catálogo geral. As informações
                do perfil podem estar incompletas.
              </p>
            )}

            <p
              className="contagem"
              aria-live="polite"
            >
              Exibindo {filtrados.length} de{" "}
              {produtos.length} produtos.
            </p>

            {/* LISTAGEM DE PRODUTOS */}

            {filtrados.length === 0 ? (

              <div className="estado-vazio">

                <span aria-hidden="true">🧺</span>

                <h3>Nenhum produto encontrado</h3>

                <p>
                  O produtor ainda não possui
                  produtos correspondentes aos filtros.
                </p>

                <button
                  type="button"
                  className="botao"
                  onClick={limparFiltros}
                >
                  Limpar filtros
                </button>

              </div>

            ) : (

              <div className="lista-produtor">

                {filtrados.map((produto) => (

                  <ItemProduto
                    key={produto.id}
                    produto={produto}
                  />

                ))}

              </div>

            )}

          </section>

          {/* ==================================
              NAVEGACAO E ATUALIZACAO
              ================================== */}

          <section className="bloco-informacao">

            <h2>Continue explorando</h2>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >

              <button
                type="button"
                className="botao"
                onClick={atualizar}
              >
                🔄 Atualizar informações
              </button>

              <Link
                className="botao"
                to="/catalogo"
              >
                🧺 Explorar catálogo
              </Link>

              <Link
                className="botao"
                to="/carrinho"
              >
                🛒 Meu carrinho
              </Link>

            </div>

          </section>

        </div>

      </article>

    </section>
  );
}

/* ==========================================
   10. ITEM DO CATALOGO DO PRODUTOR
   ========================================== */

function ItemProduto({ produto }) {

  const [fotoComErro, setFotoComErro] =
    useState(false);

  const disponivel =
    produtoDisponivel(produto);

  const estoque = Number(produto.estoque);

  const estoqueInformado =
    produto.estoque != null &&
    Number.isFinite(estoque) &&
    estoque >= 0;

  const preco = Number(produto.precoCentavos);

  const precoValido =
    produto.precoCentavos != null &&
    Number.isSafeInteger(preco) &&
    preco > 0;

  let textoDisponibilidade;

  if (!estoqueInformado) {
    textoDisponibilidade =
      "Consultar disponibilidade";
  } else if (estoque === 0) {
    textoDisponibilidade = "Esgotado";
  } else if (!disponivel) {
    textoDisponibilidade = "Venda suspensa";
  } else {
    textoDisponibilidade =
      `Estoque: ${estoque.toLocaleString("pt-BR")} ${produto.unidadeNome || ""}`;
  }

  return (

    <Link
      className="produto-link"
      to={`/produto/${encodeURIComponent(produto.id)}`}
    >

      {produto.foto && !fotoComErro ? (

        <img
          src={produto.foto}
          alt={produto.fotoAlt || produto.nome}
          loading="lazy"
          onError={() => setFotoComErro(true)}
          style={{
            width: "76px",
            height: "76px",
            objectFit: "cover",
            borderRadius: "10px",
          }}
        />

      ) : (

        <span
          aria-hidden="true"
          style={{ fontSize: "2rem" }}
        >
          🧺
        </span>

      )}

      <strong>{produto.nome}</strong>

      {produto.variedade && (
        <span>{produto.variedade}</span>
      )}

      {produto.categoriaNome && (
        <small>{produto.categoriaNome}</small>
      )}

      <strong style={{ color: "var(--paleta-texto-030)" }}>

        {precoValido
          ? formatarPreco(preco)
          : "Consultar preço"}

        {precoValido && produto.unidadeNome && (
          <small>
            {" / "}{produto.unidadeNome}
          </small>
        )}

      </strong>

      <small
        style={{
          color: disponivel
            ? "#397b45"
            : "#80501f",
        }}
      >
        {textoDisponibilidade}
      </small>

      {estaNaSafra(produto.safra) && (
        <small style={{ color: "var(--paleta-texto-030)" }}>
          🌿 Na safra
        </small>
      )}

      <span>Ver produto →</span>

    </Link>

  );
}

/* ==========================================
   FIM DO PERFIL PUBLICO DO PRODUTOR
   AGROFEIRA REACT - ETAPA 12.15.5
   ========================================== */
