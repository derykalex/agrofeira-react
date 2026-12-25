
/* ==========================================
   AGROFEIRA REACT
   CONTROLE DE ESTOQUE DO PRODUTOR
   ETAPA 12.9
   Arquivo: src/paginas/EstoqueProdutor.jsx
   ========================================== */

import { useState, useMemo } from "react";

import {
  Link,
  Navigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* ==========================================
   FUNCOES AUXILIARES
   ========================================== */

function formatarValor(centavos = 0) {
  return (Number(centavos || 0) / 100)
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
}

function formatarQuantidade(valor = 0) {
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

function converterQuantidade(valor) {

  const texto = String(valor ?? "")
    .trim()
    .replace(",", ".");

  if (!/^\d+(\.\d{1,6})?$/.test(texto)) {
    return NaN;
  }

  return Number(texto);
}

function arredondarQuantidade(valor) {
  return Number(Number(valor).toFixed(6));
}

function obterSituacao(produto) {

  if (produto.ativo === false) {
    return "inativo";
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

  return "normal";
}

const SITUACOES = {
  normal: "Estoque normal",
  "estoque-baixo": "Estoque baixo",
  esgotado: "Esgotado",
  inativo: "Inativo",
};

/* ==========================================
   COMPONENTE DE INDICADORES
   ========================================== */

function Indicador({
  icone,
  titulo,
  valor,
  descricao,
}) {

  return (
    <article className="produtor-indicador">

      <div className="produtor-indicador-icone">
        {icone}
      </div>

      <div className="produtor-indicador-info">

        <span>{titulo}</span>

        <strong>{valor}</strong>

        <small>{descricao}</small>

      </div>

    </article>
  );
}

/* ==========================================
   BARRA VISUAL DO ESTOQUE
   ========================================== */

function BarraEstoque({ produto }) {

  const estoque = Number(
    produto.estoque || 0
  );

  const minimo = Number(
    produto.estoqueMinimo ?? 5
  );

  const referencia = Math.max(
    minimo * 3,
    estoque,
    1
  );

  const percentual = Math.min(
    100,
    Math.max(0, estoque / referencia * 100)
  );

  const situacao = obterSituacao(produto);

  const cores = {
    normal: "#397b45",
    "estoque-baixo": "#d4a447",
    esgotado: "#c65a5a",
    inativo: "#9ca3af",
  };

  return (
    <div className="produtor-estoque-barra">

      <div
        style={{
          height: "9px",
          background: "var(--paleta-fundo-132)",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >

        <div
          style={{
            width: `${percentual}%`,
            height: "100%",
            background: cores[situacao],
            borderRadius: "10px",
            transition: "width 0.3s ease",
          }}
        />

      </div>

      <small>

        {formatarQuantidade(estoque)}

        {" / referência de "}

        {formatarQuantidade(referencia)}

        {" "}

        {produto.unidadeNome}

      </small>

    </div>
  );
}

/* ==========================================
   PROTECAO DA PAGINA
   ========================================== */

export default function EstoqueProdutor() {

  const {
    autenticado,
    produtor,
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
    <GerenciamentoEstoque
      key={produtor.id}
      produtor={produtor}
    />
  );
}

/* ==========================================
   GERENCIAMENTO INDIVIDUAL
   ========================================== */

function GerenciamentoEstoque({ produtor }) {

  const {
    produtos,
    indicadores,
    atualizarEstoque,
    movimentarEstoque,
    atualizarProduto,
    erro: erroContexto,
  } = useProdutor();

  const [busca, setBusca] =
    useState("");

  const [filtro, setFiltro] =
    useState("ativos");

  const [ordenacao, setOrdenacao] =
    useState("menor-estoque");

  const [produtoSelecionadoId, setProdutoSelecionadoId] =
    useState("");

  const [operacao, setOperacao] =
    useState("entrada");

  const [quantidade, setQuantidade] =
    useState("");

  const [novoMinimo, setNovoMinimo] =
    useState("");

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  /* MOVIMENTACOES DA SESSAO ATUAL */

  const [movimentacoes, setMovimentacoes] =
    useState([]);

  /* PRODUTOS ATIVOS */

  const produtosAtivos = useMemo(() => {

    return produtos.filter(
      (produto) => produto.ativo !== false
    );

  }, [produtos]);

  /* PRODUTO SELECIONADO */

  const produtoSelecionado =
    produtosAtivos.find(
      (produto) =>
        String(produto.id) ===
        produtoSelecionadoId
    ) || null;

  /* VALOR ESTIMADO DO ESTOQUE */

  const valorEstoque = useMemo(() => {

    return produtosAtivos.reduce(
      (total, produto) =>

        total + Math.round(
          Number(produto.precoCentavos || 0) *
          Number(produto.estoque || 0)
        ),

      0
    );

  }, [produtosAtivos]);

  /* ALERTAS DE ESTOQUE */

  const alertas = useMemo(() => {

    return produtosAtivos
      .filter(
        (produto) =>
          Number(produto.estoque) <=
          Number(produto.estoqueMinimo ?? 5)
      )
      .sort(
        (a, b) =>
          Number(a.estoque) -
          Number(b.estoque)
      );

  }, [produtosAtivos]);

  /* ========================================
     FILTRAR E ORDENAR PRODUTOS
     ======================================== */

  const produtosFiltrados = useMemo(() => {

    const termo = normalizarTexto(busca);

    const lista = produtos.filter((produto) => {

      const texto = normalizarTexto([
        produto.nome,
        produto.variedade,
        produto.categoriaNome,
        produto.unidadeNome,
      ].join(" "));

      const correspondeBusca =
        !termo || texto.includes(termo);

      let correspondeFiltro = true;

      if (filtro === "ativos") {

        correspondeFiltro =
          produto.ativo !== false;

      } else if (filtro !== "todos") {

        correspondeFiltro =
          obterSituacao(produto) === filtro;

      }

      return (
        correspondeBusca &&
        correspondeFiltro
      );

    });

    lista.sort((a, b) => {

      switch (ordenacao) {

        case "nome":

          return String(a.nome).localeCompare(
            String(b.nome),
            "pt-BR"
          );

        case "maior-estoque":

          return (
            Number(b.estoque) -
            Number(a.estoque)
          );

        case "maior-valor":

          return (
            Number(b.precoCentavos) *
            Number(b.estoque)
          ) - (
            Number(a.precoCentavos) *
            Number(a.estoque)
          );

        default:

          return (
            Number(a.estoque) -
            Number(b.estoque)
          );

      }

    });

    return lista;

  }, [
    produtos,
    busca,
    filtro,
    ordenacao,
  ]);

  /* ========================================
     PREVIA DA MOVIMENTACAO
     ======================================== */

  const quantidadeNumerica =
    converterQuantidade(quantidade);

  const estoqueAtual = Number(
    produtoSelecionado?.estoque ?? 0
  );

  let estoquePrevisto = estoqueAtual;

  if (
    produtoSelecionado &&
    Number.isFinite(quantidadeNumerica)
  ) {

    if (operacao === "entrada") {

      estoquePrevisto =
        estoqueAtual + quantidadeNumerica;

    } else if (operacao === "saida") {

      estoquePrevisto =
        estoqueAtual - quantidadeNumerica;

    } else if (operacao === "ajuste") {

      estoquePrevisto =
        quantidadeNumerica;

    }

  }

  estoquePrevisto =
    arredondarQuantidade(estoquePrevisto);

  /* ========================================
     SELECIONAR PRODUTO
     ======================================== */

  function selecionarProduto(
    id,
    tipo = "entrada"
  ) {

    const produto = produtosAtivos.find(
      (item) => String(item.id) === String(id)
    );

    setProdutoSelecionadoId(String(id));

    setOperacao(tipo);

    setQuantidade("");

    setNovoMinimo(
      produto
        ? String(produto.estoqueMinimo ?? 5)
        : ""
    );

    setErro("");
    setMensagem("");
  }

  function abrirMovimentacao(produto, tipo) {

    selecionarProduto(produto.id, tipo);

    document
      .getElementById("movimentacao-estoque")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  /* ========================================
     REGISTRAR MOVIMENTACAO
     ======================================== */

  function registrarMovimentacao(evento) {

    evento.preventDefault();

    if (processando || erroContexto) return;

    setErro("");
    setMensagem("");

    if (!produtoSelecionado) {

      setErro("Selecione um produto ativo.");

      return;
    }

    const valor =
      converterQuantidade(quantidade);

    if (!Number.isFinite(valor) || valor < 0) {

      setErro("Informe uma quantidade válida.");

      return;
    }

    if (
      operacao !== "ajuste" &&
      valor <= 0
    ) {

      setErro(
        "A quantidade deve ser maior que zero."
      );

      return;
    }

    const passo = Number(
      produtoSelecionado.unidadeDetalhe?.passo ?? 1
    );

    const fracionavel = Boolean(
      produtoSelecionado.unidadeDetalhe?.fracionavel
    );

    if (!Number.isFinite(passo) || passo <= 0) {

      setErro(
        "O intervalo de venda do produto é inválido."
      );

      return;
    }

    if (
      !fracionavel &&
      !Number.isInteger(valor)
    ) {

      setErro(
        "Este produto aceita somente quantidades inteiras."
      );

      return;
    }

    if (
      Math.abs(
        valor / passo -
        Math.round(valor / passo)
      ) > 0.000001
    ) {

      setErro(
        `A quantidade deve respeitar o intervalo de ${passo}.`
      );

      return;
    }

    const anterior = Number(
      produtoSelecionado.estoque
    );

    let posterior = anterior;

    if (operacao === "entrada") {
      posterior = anterior + valor;
    }

    if (operacao === "saida") {
      posterior = anterior - valor;
    }

    if (operacao === "ajuste") {
      posterior = valor;
    }

    posterior =
      arredondarQuantidade(posterior);

    if (
      !Number.isFinite(posterior) ||
      posterior < 0
    ) {

      setErro(
        "A operação produziria um estoque inválido ou negativo."
      );

      return;
    }

    if (posterior === anterior) {

      setErro(
        "A operação não altera o estoque atual."
      );

      return;
    }

    const confirmar = window.confirm(

      `Produto: ${produtoSelecionado.nome}\n` +

      `Estoque atual: ${formatarQuantidade(anterior)}\n` +

      `Novo estoque: ${formatarQuantidade(posterior)}\n\n` +

      "Confirma a movimentação?"

    );

    if (!confirmar) return;

    setProcessando(true);

    try {

      let resultado;

      if (operacao === "entrada") {

        resultado = movimentarEstoque(
          produtoSelecionado.id,
          valor
        );

      } else if (operacao === "saida") {

        resultado = movimentarEstoque(
          produtoSelecionado.id,
          -valor
        );

      } else {

        resultado = atualizarEstoque(
          produtoSelecionado.id,
          posterior
        );

      }

      if (!resultado.sucesso) {

        setErro(
          resultado.mensagem ||
          "Não foi possível atualizar o estoque."
        );

        return;
      }

      const registro = {

        id: crypto.randomUUID(),

        produtoId: produtoSelecionado.id,

        produtoNome: produtoSelecionado.nome,

        unidade: produtoSelecionado.unidadeNome,

        tipo: operacao,

        quantidade: valor,

        anterior,

        posterior,

        data: new Date().toISOString(),

      };

      setMovimentacoes((registros) => [
        registro,
        ...registros,
      ]);

      setMensagem(
        `Estoque de ${produtoSelecionado.nome} ` +
        "atualizado com sucesso."
      );

      setQuantidade("");

    } catch (error) {

      console.error(error);

      setErro(
        "Ocorreu um erro ao registrar a movimentação."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* ========================================
     ATUALIZAR ESTOQUE MINIMO
     ======================================== */

  function salvarEstoqueMinimo() {

    if (processando || erroContexto) return;

    setErro("");
    setMensagem("");

    if (!produtoSelecionado) {

      setErro("Selecione um produto.");

      return;
    }

    const minimo =
      converterQuantidade(novoMinimo);

    if (!Number.isFinite(minimo) || minimo < 0) {

      setErro(
        "Informe um estoque mínimo válido."
      );

      return;
    }

    const fracionavel = Boolean(
      produtoSelecionado.unidadeDetalhe?.fracionavel
    );

    if (
      !fracionavel &&
      !Number.isInteger(minimo)
    ) {

      setErro(
        "O estoque mínimo deve ser inteiro para este produto."
      );

      return;
    }

    const resultado = atualizarProduto(
      produtoSelecionado.id,
      {
        estoqueMinimo: minimo,
      }
    );

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return;
    }

    setMensagem(
      "Estoque mínimo atualizado com sucesso."
    );
  }

  /* ========================================
     LIMPAR FILTROS
     ======================================== */

  function limparFiltros() {

    setBusca("");
    setFiltro("ativos");
    setOrdenacao("menor-estoque");
  }

  /* ========================================
     EXPORTAR MOVIMENTACOES DA SESSAO
     ======================================== */

  function exportarMovimentacoes() {

    if (movimentacoes.length === 0) {

      setErro(
        "Nenhuma movimentação disponível para exportação."
      );

      return;
    }

    function escaparCSV(valor) {

      let texto = String(valor ?? "");

      // Evita interpretar textos como formulas.
      if (/^\s*[=+\-@\t\r]/.test(texto)) {
        texto = "'" + texto;
      }

      return (
        '"' +
        texto.replace(/"/g, '""') +
        '"'
      );
    }

    const cabecalho = [

      "Data",
      "Produto",
      "Operacao",
      "Quantidade",
      "Estoque anterior",
      "Estoque posterior",
      "Unidade",

    ];

    const linhas = movimentacoes.map(
      (registro) => [

        new Date(registro.data)
          .toLocaleString("pt-BR"),

        registro.produtoNome,

        registro.tipo,

        formatarQuantidade(
          registro.quantidade
        ),

        formatarQuantidade(
          registro.anterior
        ),

        formatarQuantidade(
          registro.posterior
        ),

        registro.unidade,

      ]
    );

    const csv = [
      cabecalho,
      ...linhas,
    ]
      .map(
        (linha) =>
          linha.map(escaparCSV).join(";")
      )
      .join("\r\n");

    const arquivo = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url =
      URL.createObjectURL(arquivo);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "agrofeira-movimentacoes-estoque.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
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

            <h1>📦 Controle de estoque</h1>

            <p>

              Gerencie as quantidades dos produtos de{" "}

              <strong>
                {produtor.propriedade}
              </strong>.

            </p>

          </div>

          <Link
            to="/painel-produtor/produtos/novo"
            className="produtor-botao-primario"
          >
            ➕ Novo produto
          </Link>

        </header>

        {/* INDICADORES */}

        <section className="produtor-indicadores">

          <Indicador
            icone="🥬"
            titulo="Produtos ativos"
            valor={indicadores.produtosAtivos}
            descricao="Produtos em gerenciamento"
          />

          <Indicador
            icone="✅"
            titulo="Disponíveis"
            valor={indicadores.produtosDisponiveis}
            descricao="Ativos e liberados para venda"
          />

          <Indicador
            icone="⚠️"
            titulo="Estoque baixo"
            valor={indicadores.estoqueBaixo}
            descricao="Precisam de reposição"
          />

          <Indicador
            icone="📦"
            titulo="Esgotados"
            valor={indicadores.produtosEsgotados}
            descricao="Sem quantidade disponível"
          />

          <Indicador
            icone="💰"
            titulo="Valor estimado"
            valor={formatarValor(valorEstoque)}
            descricao="Valor de venda do estoque ativo"
          />

          <Indicador
            icone="🔄"
            titulo="Movimentações"
            valor={movimentacoes.length}
            descricao="Registradas nesta sessão da página"
          />

        </section>

        {/* ALERTAS */}

        <section className="produtor-painel-cartao">

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>⚠️ Alertas de reposição</h2>

              <p>
                Produtos com estoque baixo ou esgotado.
              </p>

            </div>

            <strong>
              {alertas.length} alertas
            </strong>

          </div>

          {alertas.length === 0 ? (

            <div className="produtor-estado-vazio">

              <span>✅</span>

              <h3>Nenhum alerta de estoque</h3>

              <p>

                {produtosAtivos.length === 0
                  ? "Cadastre produtos para acompanhar o estoque."
                  : "Os produtos ativos estão acima do limite mínimo."}

              </p>

            </div>

          ) : (

            <div className="produtor-alertas-lista">

              {alertas.map((produto) => (

                <article
                  key={produto.id}
                  className="produtor-alerta-item"
                >

                  <div>

                    <strong>{produto.nome}</strong>

                    <p>

                      Atual:{" "}

                      {formatarQuantidade(
                        produto.estoque
                      )}

                      {" "}

                      {produto.unidadeNome}

                    </p>

                    <small>

                      Mínimo:{" "}

                      {formatarQuantidade(
                        produto.estoqueMinimo ?? 5
                      )}

                    </small>

                  </div>

                  <span
                    className={
                      `produtor-status status-${obterSituacao(produto)}`
                    }
                  >

                    {SITUACOES[
                      obterSituacao(produto)
                    ]}

                  </span>

                  <button
                    type="button"
                    className="produtor-botao-primario"
                    onClick={() =>
                      abrirMovimentacao(
                        produto,
                        "entrada"
                      )
                    }
                  >
                    ➕ Repor
                  </button>

                </article>

              ))}

            </div>

          )}

        </section>

        {/* FORMULARIO DE MOVIMENTACAO */}

        <section
          id="movimentacao-estoque"
          className="produtor-painel-cartao"
        >

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>🔄 Movimentação de estoque</h2>

              <p>
                Registre entradas, saídas ou ajustes.
              </p>

            </div>

          </div>

          <form
            className="produtor-formulario"
            onSubmit={registrarMovimentacao}
            noValidate
          >

            <div className="produtor-campo">

              <label htmlFor="estoque-produto">
                Selecione o produto
              </label>

              <select
                id="estoque-produto"
                value={produtoSelecionadoId}
                onChange={(evento) =>
                  selecionarProduto(
                    evento.target.value,
                    operacao
                  )
                }
                required
                disabled={processando}
              >

                <option value="">
                  Escolha um produto ativo
                </option>

                {produtosAtivos.map((produto) => (

                  <option
                    key={produto.id}
                    value={String(produto.id)}
                  >

                    {produto.nome}

                    {" — "}

                    {formatarQuantidade(
                      produto.estoque
                    )}

                    {" "}

                    {produto.unidadeNome}

                  </option>

                ))}

              </select>

            </div>

            <div className="produtor-operacoes-estoque">

              {[
                {
                  id: "entrada",
                  icone: "➕",
                  titulo: "Entrada",
                  descricao: "Adicionar quantidade",
                },
                {
                  id: "saida",
                  icone: "➖",
                  titulo: "Saída",
                  descricao: "Retirar quantidade",
                },
                {
                  id: "ajuste",
                  icone: "⚙️",
                  titulo: "Ajuste",
                  descricao: "Definir novo estoque",
                },
              ].map((item) => (

                <button
                  key={item.id}
                  type="button"
                  className={
                    "produtor-operacao " +
                    (operacao === item.id
                      ? "produtor-operacao-ativa"
                      : "")
                  }
                  aria-pressed={
                    operacao === item.id
                  }
                  disabled={processando}
                  onClick={() => {

                    setOperacao(item.id);
                    setQuantidade("");
                    setErro("");
                    setMensagem("");

                  }}
                >

                  <span>{item.icone}</span>

                  <strong>{item.titulo}</strong>

                  <small>{item.descricao}</small>

                </button>

              ))}

            </div>

            <div className="produtor-campo">

              <label htmlFor="estoque-quantidade">

                {operacao === "ajuste"
                  ? "Novo estoque total"
                  : "Quantidade da movimentação"}

              </label>

              <input
                id="estoque-quantidade"
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 10"
                value={quantidade}
                onChange={(evento) => {

                  setQuantidade(evento.target.value);
                  setErro("");
                  setMensagem("");

                }}
                required
                disabled={
                  !produtoSelecionado ||
                  processando
                }
              />

              {produtoSelecionado && (

                <small>

                  Unidade:{" "}

                  {produtoSelecionado.unidadeNome}

                  {" | Intervalo: "}

                  {produtoSelecionado
                    .unidadeDetalhe?.passo ?? 1}

                </small>

              )}

            </div>

            {/* PREVIA DA OPERACAO */}

            {produtoSelecionado && (

              <div className="produtor-estoque-previa">

                <div>

                  <span>Estoque atual</span>

                  <strong>
                    {formatarQuantidade(estoqueAtual)}
                  </strong>

                </div>

                <span aria-hidden="true">→</span>

                <div>

                  <span>Estoque previsto</span>

                  <strong
                    style={{
                      color:
                        estoquePrevisto < 0
                          ? "#c65a5a"
                          : "#397b45",
                    }}
                  >

                    {formatarQuantidade(
                      estoquePrevisto
                    )}

                  </strong>

                </div>

                <div>

                  <span>Unidade</span>

                  <strong>

                    {produtoSelecionado.unidadeNome}

                  </strong>

                </div>

              </div>

            )}

            {estoquePrevisto < 0 && (

              <div
                className="produtor-mensagem-erro"
                role="alert"
              >
                A operação produziria estoque negativo.
              </div>

            )}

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
                ✓ {mensagem}
              </div>

            )}

            <button
              type="submit"
              className="produtor-botao-primario"
              disabled={
                !produtoSelecionado ||
                processando ||
                Boolean(erroContexto) ||
                !Number.isFinite(quantidadeNumerica) ||
                estoquePrevisto < 0
              }
            >

              {processando
                ? "Registrando..."
                : "💾 Confirmar movimentação"}

            </button>

          </form>

          {/* CONFIGURAR ESTOQUE MINIMO */}

          {produtoSelecionado && (

            <div className="produtor-configuracao-minimo">

              <h3>⚙️ Configurar estoque mínimo</h3>

              <p>
                Define o limite utilizado nos alertas
                de reposição deste produto.
              </p>

              <div className="produtor-campo">

                <label htmlFor="estoque-minimo">
                  Novo estoque mínimo
                </label>

                <input
                  id="estoque-minimo"
                  type="text"
                  inputMode="decimal"
                  value={novoMinimo}
                  onChange={(evento) =>
                    setNovoMinimo(evento.target.value)
                  }
                />

              </div>

              <button
                type="button"
                className="produtor-botao-secundario"
                onClick={salvarEstoqueMinimo}
                disabled={
                  processando ||
                  Boolean(erroContexto)
                }
              >
                Atualizar estoque mínimo
              </button>

            </div>

          )}

        </section>

        {/* FILTROS */}

        <section className="produtor-painel-cartao">

          <h2>🔎 Consultar estoque</h2>

          <div className="produtor-filtros">

            <div className="produtor-campo">

              <label htmlFor="estoque-busca">
                Pesquisar produto
              </label>

              <input
                id="estoque-busca"
                type="search"
                placeholder="Nome ou categoria..."
                value={busca}
                onChange={(evento) =>
                  setBusca(evento.target.value)
                }
              />

            </div>

            <div className="produtor-campo">

              <label htmlFor="estoque-filtro">
                Situação
              </label>

              <select
                id="estoque-filtro"
                value={filtro}
                onChange={(evento) =>
                  setFiltro(evento.target.value)
                }
              >

                <option value="todos">
                  Todos os produtos
                </option>

                <option value="ativos">
                  Produtos ativos
                </option>

                <option value="normal">
                  Estoque normal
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

              <label htmlFor="estoque-ordenacao">
                Ordenar por
              </label>

              <select
                id="estoque-ordenacao"
                value={ordenacao}
                onChange={(evento) =>
                  setOrdenacao(evento.target.value)
                }
              >

                <option value="menor-estoque">
                  Menor quantidade
                </option>

                <option value="maior-estoque">
                  Maior quantidade
                </option>

                <option value="nome">
                  Nome de A a Z
                </option>

                <option value="maior-valor">
                  Maior valor estimado
                </option>

              </select>

            </div>

          </div>

          <button
            type="button"
            className="produtor-botao-secundario"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>

        </section>

        {/* TABELA DE ESTOQUE */}

        <section className="produtor-painel-cartao">

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>📋 Inventário de produtos</h2>

              <p>

                {produtosFiltrados.length}

                {" produtos encontrados."}

              </p>

            </div>

          </div>

          {produtosFiltrados.length === 0 ? (

            <div className="produtor-estado-vazio">

              <span>📦</span>

              <h3>Nenhum produto encontrado</h3>

              <p>
                Cadastre produtos ou altere os filtros.
              </p>

            </div>

          ) : (

            <div className="produtor-tabela-scroll">

              <table className="produtor-tabela">

                <thead>

                  <tr>

                    <th>Produto</th>
                    <th>Estoque atual</th>
                    <th>Estoque mínimo</th>
                    <th>Preço unitário</th>
                    <th>Valor estimado</th>
                    <th>Situação</th>
                    <th>Ações</th>

                  </tr>

                </thead>

                <tbody>

                  {produtosFiltrados.map((produto) => {

                    const situacao =
                      obterSituacao(produto);

                    const valor = Math.round(
                      Number(produto.precoCentavos) *
                      Number(produto.estoque)
                    );

                    return (

                      <tr key={produto.id}>

                        <td>

                          <strong>
                            {produto.nome}
                          </strong>

                          <small>
                            {produto.categoriaNome}
                          </small>

                        </td>

                        <td>

                          <strong>

                            {formatarQuantidade(
                              produto.estoque
                            )}

                            {" "}

                            {produto.unidadeNome}

                          </strong>

                          <BarraEstoque
                            produto={produto}
                          />

                        </td>

                        <td>

                          {formatarQuantidade(
                            produto.estoqueMinimo ?? 5
                          )}

                        </td>

                        <td>

                          {formatarValor(
                            produto.precoCentavos
                          )}

                        </td>

                        <td>

                          {formatarValor(valor)}

                        </td>

                        <td>

                          <span
                            className={
                              `produtor-status status-${situacao}`
                            }
                          >

                            {SITUACOES[situacao]}

                          </span>

                        </td>

                        <td>

                          {produto.ativo !== false ? (

                            <div className="produtor-tabela-acoes">

                              <button
                                type="button"
                                onClick={() =>
                                  abrirMovimentacao(
                                    produto,
                                    "entrada"
                                  )
                                }
                              >
                                ➕ Entrada
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  abrirMovimentacao(
                                    produto,
                                    "saida"
                                  )
                                }
                              >
                                ➖ Saída
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  abrirMovimentacao(
                                    produto,
                                    "ajuste"
                                  )
                                }
                              >
                                ⚙️ Ajustar
                              </button>

                            </div>

                          ) : (

                            <small>
                              Produto inativo
                            </small>

                          )}

                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* HISTORICO DA SESSAO */}

        <section className="produtor-painel-cartao">

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>🕒 Movimentações recentes</h2>

              <p>
                Operações realizadas desde a abertura
                desta página.
              </p>

            </div>

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={exportarMovimentacoes}
              disabled={movimentacoes.length === 0}
            >
              📥 Exportar CSV
            </button>

          </div>

          {movimentacoes.length === 0 ? (

            <div className="produtor-estado-vazio">

              <span>📋</span>

              <h3>Nenhuma movimentação registrada</h3>

              <p>
                As próximas operações aparecerão aqui.
              </p>

            </div>

          ) : (

            <div className="produtor-tabela-scroll">

              <table className="produtor-tabela">

                <thead>

                  <tr>

                    <th>Data e hora</th>
                    <th>Produto</th>
                    <th>Operação</th>
                    <th>Quantidade</th>
                    <th>Antes</th>
                    <th>Depois</th>

                  </tr>

                </thead>

                <tbody>

                  {movimentacoes.map((registro) => (

                    <tr key={registro.id}>

                      <td>

                        {new Date(registro.data)
                          .toLocaleString("pt-BR")}

                      </td>

                      <td>
                        {registro.produtoNome}
                      </td>

                      <td>

                        {registro.tipo === "entrada"
                          ? "➕ Entrada"
                          : registro.tipo === "saida"
                            ? "➖ Saída"
                            : "⚙️ Ajuste"}

                      </td>

                      <td>

                        {formatarQuantidade(
                          registro.quantidade
                        )}

                        {" "}

                        {registro.unidade}

                      </td>

                      <td>

                        {formatarQuantidade(
                          registro.anterior
                        )}

                      </td>

                      <td>

                        <strong>

                          {formatarQuantidade(
                            registro.posterior
                          )}

                        </strong>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

          <div className="produtor-aviso">

            <strong>Sobre o histórico</strong>

            <p>
              As quantidades atualizadas são armazenadas
              pelo ProdutorProvider. O histórico exibido
              nesta seção permanece apenas enquanto
              esta página estiver aberta.
            </p>

            <p>
              Exporte o arquivo CSV antes de sair
              caso deseje conservar as movimentações.
            </p>

          </div>

        </section>

        {/* NAVEGACAO COMPLEMENTAR */}

        <section className="produtor-painel-cartao">

          <h2>Outras ferramentas</h2>

          <div className="produtor-atalhos">

            <Link
              to="/painel-produtor/produtos"
              className="produtor-atalho"
            >

              <span>🥬</span>

              <strong>Meus produtos</strong>

              <small>
                Gerenciar cadastros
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

        <section className="produtor-aviso">

          <strong>
            🌱 AgroFeira — Ambiente acadêmico
          </strong>

          <p>
            O controle de estoque utiliza dados locais.
            O valor estimado representa o preço de venda
            multiplicado pela quantidade armazenada,
            e não lucro ou receita efetiva.
          </p>

        </section>

        <footer className="produtor-painel-rodape">

          <strong>AgroFeira</strong>

          <p>
            Tecnologia a serviço da agricultura familiar.
          </p>

          <small>Paragominas — Pará</small>

        </footer>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO CONTROLE DE ESTOQUE
   AGROFEIRA REACT - ETAPA 12.9
   ========================================== */
