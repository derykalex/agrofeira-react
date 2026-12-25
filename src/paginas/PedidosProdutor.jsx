
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO DE PEDIDOS DO PRODUTOR
   ETAPA 12.10
   Arquivo: src/paginas/PedidosProdutor.jsx
   ========================================== */

import {
  useState,
  useMemo,
  useEffect,
} from "react";

import {
  Link,
  Navigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* ==========================================
   CONFIGURACAO DOS STATUS
   ========================================== */

const STATUS = {

  simulado: {
    nome: "Aguardando confirmação",
    icone: "🕒",
    cor: "#a16829",
  },

  confirmado: {
    nome: "Confirmado",
    icone: "✅",
    cor: "#2563eb",
  },

  preparando: {
    nome: "Em preparação",
    icone: "📦",
    cor: "#9361bd",
  },

  enviado: {
    nome: "Saiu para entrega",
    icone: "🚚",
    cor: "#287d91",
  },

  "pronto-retirada": {
    nome: "Pronto para retirada",
    icone: "🏡",
    cor: "#397b45",
  },

  entregue: {
    nome: "Concluído",
    icone: "✓",
    cor: "#194b32",
  },

  cancelado: {
    nome: "Cancelado",
    icone: "❌",
    cor: "#c65a5a",
  },

};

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

function formatarData(data) {

  const registro = new Date(data);

  if (Number.isNaN(registro.getTime())) {
    return "Data indisponível";
  }

  return registro.toLocaleString("pt-BR");
}

function normalizarTexto(texto) {

  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterStatus(status) {

  return STATUS[status] || {
    nome: "Situação desconhecida",
    icone: "❔",
    cor: "#64748b",
  };
}

/* ==========================================
   TRANSICOES PERMITIDAS
   ========================================== */

function obterAcoes(pedido) {

  switch (pedido.status) {

    case "simulado":

      return [
        {
          status: "confirmado",
          texto: "✓ Confirmar pedido",
        },
        {
          status: "cancelado",
          texto: "Cancelar pedido",
        },
      ];

    case "confirmado":

      return [
        {
          status: "preparando",
          texto: "📦 Iniciar preparação",
        },
        {
          status: "cancelado",
          texto: "Cancelar pedido",
        },
      ];

    case "preparando":

      return [
        {
          status:
            pedido.modalidade === "retirada"
              ? "pronto-retirada"
              : "enviado",

          texto:
            pedido.modalidade === "retirada"
              ? "🏡 Liberar retirada"
              : "🚚 Enviar para entrega",
        },
        {
          status: "cancelado",
          texto: "Cancelar pedido",
        },
      ];

    case "enviado":

      return [
        {
          status: "entregue",
          texto: "✓ Confirmar entrega",
        },
      ];

    case "pronto-retirada":

      return [
        {
          status: "entregue",
          texto: "✓ Confirmar retirada",
        },
      ];

    default:

      return [];
  }
}

/* ==========================================
   INDICADOR DO DASHBOARD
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
   ETIQUETA DE STATUS
   ========================================== */

function EtiquetaStatus({ status }) {

  const informacao = obterStatus(status);

  return (
    <span
      className={`produtor-status status-${status}`}
      style={{
        color: informacao.cor,
        backgroundColor: `${informacao.cor}15`,
      }}
    >

      {informacao.icone}

      {" "}

      {informacao.nome}

    </span>
  );
}

/* ==========================================
   LINHA DO TEMPO
   ========================================== */

function LinhaTempo({ pedido }) {

  const etapas = [

    {
      id: "simulado",
      nome: "Recebido",
      icone: "📋",
    },

    {
      id: "confirmado",
      nome: "Confirmado",
      icone: "✓",
    },

    {
      id: "preparando",
      nome: "Preparação",
      icone: "📦",
    },

    {
      id:
        pedido.modalidade === "retirada"
          ? "pronto-retirada"
          : "enviado",

      nome:
        pedido.modalidade === "retirada"
          ? "Retirada"
          : "Envio",

      icone:
        pedido.modalidade === "retirada"
          ? "🏡"
          : "🚚",
    },

    {
      id: "entregue",
      nome: "Concluído",
      icone: "✓",
    },

  ];

  if (pedido.status === "cancelado") {

    return (
      <div className="produtor-mensagem-erro">

        ❌ Este pedido foi cancelado pelo produtor.

      </div>
    );

  }

  const indiceAtual = etapas.findIndex(
    (etapa) => etapa.id === pedido.status
  );

  return (
    <div className="produtor-pedido-etapas">

      {etapas.map((etapa, indice) => {

        const concluida = indice <= indiceAtual;

        return (

          <div
            key={etapa.id}
            className={
              "produtor-pedido-etapa " +
              (concluida
                ? "etapa-concluida"
                : "")
            }
            aria-current={
              indice === indiceAtual
                ? "step"
                : undefined
            }
          >

            <div
              className="produtor-etapa-icone"
              style={{
                background: concluida
                  ? "#397b45"
                  : "#e8eee5",

                color: concluida
                  ? "#ffffff"
                  : "#64748b",
              }}
            >

              {etapa.icone}

            </div>

            <small>{etapa.nome}</small>

          </div>

        );

      })}

    </div>
  );
}

/* ==========================================
   CARTAO INDIVIDUAL DO PEDIDO
   ========================================== */

function CartaoPedido({
  pedido,
  expandido,
  onExpandir,
  onAtualizar,
  processando,
}) {

  const acoes = obterAcoes(pedido);

  const produtos = pedido.produtos || [];

  const historico = pedido.historico || [];

  return (
    <article className="produtor-painel-cartao produtor-pedido-cartao">

      {/* CABECALHO DO PEDIDO */}

      <header className="produtor-cartao-cabecalho">

        <div>

          <span className="produtor-painel-etiqueta">

            PEDIDO RECEBIDO

          </span>

          <h3
            style={{
              overflowWrap: "anywhere",
            }}
          >

            {pedido.numero}

          </h3>

          <small>

            {formatarData(pedido.data)}

          </small>

        </div>

        <EtiquetaStatus
          status={pedido.status}
        />

      </header>

      {/* RESUMO DO PEDIDO */}

      <div className="produtor-pedido-resumo">

        <div>

          <span>Modalidade</span>

          <strong>

            {pedido.modalidade === "retirada"
              ? "🏡 Retirada"
              : "🚚 Entrega"}

          </strong>

        </div>

        <div>

          <span>Itens diferentes</span>

          <strong>

            {produtos.length}

          </strong>

        </div>

        <div>

          <span>Subtotal do produtor</span>

          <strong
            style={{
              color: "var(--paleta-texto-030)",
            }}
          >

            {formatarValor(
              pedido.subtotalCentavos
            )}

          </strong>

        </div>

      </div>

      <LinhaTempo pedido={pedido} />

      {/* DETALHES EXPANSIVEIS */}

      <button
        type="button"
        className="produtor-botao-secundario"
        aria-expanded={expandido}
        onClick={onExpandir}
      >

        {expandido
          ? "▲ Ocultar detalhes"
          : "▼ Visualizar detalhes"}

      </button>

      {expandido && (

        <div className="produtor-pedido-detalhes">

          <h3>🥬 Produtos solicitados</h3>

          <div className="produtor-tabela-scroll">

            <table className="produtor-tabela">

              <thead>

                <tr>

                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Preço unitário</th>
                  <th>Subtotal</th>

                </tr>

              </thead>

              <tbody>

                {produtos.map((produto, indice) => (

                  <tr
                    key={`${produto.id}-${indice}`}
                  >

                    <td>

                      <strong>
                        {produto.nome}
                      </strong>

                      {produto.variedade && (

                        <small>
                          {produto.variedade}
                        </small>

                      )}

                    </td>

                    <td>

                      {formatarQuantidade(
                        produto.quantidade
                      )}

                      {" "}

                      {produto.unidadeNome}

                    </td>

                    <td>

                      {formatarValor(
                        produto.precoCentavos
                      )}

                    </td>

                    <td>

                      <strong>

                        {formatarValor(
                          produto.subtotalCentavos ??
                          Math.round(
                            Number(produto.precoCentavos) *
                            Number(produto.quantidade)
                          )
                        )}

                      </strong>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          {/* INFORMACOES DE LOGISTICA */}

          <section className="produtor-aviso">

            <h3>📍 Informações logísticas</h3>

            {pedido.modalidade === "retirada" ? (

              <>

                <p>
                  Modalidade: retirada no ponto escolhido.
                </p>

                {(pedido.detalhesRetirada || [])
                  .length === 0 && (

                  <p>
                    Nenhum ponto de retirada detalhado.
                  </p>

                )}

                {(pedido.detalhesRetirada || [])
                  .map((ponto, indice) => (

                  <div
                    key={ponto.pontoId || indice}
                    className="produtor-ponto-retirada"
                  >

                    <strong>

                      {ponto.nome ||
                        "Ponto de retirada"}

                    </strong>

                    <p>{ponto.endereco}</p>

                    <p>{ponto.quando}</p>

                    <small>{ponto.tipo}</small>

                  </div>

                ))}

              </>

            ) : (

              <>

                <p>
                  Modalidade: entrega.
                </p>

                <p>
                  Os dados pessoais e o endereço do
                  cliente não são disponibilizados
                  neste painel demonstrativo.
                </p>

              </>

            )}

          </section>

          {/* HISTORICO INDIVIDUAL */}

          <section className="produtor-pedido-historico">

            <h3>🕒 Histórico de acompanhamento</h3>

            <div className="produtor-historico-item">

              <span>📋</span>

              <div>

                <strong>
                  Pedido recebido
                </strong>

                <p>
                  Pedido simulado registrado.
                </p>

                <small>

                  {formatarData(pedido.data)}

                </small>

              </div>

            </div>

            {historico.map((registro, indice) => (

              <div
                key={`${registro.data}-${indice}`}
                className="produtor-historico-item"
              >

                <span>

                  {obterStatus(
                    registro.status
                  ).icone}

                </span>

                <div>

                  <strong>

                    {obterStatus(
                      registro.status
                    ).nome}

                  </strong>

                  <p>{registro.descricao}</p>

                  <small>

                    {formatarData(registro.data)}

                  </small>

                </div>

              </div>

            ))}

          </section>

          {/* TOTAL INDIVIDUAL */}

          <div className="produtor-pedido-total">

            <span>Subtotal dos seus produtos</span>

            <strong>

              {formatarValor(
                pedido.subtotalCentavos
              )}

            </strong>

          </div>

        </div>

      )}

      {/* ACOES DISPONIVEIS */}

      <div className="produtor-pedido-acoes">

        {acoes.map((acao) => (

          <button
            key={acao.status}
            type="button"
            className={
              acao.status === "cancelado"
                ? "produtor-botao-perigo"
                : "produtor-botao-primario"
            }
            disabled={processando}
            onClick={() =>
              onAtualizar(
                pedido,
                acao.status
              )
            }
          >

            {processando
              ? "Atualizando..."
              : acao.texto}

          </button>

        ))}

        {pedido.status === "entregue" && (

          <p className="produtor-mensagem">

            ✓ Atendimento concluído.

          </p>

        )}

        {pedido.status === "cancelado" && (

          <small>
            Não existem novas ações para este pedido.
          </small>

        )}

      </div>

    </article>
  );
}

/* ==========================================
   PROTECAO DA PAGINA
   ========================================== */

export default function PedidosProdutor() {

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
    <GerenciamentoPedidos
      key={produtor.id}
      produtor={produtor}
    />
  );
}

/* ==========================================
   GERENCIAMENTO DOS PEDIDOS
   ========================================== */

function GerenciamentoPedidos({ produtor }) {

  const {
    pedidosRecebidos,
    atualizarPedidos,
    atualizarStatusPedido,
    erroPedidos,
    erro: erroContexto,
  } = useProdutor();

  const [busca, setBusca] = useState("");

  const [filtroStatus, setFiltroStatus] =
    useState("todos");

  const [modalidade, setModalidade] =
    useState("todas");

  const [ordenacao, setOrdenacao] =
    useState("recentes");

  const [pedidosExpandidos, setPedidosExpandidos] =
    useState([]);

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  /* ATUALIZAR AO ENTRAR NA PAGINA */

  // Sincroniza os pedidos recebidos com o armazenamento local na entrada do painel.
  useEffect(() => {

    atualizarPedidos();

    // Atualiza na montagem da pagina.
    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, []);

  /* ========================================
     INDICADORES
     ======================================== */

  const indicadores = useMemo(() => {

    const total = pedidosRecebidos.length;

    const aguardando = pedidosRecebidos.filter(
      (pedido) => pedido.status === "simulado"
    ).length;

    const emAndamento = pedidosRecebidos.filter(
      (pedido) => [

        "confirmado",
        "preparando",
        "enviado",
        "pronto-retirada",

      ].includes(pedido.status)
    ).length;

    const concluidos = pedidosRecebidos.filter(
      (pedido) => pedido.status === "entregue"
    ).length;

    const cancelados = pedidosRecebidos.filter(
      (pedido) => pedido.status === "cancelado"
    ).length;

    const vendasCentavos = pedidosRecebidos
      .filter(
        (pedido) => pedido.status !== "cancelado"
      )
      .reduce(
        (total, pedido) =>
          total + Number(
            pedido.subtotalCentavos || 0
          ),
        0
      );

    const concluidosCentavos = pedidosRecebidos
      .filter(
        (pedido) => pedido.status === "entregue"
      )
      .reduce(
        (total, pedido) =>
          total + Number(
            pedido.subtotalCentavos || 0
          ),
        0
      );

    return {

      total,
      aguardando,
      emAndamento,
      concluidos,
      cancelados,
      vendasCentavos,
      concluidosCentavos,

    };

  }, [pedidosRecebidos]);

  /* ========================================
     FILTRAR PEDIDOS
     ======================================== */

  const pedidosFiltrados = useMemo(() => {

    const termo = normalizarTexto(busca);

    const lista = pedidosRecebidos.filter(
      (pedido) => {

        const texto = normalizarTexto([

          pedido.numero,

          ...(pedido.produtos || [])
            .map((produto) =>
              `${produto.nome} ${produto.variedade || ""}`
            ),

        ].join(" "));

        const correspondeBusca =
          !termo || texto.includes(termo);

        const correspondeStatus =
          filtroStatus === "todos" ||
          pedido.status === filtroStatus;

        const correspondeModalidade =
          modalidade === "todas" ||
          pedido.modalidade === modalidade;

        return (
          correspondeBusca &&
          correspondeStatus &&
          correspondeModalidade
        );

      }
    );

    lista.sort((a, b) => {

      switch (ordenacao) {

        case "antigos":

          return (
            new Date(a.data).getTime() -
            new Date(b.data).getTime()
          );

        case "maior-valor":

          return (
            Number(b.subtotalCentavos) -
            Number(a.subtotalCentavos)
          );

        case "menor-valor":

          return (
            Number(a.subtotalCentavos) -
            Number(b.subtotalCentavos)
          );

        default:

          return (
            new Date(b.data).getTime() -
            new Date(a.data).getTime()
          );

      }

    });

    return lista;

  }, [
    pedidosRecebidos,
    busca,
    filtroStatus,
    modalidade,
    ordenacao,
  ]);

  /* ========================================
     EXPANDIR DETALHES
     ======================================== */

  function alternarDetalhes(numero) {

    setPedidosExpandidos((anteriores) =>

      anteriores.includes(numero)

        ? anteriores.filter(
            (item) => item !== numero
          )

        : [...anteriores, numero]

    );
  }

  /* ========================================
     ATUALIZAR STATUS
     ======================================== */

  function alterarStatus(pedido, novoStatus) {

    if (
      processando ||
      erroContexto ||
      erroPedidos
    ) return;

    setMensagem("");
    setErro("");

    const permitido = obterAcoes(pedido)
      .some(
        (acao) => acao.status === novoStatus
      );

    if (!permitido) {

      setErro(
        "Esta alteração de status não é permitida."
      );

      return;
    }

    const novo = obterStatus(novoStatus);

    const confirmar = window.confirm(

      `Pedido: ${pedido.numero}\n\n` +

      `Situação atual: ${obterStatus(pedido.status).nome}\n` +

      `Nova situação: ${novo.nome}\n\n` +

      (
        novoStatus === "cancelado"

          ? "O cancelamento é definitivo neste fluxo. Confirma?"

          : "Confirma a atualização do pedido?"
      )

    );

    if (!confirmar) return;

    setProcessando(true);

    try {

      const resultado = atualizarStatusPedido(
        pedido.numero,
        novoStatus
      );

      if (!resultado.sucesso) {

        setErro(
          resultado.mensagem ||
          "Não foi possível atualizar o pedido."
        );

        return;
      }

      setMensagem(
        resultado.mensagem ||
        `Pedido atualizado para: ${novo.nome}.`
      );

      atualizarPedidos();

    } catch (error) {

      console.error(error);

      setErro(
        "Ocorreu um erro ao atualizar o pedido."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* ========================================
     ATUALIZAR LISTA
     ======================================== */

  function atualizarLista() {

    setErro("");
    setMensagem("");

    atualizarPedidos();
  }

  /* ========================================
     LIMPAR FILTROS
     ======================================== */

  function limparFiltros() {

    setBusca("");
    setFiltroStatus("todos");
    setModalidade("todas");
    setOrdenacao("recentes");
  }

  /* ========================================
     EXPORTAR RELATORIO CSV
     ======================================== */

  function exportarRelatorio() {

    if (pedidosFiltrados.length === 0) {

      setErro(
        "Não existem pedidos para exportação."
      );

      return;
    }

    function escaparCSV(valor) {

      let texto = String(valor ?? "");

      if (/^\s*[=+\-@\t\r]/.test(texto)) {
        texto = "'" + texto;
      }

      return '"' +
        texto.replace(/"/g, '""') +
        '"';
    }

    const cabecalho = [

      "Pedido",
      "Data",
      "Modalidade",
      "Status",
      "Quantidade de itens",
      "Subtotal do produtor (R$)",

    ];

    const linhas = pedidosFiltrados.map(
      (pedido) => [

        pedido.numero,

        formatarData(pedido.data),

        pedido.modalidade,

        obterStatus(pedido.status).nome,

        (pedido.produtos || []).length,

        (
          Number(pedido.subtotalCentavos || 0) / 100
        ).toFixed(2).replace(".", ","),

      ]
    );

    const csv = [

      cabecalho,
      ...linhas,

    ].map(
      (linha) =>
        linha.map(escaparCSV).join(";")
    ).join("\r\n");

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
      "agrofeira-pedidos-produtor.csv";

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

            <h1>📋 Pedidos recebidos</h1>

            <p>

              Acompanhe os pedidos de{" "}

              <strong>
                {produtor.propriedade}
              </strong>.

            </p>

          </div>

          <button
            type="button"
            className="produtor-botao-primario"
            onClick={atualizarLista}
            disabled={processando}
          >
            🔄 Atualizar pedidos
          </button>

        </header>

        {/* MENSAGENS */}

        {(erro || erroPedidos || erroContexto) && (

          <div
            className="produtor-mensagem-erro"
            role="alert"
          >

            ⚠️ {erro || erroPedidos || erroContexto}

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

        {/* INDICADORES */}

        <section className="produtor-indicadores">

          <Indicador
            icone="📋"
            titulo="Total de pedidos"
            valor={indicadores.total}
            descricao="Pedidos recebidos"
          />

          <Indicador
            icone="🕒"
            titulo="Aguardando"
            valor={indicadores.aguardando}
            descricao="Precisam de confirmação"
          />

          <Indicador
            icone="📦"
            titulo="Em andamento"
            valor={indicadores.emAndamento}
            descricao="Pedidos em atendimento"
          />

          <Indicador
            icone="✅"
            titulo="Concluídos"
            valor={indicadores.concluidos}
            descricao="Entregues ou retirados"
          />

          <Indicador
            icone="❌"
            titulo="Cancelados"
            valor={indicadores.cancelados}
            descricao="Pedidos interrompidos"
          />

          <Indicador
            icone="💰"
            titulo="Valor dos pedidos"
            valor={formatarValor(
              indicadores.vendasCentavos
            )}
            descricao="Excluindo cancelamentos"
          />

          <Indicador
            icone="📊"
            titulo="Valor concluído"
            valor={formatarValor(
              indicadores.concluidosCentavos
            )}
            descricao="Atendimentos finalizados"
          />

        </section>

        {/* FILTROS */}

        <section className="produtor-painel-cartao">

          <div className="produtor-cartao-cabecalho">

            <div>

              <h2>🔎 Localizar pedidos</h2>

              <p>
                Pesquise pelo número ou produto solicitado.
              </p>

            </div>

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={exportarRelatorio}
              disabled={
                pedidosFiltrados.length === 0
              }
            >
              📥 Exportar CSV
            </button>

          </div>

          <div className="produtor-filtros">

            <div className="produtor-campo">

              <label htmlFor="pedido-busca">
                Pesquisar
              </label>

              <input
                id="pedido-busca"
                type="search"
                placeholder="Número ou produto..."
                value={busca}
                onChange={(evento) =>
                  setBusca(evento.target.value)
                }
              />

            </div>

            <div className="produtor-campo">

              <label htmlFor="pedido-status">
                Situação
              </label>

              <select
                id="pedido-status"
                value={filtroStatus}
                onChange={(evento) =>
                  setFiltroStatus(
                    evento.target.value
                  )
                }
              >

                <option value="todos">
                  Todas as situações
                </option>

                {Object.entries(STATUS)
                  .map(([id, item]) => (

                  <option key={id} value={id}>

                    {item.nome}

                  </option>

                ))}

              </select>

            </div>

            <div className="produtor-campo">

              <label htmlFor="pedido-modalidade">
                Modalidade
              </label>

              <select
                id="pedido-modalidade"
                value={modalidade}
                onChange={(evento) =>
                  setModalidade(
                    evento.target.value
                  )
                }
              >

                <option value="todas">
                  Todas
                </option>

                <option value="entrega">
                  Entrega
                </option>

                <option value="retirada">
                  Retirada
                </option>

              </select>

            </div>

            <div className="produtor-campo">

              <label htmlFor="pedido-ordenacao">
                Ordenação
              </label>

              <select
                id="pedido-ordenacao"
                value={ordenacao}
                onChange={(evento) =>
                  setOrdenacao(
                    evento.target.value
                  )
                }
              >

                <option value="recentes">
                  Mais recentes
                </option>

                <option value="antigos">
                  Mais antigos
                </option>

                <option value="maior-valor">
                  Maior valor
                </option>

                <option value="menor-valor">
                  Menor valor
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

        {/* RESULTADOS */}

        <div
          className="produtor-resultados"
          role="status"
        >

          <strong>

            {pedidosFiltrados.length}

            {" de "}

            {pedidosRecebidos.length}

            {" pedidos encontrados"}

          </strong>

        </div>

        {/* LISTA DE PEDIDOS */}

        {pedidosFiltrados.length === 0 ? (

          <section className="produtor-painel-cartao">

            <div className="produtor-estado-vazio">

              <span>📋</span>

              <h2>

                {pedidosRecebidos.length === 0
                  ? "Nenhum pedido recebido"
                  : "Nenhum pedido encontrado"}

              </h2>

              <p>

                {pedidosRecebidos.length === 0

                  ? "Os pedidos que contiverem produtos da sua propriedade aparecerão aqui após a integração com o catálogo e checkout."

                  : "Altere os filtros ou tente outra pesquisa."}

              </p>

              {pedidosRecebidos.length === 0 ? (

                <Link
                  to="/painel-produtor/produtos"
                  className="produtor-botao-primario"
                >
                  🥬 Gerenciar meus produtos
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

        ) : (

          <div className="produtor-pedidos-lista">

            {pedidosFiltrados.map((pedido) => (

              <CartaoPedido
                key={pedido.numero}
                pedido={pedido}
                expandido={
                  pedidosExpandidos.includes(
                    pedido.numero
                  )
                }
                onExpandir={() =>
                  alternarDetalhes(pedido.numero)
                }
                onAtualizar={alterarStatus}
                processando={
                  processando ||
                  Boolean(erroPedidos) ||
                  Boolean(erroContexto)
                }
              />

            ))}

          </div>

        )}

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
                Gerenciar catálogo
              </small>

            </Link>

            <Link
              to="/painel-produtor/estoque"
              className="produtor-atalho"
            >

              <span>📦</span>

              <strong>Controle de estoque</strong>

              <small>
                Consultar quantidades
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

        {/* AVISO ACADEMICO */}

        <section className="produtor-aviso">

          <strong>
            🌱 AgroFeira — Ambiente acadêmico
          </strong>

          <p>
            Cada produtor acompanha exclusivamente
            os itens associados à sua propriedade.
          </p>

          <p>
            As alterações de status são armazenadas
            localmente e representam operações
            comerciais simuladas.
          </p>

          <p>
            Os valores apresentados não representam
            pagamentos recebidos, lucro ou receita real.
          </p>

        </section>

        <footer className="produtor-painel-rodape">

          <strong>AgroFeira</strong>

          <p>
            Conectando produtores e consumidores.
          </p>

          <small>Paragominas — Pará</small>

        </footer>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO GERENCIAMENTO DE PEDIDOS
   AGROFEIRA REACT - ETAPA 12.10
   ========================================== */
