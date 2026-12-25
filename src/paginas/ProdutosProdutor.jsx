
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO DE PRODUTOS DO PRODUTOR
   ETAPA 12.7
   Arquivo: src/paginas/ProdutosProdutor.jsx
   ========================================== */

import { useState, useMemo } from "react";

import {
  Link,
  Navigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* FUNCOES AUXILIARES */

function formatarValor(centavos = 0) {
  return (Number(centavos || 0) / 100)
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
}

function formatarQuantidade(valor) {
  return Number(valor || 0)
    .toLocaleString("pt-BR", {
      maximumFractionDigits: 6,
    });
}

function normalizarTexto(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterStatus(produto) {

  if (produto.ativo === false) {
    return "inativo";
  }

  if (produto.disponivel === false) {
    return "indisponivel";
  }

  if (Number(produto.estoque) === 0) {
    return "esgotado";
  }

  if (
    Number(produto.estoque) <=
    Number(produto.estoqueMinimo ?? 5)
  ) {
    return "estoque-baixo";
  }

  return "disponivel";
}

const STATUS = {
  disponivel: "Disponível",
  indisponivel: "Indisponível",
  esgotado: "Esgotado",
  "estoque-baixo": "Estoque baixo",
  inativo: "Inativo",
};

/* ==========================================
   IMAGEM DO PRODUTO
   ========================================== */

function ImagemProduto({ produto }) {

  const [erroImagem, setErroImagem] =
    useState(false);

  if (!produto.foto || erroImagem) {

    return (
      <div
        className="produtor-produto-sem-foto"
        aria-label="Produto sem imagem"
      >
        🌱
      </div>
    );

  }

  return (
    <img
      className="produtor-produto-imagem"
      src={produto.foto}
      alt={produto.fotoAlt || produto.nome}
      loading="lazy"
      onError={() => setErroImagem(true)}
    />
  );
}

/* ==========================================
   CARTAO INDIVIDUAL DO PRODUTO
   ========================================== */

function CartaoGerenciamento({
  produto,
  onDisponibilidade,
  onDesativar,
  onReativar,
}) {

  const status = obterStatus(produto);

  const ativo = produto.ativo !== false;

  const disponivel =
    produto.disponivel !== false;

  return (
    <article
      className={
        "produtor-produto-cartao " +
        (!ativo ? "produtor-produto-inativo" : "")
      }
    >

      <div className="produtor-produto-foto">

        <ImagemProduto
          key={produto.foto || "sem-foto"}
          produto={produto}
        />

        <span
          className={
            `produtor-status status-${status}`
          }
        >
          {STATUS[status]}
        </span>

      </div>

      <div className="produtor-produto-conteudo">

        <span className="produtor-produto-categoria">

          {produto.categoriaNome ||
            produto.categoria ||
            "Sem categoria"}

        </span>

        <h3>{produto.nome}</h3>

        {produto.variedade && (

          <p className="produtor-produto-variedade">
            {produto.variedade}
          </p>

        )}

        <div className="produtor-produto-preco">

          <strong>
            {formatarValor(produto.precoCentavos)}
          </strong>

          <small>
            / {produto.unidadeNome}
          </small>

        </div>

        <div className="produtor-produto-estoque">

          <div>

            <span>Estoque atual</span>

            <strong>

              {formatarQuantidade(produto.estoque)}

              {" "}

              {produto.unidadeNome}

            </strong>

          </div>

          <div>

            <span>Estoque mínimo</span>

            <strong>

              {formatarQuantidade(
                produto.estoqueMinimo ?? 5
              )}

            </strong>

          </div>

        </div>

        {produto.descricao && (

          <p className="produtor-produto-descricao">

            {produto.descricao.length > 100
              ? produto.descricao.slice(0, 100) + "..."
              : produto.descricao}

          </p>

        )}

        <div className="produtor-produto-acoes">

          <Link
            className="produtor-botao-primario"
            to={
              "/painel-produtor/produtos/" +
              encodeURIComponent(produto.id) +
              "/editar"
            }
          >
            ✏️ Editar produto
          </Link>

          {ativo ? (

            <>

              <button
                type="button"
                className="produtor-botao-secundario"
                onClick={() =>
                  onDisponibilidade(
                    produto,
                    !disponivel
                  )
                }
              >

                {disponivel
                  ? "⏸️ Pausar vendas"
                  : "▶️ Liberar vendas"}

              </button>

              <button
                type="button"
                className="produtor-botao-perigo"
                onClick={() => onDesativar(produto)}
              >
                Desativar
              </button>

            </>

          ) : (

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={() => onReativar(produto)}
            >
              ♻️ Reativar produto
            </button>

          )}

        </div>

      </div>

    </article>
  );
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function ProdutosProdutor() {

  const {
    produtor,
    autenticado,
  } = useProdutor();

  if (!autenticado || !produtor) {

    return (
      <Navigate
        to="/login-produtor"
        replace
      />
    );

  }

  return (
    <GerenciamentoProdutos
      key={produtor.id}
      produtor={produtor}
    />
  );
}

/* ==========================================
   GERENCIAMENTO INDIVIDUAL
   ========================================== */

function GerenciamentoProdutos({ produtor }) {

  const {
    produtos,
    indicadores,
    alterarDisponibilidade,
    removerProduto,
    reativarProduto,
    erro: erroContexto,
  } = useProdutor();

  const [busca, setBusca] = useState("");

  const [categoria, setCategoria] =
    useState("todas");

  const [status, setStatus] =
    useState("todos");

  const [ordenacao, setOrdenacao] =
    useState("recentes");

  const [visualizacao, setVisualizacao] =
    useState("cartoes");

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  /* CATEGORIAS DISPONIVEIS */

  const categorias = useMemo(() => {

    const registros = new Map();

    produtos.forEach((produto) => {

      const id = String(
        produto.categoria ?? ""
      );

      if (!id) return;

      registros.set(
        id,
        produto.categoriaNome || id
      );

    });

    return Array.from(registros.entries())
      .map(([id, nome]) => ({
        id,
        nome,
      }))
      .sort((a, b) =>
        a.nome.localeCompare(b.nome, "pt-BR")
      );

  }, [produtos]);

  /* FILTRAR E ORDENAR */

  const produtosFiltrados = useMemo(() => {

    const termo = normalizarTexto(busca);

    const lista = produtos.filter((produto) => {

      const texto = normalizarTexto([

        produto.nome,
        produto.variedade,
        produto.categoriaNome,
        produto.categoria,
        produto.descricao,
        produto.unidadeNome,

      ].join(" "));

      const correspondeBusca =
        !termo || texto.includes(termo);

      const correspondeCategoria =
        categoria === "todas" ||
        String(produto.categoria) === categoria;

      let correspondeStatus = true;

      if (status === "ativos") {

        correspondeStatus =
          produto.ativo !== false;

      } else if (status === "disponivel") {

        correspondeStatus =
          produto.ativo !== false &&
          produto.disponivel !== false &&
          Number(produto.estoque) > 0;

      } else if (status === "estoque-baixo") {

        correspondeStatus =
          produto.ativo !== false &&
          Number(produto.estoque) > 0 &&
          Number(produto.estoque) <=
            Number(produto.estoqueMinimo ?? 5);

      } else if (status === "esgotado") {

        correspondeStatus =
          produto.ativo !== false &&
          Number(produto.estoque) === 0;

      } else if (status !== "todos") {

        correspondeStatus =
          obterStatus(produto) === status;

      }

      return (
        correspondeBusca &&
        correspondeCategoria &&
        correspondeStatus
      );

    });

    lista.sort((a, b) => {

      switch (ordenacao) {

        case "nome":

          return String(a.nome).localeCompare(
            String(b.nome),
            "pt-BR"
          );

        case "menor-preco":

          return (
            Number(a.precoCentavos) -
            Number(b.precoCentavos)
          );

        case "maior-preco":

          return (
            Number(b.precoCentavos) -
            Number(a.precoCentavos)
          );

        case "menor-estoque":

          return (
            Number(a.estoque) -
            Number(b.estoque)
          );

        case "maior-estoque":

          return (
            Number(b.estoque) -
            Number(a.estoque)
          );

        case "antigos":

          return (
            new Date(a.criadoEm).getTime() -
            new Date(b.criadoEm).getTime()
          );

        default:

          return (
            new Date(b.criadoEm).getTime() -
            new Date(a.criadoEm).getTime()
          );

      }

    });

    return lista;

  }, [
    produtos,
    busca,
    categoria,
    status,
    ordenacao,
  ]);

  /* VALOR ESTIMADO DO ESTOQUE */

  const valorEstoque = useMemo(() => {

    return produtos
      .filter(
        (produto) => produto.ativo !== false
      )
      .reduce(
        (total, produto) =>
          total + Math.round(
            Number(produto.precoCentavos || 0) *
            Number(produto.estoque || 0)
          ),
        0
      );

  }, [produtos]);

  /* EXIBIR RESULTADO DAS OPERACOES */

  function exibirResultado(resultado) {

    setErro("");
    setMensagem("");

    if (resultado.sucesso) {

      setMensagem(resultado.mensagem);

    } else {

      setErro(
        resultado.mensagem ||
        "Não foi possível realizar a operação."
      );

    }

  }

  /* PAUSAR OU LIBERAR VENDAS */

  function mudarDisponibilidade(
    produto,
    disponivel
  ) {

    const resultado = alterarDisponibilidade(
      produto.id,
      disponivel
    );

    exibirResultado(resultado);
  }

  /* DESATIVAR PRODUTO */

  function desativarProduto(produto) {

    const confirmar = window.confirm(
      `Deseja desativar "${produto.nome}"?\n\n` +
      "O cadastro será preservado e poderá " +
      "ser reativado posteriormente."
    );

    if (!confirmar) return;

    const resultado = removerProduto(
      produto.id
    );

    exibirResultado(resultado);
  }

  /* REATIVAR PRODUTO */

  function ativarProduto(produto) {

    const confirmar = window.confirm(
      `Deseja reativar "${produto.nome}"?`
    );

    if (!confirmar) return;

    const resultado = reativarProduto(
      produto.id
    );

    exibirResultado(resultado);
  }

  /* LIMPAR FILTROS */

  function limparFiltros() {

    setBusca("");
    setCategoria("todas");
    setStatus("todos");
    setOrdenacao("recentes");
  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section className="pagina-produtor">

      <div className="produtor-gerenciamento">

        {/* CABECALHO */}

        <header className="produtor-painel-cabecalho">

          <div>

            <Link
              to="/painel-produtor"
              className="produtor-voltar"
            >
              ← Voltar ao dashboard
            </Link>

            <span className="produtor-painel-etiqueta">

              GERENCIAMENTO DA PROPRIEDADE

            </span>

            <h1>🥬 Meus produtos</h1>

            <p>

              Gerencie os produtos de{" "}

              <strong>
                {produtor.propriedade}
              </strong>.

            </p>

          </div>

          <Link
            to="/painel-produtor/produtos/novo"
            className="produtor-botao-primario"
          >
            ➕ Cadastrar produto
          </Link>

        </header>

        {/* MENSAGENS */}

        {(erro || erroContexto) && (

          <div
            className="produtor-mensagem-erro"
            role="alert"
          >
            ⚠️ {erro || erroContexto}
          </div>

        )}

        {mensagem && (

          <div
            className="produtor-mensagem"
            role="status"
          >

            <span>✓ {mensagem}</span>

            <button
              type="button"
              onClick={() => setMensagem("")}
              aria-label="Fechar mensagem"
            >
              ×
            </button>

          </div>

        )}

        {/* INDICADORES */}

        <section className="produtor-indicadores">

          {[
            {
              icone: "🥬",
              titulo: "Total de produtos",
              valor: indicadores.totalProdutos,
            },
            {
              icone: "✅",
              titulo: "Produtos ativos",
              valor: indicadores.produtosAtivos,
            },
            {
              icone: "🛒",
              titulo: "Disponíveis",
              valor: indicadores.produtosDisponiveis,
            },
            {
              icone: "⚠️",
              titulo: "Estoque baixo",
              valor: indicadores.estoqueBaixo,
            },
            {
              icone: "📦",
              titulo: "Esgotados",
              valor: indicadores.produtosEsgotados,
            },
            {
              icone: "⏸️",
              titulo: "Inativos",
              valor: indicadores.produtosInativos,
            },
            {
              icone: "💰",
              titulo: "Valor estimado do estoque",
              valor: formatarValor(valorEstoque),
            },
          ].map((item) => (

            <article
              key={item.titulo}
              className="produtor-indicador"
            >

              <div className="produtor-indicador-icone">
                {item.icone}
              </div>

              <div className="produtor-indicador-info">

                <span>{item.titulo}</span>

                <strong>{item.valor}</strong>

              </div>

            </article>

          ))}

        </section>

        {/* FILTROS */}

        <section className="produtor-painel-cartao">

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>🔎 Localizar produtos</h2>

              <p>
                Utilize a pesquisa e os filtros
                para encontrar seus produtos.
              </p>

            </div>

          </div>

          <div className="produtor-filtros">

            <div className="produtor-campo">

              <label htmlFor="busca-produto">
                Pesquisar
              </label>

              <input
                id="busca-produto"
                type="search"
                placeholder="Nome, variedade ou categoria..."
                value={busca}
                onChange={(evento) =>
                  setBusca(evento.target.value)
                }
              />

            </div>

            <div className="produtor-campo">

              <label htmlFor="categoria-produto">
                Categoria
              </label>

              <select
                id="categoria-produto"
                value={categoria}
                onChange={(evento) =>
                  setCategoria(evento.target.value)
                }
              >

                <option value="todas">
                  Todas as categorias
                </option>

                {categorias.map((item) => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.nome}
                  </option>

                ))}

              </select>

            </div>

            <div className="produtor-campo">

              <label htmlFor="status-produto">
                Situação
              </label>

              <select
                id="status-produto"
                value={status}
                onChange={(evento) =>
                  setStatus(evento.target.value)
                }
              >

                <option value="todos">
                  Todas as situações
                </option>

                <option value="ativos">
                  Ativos
                </option>

                <option value="disponivel">
                  Disponíveis
                </option>

                <option value="indisponivel">
                  Indisponíveis
                </option>

                <option value="estoque-baixo">
                  Estoque baixo
                </option>

                <option value="esgotado">
                  Esgotados
                </option>

                <option value="inativo">
                  Inativos
                </option>

              </select>

            </div>

            <div className="produtor-campo">

              <label htmlFor="ordenacao-produto">
                Ordenar por
              </label>

              <select
                id="ordenacao-produto"
                value={ordenacao}
                onChange={(evento) =>
                  setOrdenacao(evento.target.value)
                }
              >

                <option value="recentes">
                  Mais recentes
                </option>

                <option value="antigos">
                  Mais antigos
                </option>

                <option value="nome">
                  Nome de A a Z
                </option>

                <option value="menor-preco">
                  Menor preço
                </option>

                <option value="maior-preco">
                  Maior preço
                </option>

                <option value="menor-estoque">
                  Menor estoque
                </option>

                <option value="maior-estoque">
                  Maior estoque
                </option>

              </select>

            </div>

          </div>

          <div className="produtor-filtros-acoes">

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>

            <div className="produtor-visualizacao">

              <button
                type="button"
                className={
                  visualizacao === "cartoes"
                    ? "visualizacao-ativa"
                    : ""
                }
                aria-pressed={
                  visualizacao === "cartoes"
                }
                onClick={() =>
                  setVisualizacao("cartoes")
                }
              >
                ▦ Cartões
              </button>

              <button
                type="button"
                className={
                  visualizacao === "tabela"
                    ? "visualizacao-ativa"
                    : ""
                }
                aria-pressed={
                  visualizacao === "tabela"
                }
                onClick={() =>
                  setVisualizacao("tabela")
                }
              >
                ☷ Tabela
              </button>

            </div>

          </div>

        </section>

        {/* RESULTADOS */}

        <div
          className="produtor-resultados"
          role="status"
        >

          <strong>

            {produtosFiltrados.length}

            {" de "}

            {produtos.length}

            {" produtos encontrados"}

          </strong>

        </div>

        {/* ESTADO VAZIO */}

        {produtosFiltrados.length === 0 ? (

          <section className="produtor-painel-cartao">

            <div className="produtor-estado-vazio">

              <span>
                {produtos.length === 0 ? "🌱" : "🔎"}
              </span>

              <h2>

                {produtos.length === 0
                  ? "Nenhum produto cadastrado"
                  : "Nenhum produto encontrado"}

              </h2>

              <p>

                {produtos.length === 0
                  ? "Cadastre o primeiro produto da sua propriedade."
                  : "Altere os filtros ou tente outra pesquisa."}

              </p>

              {produtos.length === 0 ? (

                <Link
                  to="/painel-produtor/produtos/novo"
                  className="produtor-botao-primario"
                >
                  ➕ Cadastrar primeiro produto
                </Link>

              ) : (

                <button
                  type="button"
                  className="produtor-botao-secundario"
                  onClick={limparFiltros}
                >
                  Limpar filtros
                </button>

              )}

            </div>

          </section>

        ) : visualizacao === "cartoes" ? (

          /* VISUALIZACAO EM CARTOES */

          <div className="produtor-produtos-grid">

            {produtosFiltrados.map((produto) => (

              <CartaoGerenciamento
                key={produto.id}
                produto={produto}
                onDisponibilidade={
                  mudarDisponibilidade
                }
                onDesativar={desativarProduto}
                onReativar={ativarProduto}
              />

            ))}

          </div>

        ) : (

          /* VISUALIZACAO EM TABELA */

          <section className="produtor-painel-cartao">

            <div className="produtor-tabela-scroll">

              <table className="produtor-tabela">

                <thead>

                  <tr>

                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Preço</th>
                    <th>Estoque</th>
                    <th>Situação</th>
                    <th>Ações</th>

                  </tr>

                </thead>

                <tbody>

                  {produtosFiltrados.map((produto) => {

                    const situacao =
                      obterStatus(produto);

                    const ativo =
                      produto.ativo !== false;

                    return (

                      <tr key={produto.id}>

                        <td>

                          <div className="produtor-tabela-produto">

                            <ImagemProduto
                              key={produto.foto || "sem-foto"}
                              produto={produto}
                            />

                            <div>

                              <strong>
                                {produto.nome}
                              </strong>

                              <small>
                                {produto.variedade}
                              </small>

                            </div>

                          </div>

                        </td>

                        <td>

                          {produto.categoriaNome ||
                            produto.categoria}

                        </td>

                        <td>

                          <strong>

                            {formatarValor(
                              produto.precoCentavos
                            )}

                          </strong>

                          <small>
                            {" / "}
                            {produto.unidadeNome}
                          </small>

                        </td>

                        <td>

                          {formatarQuantidade(
                            produto.estoque
                          )}

                          {" "}

                          {produto.unidadeNome}

                        </td>

                        <td>

                          <span
                            className={
                              `produtor-status status-${situacao}`
                            }
                          >
                            {STATUS[situacao]}
                          </span>

                        </td>

                        <td>

                          <div className="produtor-tabela-acoes">

                            <Link
                              to={
                                "/painel-produtor/produtos/" +
                                encodeURIComponent(produto.id) +
                                "/editar"
                              }
                            >
                              ✏️ Editar
                            </Link>

                            {ativo ? (

                              <>

                                <button
                                  type="button"
                                  onClick={() =>
                                    mudarDisponibilidade(
                                      produto,
                                      produto.disponivel === false
                                    )
                                  }
                                >

                                  {produto.disponivel === false
                                    ? "Liberar"
                                    : "Pausar"}

                                </button>

                                <button
                                  type="button"
                                  className="produtor-botao-perigo"
                                  onClick={() =>
                                    desativarProduto(produto)
                                  }
                                >
                                  Desativar
                                </button>

                              </>

                            ) : (

                              <button
                                type="button"
                                onClick={() =>
                                  ativarProduto(produto)
                                }
                              >
                                Reativar
                              </button>

                            )}

                          </div>

                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

          </section>

        )}

        {/* NAVEGACAO COMPLEMENTAR */}

        <section className="produtor-painel-cartao">

          <h2>Outras ferramentas</h2>

          <div className="produtor-atalhos">

            <Link
              to="/painel-produtor/estoque"
              className="produtor-atalho"
            >

              <span>📦</span>

              <strong>Controle de estoque</strong>

              <small>
                Gerenciar entradas e saídas
              </small>

            </Link>

            <Link
              to="/painel-produtor/pedidos"
              className="produtor-atalho"
            >

              <span>📋</span>

              <strong>Pedidos recebidos</strong>

              <small>
                Acompanhar pedidos
              </small>

            </Link>

            <Link
              to="/painel-produtor"
              className="produtor-atalho"
            >

              <span>📊</span>

              <strong>Dashboard</strong>

              <small>
                Indicadores da propriedade
              </small>

            </Link>

          </div>

        </section>

        {/* AVISO */}

        <section className="produtor-aviso">

          <strong>
            🌱 Informações do gerenciamento
          </strong>

          <p>
            Os produtos desativados permanecem
            armazenados para preservar seus registros.
            Produtos pausados podem ser liberados
            novamente.
          </p>

          <p>
            O valor estimado do estoque corresponde
            ao preço de venda multiplicado pela
            quantidade dos produtos ativos.
            Não representa lucro ou receita recebida.
          </p>

          <p>
            Ambiente acadêmico com armazenamento local
            e operações comerciais simuladas.
          </p>

        </section>

        <footer className="produtor-painel-rodape">

          <strong>AgroFeira</strong>

          <p>
            Gerenciamento da agricultura familiar.
          </p>

          <small>Paragominas — Pará</small>

        </footer>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO GERENCIAMENTO DE PRODUTOS
   AGROFEIRA REACT - ETAPA 12.7
   ========================================== */
