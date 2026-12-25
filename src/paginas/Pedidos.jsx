
/* ==========================================
   AGROFEIRA REACT
   HISTORICO INDIVIDUAL DE PEDIDOS
   ETAPA 12.15.9
   Arquivo: src/paginas/Pedidos.jsx
   ========================================== */

import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import { Link } from "react-router";

import useCliente from "../hooks/useCliente.js";
import { EVENTO_DADOS } from "../api.js";

import {
  formatarMoeda,
} from "../utils/calcularFrete.js";

/* CHAVE DE ARMAZENAMENTO */

const CHAVE_PEDIDOS = "agrofeira-pedidos";

/* FORMATAR DATA E HORA */

function formatarData(data) {
  const registro = new Date(data);

  if (Number.isNaN(registro.getTime())) {
    return "Data não informada";
  }

  return registro.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/* NORMALIZAR PESQUISA */

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/* FORMATAR MODALIDADE */

function formatarModalidade(modalidade) {
  if (modalidade === "entrega") {
    return "Entrega domiciliar";
  }

  if (modalidade === "retirada") {
    return "Retirada presencial";
  }

  return "Não informada";
}

/* FORMATAR STATUS */

function formatarStatus(status) {
  const estados = {
    simulado: "Pedido simulado",
    confirmado: "Confirmado",
    pendente: "Pendente",
    preparando: "Em preparação",
    enviado: "Enviado",
    "pronto-retirada": "Pronto para retirada",
    parcial: "Em andamento (status distintos)",
    "cancelado-parcial": "Cancelamento parcial",
    "concluido-parcial": "Concluído com cancelamento parcial",
    entregue: "Entregue",
    cancelado: "Cancelado",
  };

  return estados[status] || "Registrado";
}

/* Acompanhamento por produtor, sem alterar o registro original. */
function situacoesProdutores(pedido) {
  const mapa = new Map();
  for (const item of Array.isArray(pedido.produtos) ? pedido.produtos : []) {
    if (item?.produtorId == null) continue;
    const id = String(item.produtorId);
    const registro = pedido.statusPorProdutor?.[id];
    mapa.set(id, {
      id,
      nome: item.produtorNome || "Produtor",
      status: registro?.status ?? pedido.status ?? "simulado",
      atualizadoEm: registro?.atualizadoEm ?? pedido.data,
    });
  }
  return [...mapa.values()];
}

function statusGeral(pedido) {
  const estados = situacoesProdutores(pedido).map(p => p.status);
  if (!estados.length) return pedido.status ?? "simulado";
  if (estados.every(s => s === estados[0])) return estados[0];
  if (estados.includes("cancelado")) {
    return estados.every(s => ["entregue", "cancelado"].includes(s))
      ? "concluido-parcial" : "cancelado-parcial";
  }
  return "parcial";
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function Pedidos() {
  const {
    cliente,
    autenticado,
  } = useCliente();

  /* SOLICITAR LOGIN */

  if (!autenticado || !cliente?.id) {
    return (
      <main className="pagina-pedidos">

        <section className="pedidos-vazio">

          <div className="icone-pedidos">
            👤
          </div>

          <h1>Acesse sua conta</h1>

          <p>
            Entre na sua conta AgroFeira
            para consultar seu histórico
            individual de pedidos.
          </p>

          <Link
            to="/login"
            state={{ destino: "/pedidos" }}
            className="botao"
          >
            Entrar na minha conta
          </Link>

          <Link
            to="/cadastro"
            state={{ destino: "/pedidos" }}
            className="pedidos-voltar"
          >
            Criar uma conta
          </Link>

          <Link
            to="/"
            className="pedidos-voltar"
          >
            ← Voltar ao início
          </Link>

        </section>

      </main>
    );
  }

  /* HISTORICO SEPARADO POR CLIENTE */

  return (
    <HistoricoCliente
      key={cliente.id}
      cliente={cliente}
    />
  );
}

/* ==========================================
   HISTORICO DO CLIENTE AUTENTICADO
   ========================================== */

function HistoricoCliente({ cliente }) {
  const [pedidos, setPedidos] =
    useState([]);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState("");

  const [pesquisa, setPesquisa] =
    useState("");

  const [modalidade, setModalidade] =
    useState("todos");

  const [filtroStatus, setFiltroStatus] = useState("todos");

  const [ordenacao, setOrdenacao] =
    useState("recentes");

  /* IDENTIFICACAO DO CLIENTE */

  const clienteId = cliente.id;

  const primeiroNome =
    cliente.nome?.trim().split(/\s+/)[0] ||
    "Cliente";

  /* ========================================
     CARREGAR SOMENTE PEDIDOS DO CLIENTE
     ======================================== */

  const carregarPedidos = useCallback(() => {
    setCarregando(true);
    setErro("");

    try {
      const dados = localStorage.getItem(
        CHAVE_PEDIDOS
      );

      const registros = dados
        ? JSON.parse(dados)
        : [];

      if (!Array.isArray(registros)) {
        throw new Error(
          "Histórico de pedidos inválido."
        );
      }

      /* FILTRAR PELO IDENTIFICADOR DO CLIENTE */

      const registrosValidos =
        registros.filter(
          (pedido) =>
            pedido &&
            typeof pedido === "object" &&
            pedido.numero &&
            pedido.clienteId === clienteId
        );

      setPedidos(registrosValidos);

    } catch (error) {
      console.error(
        "Erro ao carregar pedidos:",
        error
      );

      setPedidos([]);

      setErro(
        "Não foi possível consultar " +
        "o histórico de pedidos."
      );

    } finally {
      setCarregando(false);
    }

  }, [clienteId]);

  /* ========================================
     CARREGAMENTO E SINCRONIZACAO
     ======================================== */

  useEffect(() => {
    carregarPedidos();

    function atualizarHistorico(evento) {
      if (
        evento.key === CHAVE_PEDIDOS ||
        evento.key === null
      ) {
        carregarPedidos();
      }
    }

    function atualizarEvento(evento) {
      if (evento.detail?.chave == null || evento.detail.chave === CHAVE_PEDIDOS) {
        carregarPedidos();
      }
    }
    window.addEventListener(EVENTO_DADOS, atualizarEvento);
    window.addEventListener("focus", carregarPedidos);

    window.addEventListener(
      "storage",
      atualizarHistorico
    );

    return () => {
      window.removeEventListener(EVENTO_DADOS, atualizarEvento);
      window.removeEventListener("focus", carregarPedidos);
      window.removeEventListener(
        "storage",
        atualizarHistorico
      );
    };

  }, [carregarPedidos]);

  /* ========================================
     CALCULAR INDICADORES INDIVIDUAIS
     ======================================== */

  const indicadores = useMemo(() => {
    return {
      totalPedidos: pedidos.length,
      concluidos: pedidos.filter(p => ["entregue", "concluido-parcial"].includes(statusGeral(p))).length,
      emAndamento: pedidos.filter(p => !["entregue", "cancelado", "concluido-parcial"].includes(statusGeral(p))).length,

      totalGasto: pedidos.reduce(
        (total, pedido) =>
          total + (
            Number(pedido.totalCentavos) || 0
          ),
        0
      ),

      entregas: pedidos.filter(
        (pedido) =>
          pedido.modalidade === "entrega"
      ).length,

      retiradas: pedidos.filter(
        (pedido) =>
          pedido.modalidade === "retirada"
      ).length,
    };

  }, [pedidos]);

  /* ========================================
     PESQUISA, FILTROS E ORDENACAO
     ======================================== */

  const pedidosFiltrados = useMemo(() => {
    const termo = normalizar(pesquisa);

    const resultado = pedidos.filter(
      (pedido) => {

        const numero =
          normalizar(pedido.numero);

        const produtos = Array.isArray(
          pedido.produtos
        )
          ? pedido.produtos
          : [];

        const encontrouProduto =
          produtos.some((produto) =>

            normalizar(produto.nome)
              .includes(termo) ||

            normalizar(produto.variedade)
              .includes(termo) ||

            normalizar(produto.produtorNome)
              .includes(termo)
          );

        const correspondePesquisa =
          !termo ||
          numero.includes(termo) ||
          encontrouProduto;

        const correspondeModalidade =
          modalidade === "todos" ||
          pedido.modalidade === modalidade;

        return (
          correspondePesquisa &&
          correspondeModalidade &&
          (filtroStatus === "todos" || statusGeral(pedido) === filtroStatus)
        );
      }
    );

    resultado.sort((a, b) => {
      if (ordenacao === "maior-valor") {
        return (
          Number(b.totalCentavos || 0) -
          Number(a.totalCentavos || 0)
        );
      }

      if (ordenacao === "menor-valor") {
        return (
          Number(a.totalCentavos || 0) -
          Number(b.totalCentavos || 0)
        );
      }

      const dataA =
        new Date(a.data).getTime() || 0;

      const dataB =
        new Date(b.data).getTime() || 0;

      if (ordenacao === "antigos") {
        return dataA - dataB;
      }

      return dataB - dataA;
    });

    return resultado;

  }, [
    pedidos,
    pesquisa,
    modalidade,
    filtroStatus,
    ordenacao,
  ]);

  /* LIMPAR FILTROS */

  function limparFiltros() {
    setPesquisa("");
    setModalidade("todos");
    setFiltroStatus("todos");
    setOrdenacao("recentes");
  }

  /* ========================================
     CARREGAMENTO
     ======================================== */

  if (carregando) {
    return (
      <main className="pagina-pedidos">

        <section
          className="pedidos-carregando"
          role="status"
        >

          <h1>📋 Carregando pedidos...</h1>

          <p>
            Consultando o histórico de compras
            de {primeiroNome}.
          </p>

        </section>

      </main>
    );
  }

  /* ========================================
     TRATAMENTO DE ERROS
     ======================================== */

  if (erro) {
    return (
      <main className="pagina-pedidos">

        <section
          className="pedidos-erro"
          role="alert"
        >

          <h1>Não foi possível continuar</h1>

          <p>{erro}</p>

          <button
            type="button"
            className="botao"
            onClick={carregarPedidos}
          >
            Tentar novamente
          </button>

          <Link to="/perfil">
            Voltar à minha conta
          </Link>

        </section>

      </main>
    );
  }

  /* ========================================
     HISTORICO VAZIO
     ======================================== */

  if (pedidos.length === 0) {
    return (
      <main className="pagina-pedidos">

        <section className="pedidos-vazio">

          <div className="icone-pedidos">
            📋
          </div>

          <h1>
            Olá, {primeiroNome}!
          </h1>

          <h2>
            Você ainda não realizou pedidos
            nesta conta.
          </h2>

          <p>
            Seus pedidos aparecerão aqui
            após a confirmação da compra.
          </p>

          <Link
            to="/catalogo"
            className="botao"
          >
            Explorar catálogo
          </Link>

          <Link
            to="/perfil"
            className="pedidos-voltar"
          >
            👤 Minha conta
          </Link>

          <Link
            to="/"
            className="pedidos-voltar"
          >
            ← Voltar ao início
          </Link>

          <small
            style={{
              display: "block",
              marginTop: "20px",
              color: "#68776b",
            }}
          >
            Pedidos realizados antes da integração
            com a área do cliente não são
            vinculados automaticamente à conta.
          </small>

        </section>

      </main>
    );
  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <main className="pagina-pedidos">

      {/* CABECALHO */}

      <header className="pedidos-cabecalho">

        <Link
          to="/perfil"
          className="pedidos-voltar"
        >
          ← Voltar à minha conta
        </Link>

        <h1>📋 Meus pedidos</h1>

        <p>
          Olá, {primeiroNome}! Consulte
          e acompanhe seu histórico de
          compras na AgroFeira.
        </p>

      </header>

      {/* IDENTIFICACAO DO CLIENTE */}

      <section
        className="pedidos-aviso"
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
        }}
      >

        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: "#194b32",
            color: "#ffffff",
            display: "grid",
            placeItems: "center",
            fontSize: "1.5rem",
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {primeiroNome.charAt(0).toUpperCase()}
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            overflowWrap: "anywhere",
          }}
        >
          <strong>
            {cliente.nome}
          </strong>

          <p>{cliente.email}</p>

          <small>
            ✓ Histórico individual do cliente
          </small>
        </div>

        <Link
          to="/perfil"
          className="pedidos-voltar"
        >
          Meu perfil →
        </Link>

      </section>

      {/* ====================================
         INDICADORES
         ==================================== */}

      <section className="pedidos-indicadores">

        <article className="pedido-indicador">

          <span className="indicador-icone">
            📦
          </span>

          <span>Total de pedidos</span>

          <strong>
            {indicadores.totalPedidos}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            💰
          </span>

          <span>Total em pedidos simulados</span>

          <strong>
            {formatarMoeda(
              indicadores.totalGasto / 100
            )}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            🚚
          </span>

          <span>Entregas domiciliares</span>

          <strong>
            {indicadores.entregas}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            🏪
          </span>

          <span>Retiradas presenciais</span>

          <strong>
            {indicadores.retiradas}
          </strong>

        </article>

      </section>

      {/* ====================================
         PESQUISA E FILTROS
         ==================================== */}

      <section className="pedidos-indicadores">
        <article className="pedido-indicador"><span>Em andamento</span><strong>{indicadores.emAndamento}</strong></article>
        <article className="pedido-indicador"><span>Concluídos (inclusive parciais)</span><strong>{indicadores.concluidos}</strong></article>
      </section>
      <button type="button" className="botao" onClick={carregarPedidos}>🔄 Atualizar pedidos</button>
      <section className="pedidos-filtros">
        <div className="campo-filtro-pedido">
          <label htmlFor="status-pedido">Situação geral</label>
          <select id="status-pedido" value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
            <option value="todos">Todas as situações</option>
            {["simulado", "pendente", "confirmado", "preparando", "enviado", "pronto-retirada", "entregue", "cancelado", "parcial", "cancelado-parcial", "concluido-parcial"].map(status => (
              <option key={status} value={status}>{formatarStatus(status)}</option>
            ))}
          </select>
        </div>

        <div className="campo-filtro-pedido">

          <label htmlFor="pesquisa-pedido">
            Pesquisar pedido
          </label>

          <input
            id="pesquisa-pedido"
            type="search"
            placeholder="Número, produto ou produtor..."
            value={pesquisa}
            onChange={(evento) =>
              setPesquisa(evento.target.value)
            }
          />

        </div>

        <div className="campo-filtro-pedido">

          <label htmlFor="modalidade-pedido">
            Modalidade
          </label>

          <select
            id="modalidade-pedido"
            value={modalidade}
            onChange={(evento) =>
              setModalidade(evento.target.value)
            }
          >

            <option value="todos">
              Todas as modalidades
            </option>

            <option value="entrega">
              Entrega domiciliar
            </option>

            <option value="retirada">
              Retirada presencial
            </option>

          </select>

        </div>

        <div className="campo-filtro-pedido">

          <label htmlFor="ordenacao-pedido">
            Ordenar por
          </label>

          <select
            id="ordenacao-pedido"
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

            <option value="maior-valor">
              Maior valor
            </option>

            <option value="menor-valor">
              Menor valor
            </option>

          </select>

        </div>

        <button
          type="button"
          className="botao-limpar-filtros"
          onClick={limparFiltros}
        >
          Limpar filtros
        </button>

      </section>

      {/* QUANTIDADE DE RESULTADOS */}

      <div
        className="pedidos-resultados"
        role="status"
      >
        {pedidosFiltrados.length} de{" "}
        {pedidos.length} pedido(s) encontrado(s).
      </div>

      {/* NENHUM RESULTADO */}

      {pedidosFiltrados.length === 0 && (

        <section className="pedidos-sem-resultados">

          <h2>🔎 Nenhum pedido encontrado</h2>

          <p>
            Tente utilizar outros filtros.
          </p>

          <button
            type="button"
            className="botao"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>

        </section>

      )}

      {/* ====================================
         LISTA INDIVIDUAL DE PEDIDOS
         ==================================== */}

      <section className="lista-pedidos">

        {pedidosFiltrados.map((pedido) => (

          <CartaoPedido
            key={pedido.numero}
            pedido={pedido}
          />

        ))}

      </section>

      {/* AVISO ACADEMICO */}

      <section className="pedidos-aviso">

        <strong>
          🌱 Ambiente de demonstração acadêmica
        </strong>

        <p>
          Os pedidos são simulados, vinculados
          à conta do cliente e armazenados
          localmente neste navegador.
        </p>

        <p>
          Nenhum pagamento foi realizado
          e nenhuma solicitação real foi enviada
          aos produtores. O acompanhamento é local e simulado.
        </p>

        <small>
          A separação dos históricos é
          demonstrativa e não substitui
          a autenticação e autorização
          de um servidor real.
        </small>

      </section>

      {/* ACOES */}

      <div className="pedidos-acoes">

        <Link
          to="/catalogo"
          className="botao"
        >
          🛒 Continuar comprando
        </Link>

        <Link
          to="/perfil"
          className="pedidos-voltar"
        >
          👤 Minha conta
        </Link>

      </div>

    </main>
  );
}

/* ==========================================
   COMPONENTE CARTAO DO PEDIDO
   ========================================== */

function CartaoPedido({ pedido }) {
  const produtos = Array.isArray(
    pedido.produtos
  )
    ? pedido.produtos
    : [];

  const quantidadeProdutores =
    pedido.quantidadeProdutores ??
    new Set(
      produtos
        .map((produto) => produto.produtorId)
        .filter((id) => id != null)
    ).size;

  const quantidadeProdutos =
    pedido.quantidadeProdutos ??
    produtos.length;

  return (
    <article className="cartao-pedido">

      {/* CABECALHO DO CARTAO */}

      <header className="cartao-pedido-cabecalho">

        <div>

          <span className="pedido-legenda">
            Número do pedido
          </span>

          <h2 className="pedido-numero">
            {pedido.numero}
          </h2>

          <p className="pedido-data">
            📅 {formatarData(pedido.data)}
          </p>

          {pedido.clienteNome && (
            <small>
              👤 {pedido.clienteNome}
            </small>
          )}

        </div>

        <span className="pedido-status">
          {formatarStatus(statusGeral(pedido))}
        </span>

      </header>

      {/* INFORMACOES PRINCIPAIS */}

      <div className="cartao-pedido-informacoes">

        <div className="pedido-info">

          <span>Modalidade</span>

          <strong>

            {pedido.modalidade === "entrega"
              ? "🚚 "
              : "🏪 "}

            {formatarModalidade(
              pedido.modalidade
            )}

          </strong>

        </div>

        <div className="pedido-info">

          <span>Produtos diferentes</span>

          <strong>
            {quantidadeProdutos}
          </strong>

        </div>

        <div className="pedido-info">

          <span>Produtores</span>

          <strong>
            {quantidadeProdutores}
          </strong>

        </div>

      </div>

      {/* PRODUTOS */}

      <div className="cartao-pedido-produtos">

        <h3>Produtos do pedido</h3>

        {produtos.slice(0, 3).map(
          (produto, indice) => (

            <div
              className="pedido-produto"
              key={`${produto.id}-${indice}`}
            >

              {produto.foto && (
                <img
                  src={produto.foto}
                  alt={
                    produto.fotoAlt ||
                    produto.nome
                  }
                  loading="lazy"
                />
              )}

              <div className="pedido-produto-info">

                <strong>
                  {produto.nome}
                </strong>

                <small>
                  {produto.produtorNome ||
                    "Produtor local"}
                </small>

                <small>
                  Quantidade:{" "}
                  {produto.quantidade}
                  {" "}
                  {produto.unidadeNome || ""}
                </small>

              </div>

              <strong>

                {formatarMoeda(
                  (
                    produto.subtotalCentavos ??
                    Math.round(
                      Number(produto.precoCentavos || 0) *
                      Number(produto.quantidade || 0)
                    )
                  ) / 100
                )}

              </strong>

            </div>

          )
        )}

        {produtos.length > 3 && (

          <p className="pedido-mais-produtos">

            + {produtos.length - 3} outro(s)
            produto(s).

          </p>

        )}

      </div>

      <section className="cartao-pedido-produtos">
        <h3>Acompanhamento por produtor</h3>
        {situacoesProdutores(pedido).length === 0 && <p>Sem acompanhamento individual disponível.</p>}
        {situacoesProdutores(pedido).map(p => (
          <div className="pedido-linha" key={p.id} style={{flexWrap: "wrap", gap: "8px"}}>
            <div><strong>{p.nome}</strong><br /><small>{formatarData(p.atualizadoEm)}</small></div>
            <span>{formatarStatus(p.status)}</span>
          </div>
        ))}
      </section>

      {/* RESUMO FINANCEIRO */}

      <div className="cartao-pedido-financeiro">

        <div className="pedido-linha">

          <span>Subtotal</span>

          <strong>
            {formatarMoeda(
              Number(
                pedido.subtotalCentavos || 0
              ) / 100
            )}
          </strong>

        </div>

        <div className="pedido-linha">

          <span>Frete</span>

          <strong>

            {pedido.freteCentavos === 0
              ? "Grátis"
              : pedido.freteCentavos == null
                ? "Não informado"
                : formatarMoeda(
                    pedido.freteCentavos / 100
                  )}

          </strong>

        </div>

        <div className="pedido-total">

          <span>Total do pedido</span>

          <strong>

            {formatarMoeda(
              Number(
                pedido.totalCentavos || 0
              ) / 100
            )}

          </strong>

        </div>

      </div>

      {/* ACOES DO CARTAO */}

      <footer className="cartao-pedido-acoes">

        <Link
          className="botao"
          to={`/pedido/${encodeURIComponent(
            pedido.numero
          )}`}
        >
          Visualizar detalhes →
        </Link>

      </footer>

    </article>
  );
}

/* ==========================================
   FIM DO ARQUIVO PEDIDOS.JSX
   AGROFEIRA REACT - ETAPA 12.15.9
   ========================================== */
