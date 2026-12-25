
/* ==========================================
   AGROFEIRA REACT
   DASHBOARD DO PRODUTOR RURAL
   ETAPA 12.6
   Arquivo: src/paginas/PainelProdutor.jsx
   ========================================== */

import {
  useState,
  useMemo,
  useEffect,
} from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* FORMATAR MOEDA */

function formatarValor(centavos = 0) {
  return (Number(centavos || 0) / 100)
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
}

/* FORMATAR DATA */

function formatarData(data) {
  const registro = new Date(data);

  if (Number.isNaN(registro.getTime())) {
    return "Não informado";
  }

  return registro.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/* FORMATAR STATUS */

function formatarStatus(status) {
  const estados = {
    simulado: "Novo pedido",
    confirmado: "Confirmado",
    preparando: "Em preparação",
    enviado: "Enviado",
    "pronto-retirada": "Pronto para retirada",
    entregue: "Entregue",
    cancelado: "Cancelado",
  };

  return estados[status] || "Registrado";
}

/* FORMATAR QUANTIDADE */

function formatarQuantidade(valor) {
  return Number(valor || 0)
    .toLocaleString("pt-BR", {
      maximumFractionDigits: 3,
    });
}

/* GERAR CHAVE DA DATA LOCAL */

function chaveData(data) {
  const ano = data.getFullYear();

  const mes = String(
    data.getMonth() + 1
  ).padStart(2, "0");

  const dia = String(
    data.getDate()
  ).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

/* ==========================================
   COMPONENTE DE INDICADORES
   ========================================== */

function Indicador({
  icone,
  titulo,
  valor,
  descricao,
  destaque = "",
}) {
  return (
    <article
      className={
        `produtor-indicador ${destaque}`
      }
    >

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
   GRAFICO DE VENDAS SIMULADAS
   ========================================== */

function GraficoVendas({
  pedidos,
  periodo,
}) {

  const dados = useMemo(() => {

    const dias = Number(periodo);

    const hoje = new Date();

    const registros = new Map();

    for (let i = dias - 1; i >= 0; i--) {

      const data = new Date(hoje);

      data.setDate(hoje.getDate() - i);

      const chave = chaveData(data);

      registros.set(chave, {

        chave,

        legenda: data.toLocaleDateString(
          "pt-BR",
          {
            day: "2-digit",
            month: "2-digit",
          }
        ),

        valor: 0,

        pedidos: 0,

      });
    }

    pedidos.forEach((pedido) => {

      if (pedido.status === "cancelado") {
        return;
      }

      const data = new Date(pedido.data);

      if (Number.isNaN(data.getTime())) {
        return;
      }

      const chave = chaveData(data);

      if (!registros.has(chave)) {
        return;
      }

      const registro = registros.get(chave);

      registro.valor += Number(
        pedido.subtotalCentavos || 0
      );

      registro.pedidos += 1;

    });

    return Array.from(registros.values());

  }, [pedidos, periodo]);

  const maiorValor = Math.max(
    1,
    ...dados.map((item) => item.valor)
  );

  const total = dados.reduce(
    (soma, item) => soma + item.valor,
    0
  );

  const quantidadePedidos = dados.reduce(
    (soma, item) => soma + item.pedidos,
    0
  );

  return (
    <div className="produtor-grafico-vendas">

      <div className="produtor-grafico-resumo">

        <div>

          <span>Total no período</span>

          <strong>
            {formatarValor(total)}
          </strong>

        </div>

        <div>

          <span>Pedidos no período</span>

          <strong>
            {quantidadePedidos}
          </strong>

        </div>

      </div>

      {total === 0 && (

        <p className="produtor-grafico-vazio">

          Nenhuma venda simulada registrada
          neste período.

        </p>

      )}

      <div
        className="produtor-grafico-scroll"
        style={{ overflowX: "auto" }}
      >

        <div
          className="produtor-grafico-barras"
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "8px",
            minWidth: `${dados.length * 48}px`,
          }}
          aria-label="Gráfico diário de vendas simuladas"
        >

          {dados.map((item) => {

            const altura =
              item.valor > 0
                ? Math.max(
                    5,
                    item.valor / maiorValor * 100
                  )
                : 0;

            return (

              <div
                key={item.chave}
                className="produtor-grafico-coluna"
                style={{
                  flex: 1,
                  minWidth: "40px",
                  textAlign: "center",
                }}
                title={
                  `${item.legenda}: ` +
                  formatarValor(item.valor)
                }
              >

                <small
                  className="produtor-grafico-valor"
                >
                  {item.valor > 0
                    ? formatarValor(item.valor)
                    : "—"}
                </small>

                <div
                  className="produtor-grafico-trilho"
                  style={{
                    height: "160px",
                    display: "flex",
                    alignItems: "flex-end",
                    background: "var(--paleta-fundo-206)",
                    borderRadius: "6px",
                  }}
                >

                  <div
                    className="produtor-grafico-barra"
                    style={{
                      width: "100%",
                      height: `${altura}%`,
                      background: "linear-gradient(180deg, var(--paleta-fundo-207), var(--paleta-fundo-083))",
                      borderRadius: "6px 6px 0 0",
                      transition: "height 0.4s ease",
                    }}
                  />

                </div>

                <small
                  className="produtor-grafico-data"
                >
                  {item.legenda}
                </small>

              </div>
            );

          })}

        </div>

      </div>

      <p className="produtor-grafico-legenda">

        Valores dos produtos deste produtor,
        sem frete e sem pedidos cancelados.

      </p>

    </div>
  );
}

/* ==========================================
   DISTRIBUICAO DOS PEDIDOS
   ========================================== */

function DistribuicaoPedidos({ pedidos }) {

  const estados = [

    {
      id: "simulado",
      nome: "Novos pedidos",
      cor: "#d4a447",
    },

    {
      id: "confirmado",
      nome: "Confirmados",
      cor: "#5086b7",
    },

    {
      id: "preparando",
      nome: "Em preparação",
      cor: "#e49b43",
    },

    {
      id: "enviado",
      nome: "Enviados",
      cor: "#6c7dbd",
    },

    {
      id: "pronto-retirada",
      nome: "Prontos para retirada",
      cor: "#42a39a",
    },

    {
      id: "entregue",
      nome: "Entregues",
      cor: "#397b45",
    },

    {
      id: "cancelado",
      nome: "Cancelados",
      cor: "#c65a5a",
    },

  ];

  const total = pedidos.length;

  return (
    <div className="produtor-distribuicao">

      <div className="produtor-distribuicao-total">

        <strong>{total}</strong>

        <span>Pedidos registrados</span>

      </div>

      {estados.map((estado) => {

        const quantidade = pedidos.filter(
          (pedido) =>
            pedido.status === estado.id
        ).length;

        const percentual =
          total > 0
            ? quantidade / total * 100
            : 0;

        return (

          <div
            key={estado.id}
            className="produtor-distribuicao-item"
          >

            <div className="produtor-distribuicao-info">

              <span>{estado.nome}</span>

              <strong>
                {quantidade}
              </strong>

            </div>

            <div
              className="produtor-distribuicao-trilho"
              style={{
                height: "8px",
                background: "var(--paleta-fundo-132)",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >

              <div
                style={{
                  height: "100%",
                  width: `${percentual}%`,
                  background: estado.cor,
                  borderRadius: "10px",
                  transition: "width 0.4s ease",
                }}
              />

            </div>

          </div>

        );

      })}

    </div>
  );
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function PainelProdutor() {

  const navigate = useNavigate();

  const {
    produtor,
    autenticado,
    produtos,
    pedidosRecebidos,
    indicadores,
    erro,
    erroPedidos,
    atualizarPedidos,
    logout,
  } = useProdutor();

  const [periodo, setPeriodo] =
    useState("7");

  const [mensagem, setMensagem] =
    useState("");

  const [menuAberto, setMenuAberto] =
    useState(false);

  /* ATUALIZAR PEDIDOS AO ABRIR */

  // Sincroniza o painel do produtor com pedidos registrados no localStorage.
  useEffect(() => {

    if (autenticado) {
      atualizarPedidos();
    }

    // Atualiza na entrada do produtor.
    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [autenticado, produtor?.id]);

  /* PRODUTOS COM ESTOQUE CRITICO */

  const alertasEstoque = useMemo(() => {

    return produtos
      .filter(
        (produto) =>
          produto.ativo !== false &&
          produto.estoque <=
            (produto.estoqueMinimo ?? 5)
      )
      .sort(
        (a, b) => a.estoque - b.estoque
      );

  }, [produtos]);

  /* PRODUTOS RECENTES */

  const produtosRecentes = useMemo(() => {

    return [...produtos]
      .filter(
        (produto) =>
          produto.ativo !== false
      )
      .sort(
        (a, b) =>
          new Date(b.criadoEm).getTime() -
          new Date(a.criadoEm).getTime()
      )
      .slice(0, 5);

  }, [produtos]);

  /* PEDIDOS RECENTES */

  const pedidosRecentes = useMemo(() => {

    return [...pedidosRecebidos]
      .sort(
        (a, b) =>
          new Date(b.data).getTime() -
          new Date(a.data).getTime()
      )
      .slice(0, 5);

  }, [pedidosRecebidos]);

  /* PROTEGER ROTA */

  if (!autenticado || !produtor) {

    return (
      <Navigate
        to="/login-produtor"
        replace
      />
    );

  }

  const primeiroNome =
    produtor.nome?.trim().split(/\s+/)[0] ||
    "Produtor";

  /* ENCERRAR SESSAO */

  function sair() {

    const confirmar = window.confirm(
      "Deseja sair do painel do produtor?"
    );

    if (!confirmar) return;

    const resultado = logout();

    if (!resultado.sucesso) {

      setMensagem(resultado.mensagem);

      return;
    }

    navigate("/login-produtor", {
      replace: true,
    });
  }

  /* ATUALIZAR DASHBOARD */

  function atualizarPainel() {

    atualizarPedidos();

    setMensagem(
      "Consulta dos pedidos atualizada."
    );

  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section className="pagina-produtor">

      <div className="produtor-painel-layout">

        {/* MENU LATERAL */}

        <aside
          className={
            "produtor-sidebar " +
            (menuAberto
              ? "produtor-sidebar-aberta"
              : "")
          }
        >

          <div className="produtor-sidebar-marca">

            <span>🌱</span>

            <div>

              <strong>AgroFeira</strong>

              <small>Portal do produtor</small>

            </div>

          </div>

          <div className="produtor-sidebar-perfil">

            <div className="produtor-avatar">

              {primeiroNome
                .charAt(0)
                .toUpperCase()}

            </div>

            <div>

              <strong>
                {produtor.nome}
              </strong>

              <small>
                {produtor.propriedade}
              </small>

            </div>

          </div>

          <nav
            className="produtor-sidebar-menu"
            aria-label="Menu do produtor"
          >

            <span className="produtor-menu-titulo">

              GERENCIAMENTO

            </span>

            <Link
              to="/painel-produtor"
              className="produtor-menu-ativo"
              aria-current="page"
            >
              📊 Dashboard
            </Link>

            <Link to="/painel-produtor/produtos">
              🥬 Meus produtos
            </Link>

            <Link to="/painel-produtor/produtos/novo">
              ➕ Novo produto
            </Link>

            <Link to="/painel-produtor/estoque">
              📦 Estoque
            </Link>

            <Link to="/painel-produtor/pedidos">
              📋 Pedidos recebidos
            </Link>

            <span className="produtor-menu-titulo">

              CONFIGURAÇÕES

            </span>

            <Link to="/painel-produtor/perfil">
              👨‍🌾 Minha propriedade
            </Link>

            <Link to="/painel-produtor/perfil#logistica">
              🚚 Logística
            </Link>

            <Link to="/catalogo">
              🛒 Ver catálogo
            </Link>

            <Link to="/">
              🏠 Página inicial
            </Link>

          </nav>

          <button
            type="button"
            className="produtor-botao-sair"
            onClick={sair}
          >

            🚪 Sair do painel

          </button>

          <div className="produtor-sidebar-rodape">

            <small>AgroFeira React</small>

            <small>Protótipo acadêmico</small>

          </div>

        </aside>

        {/* CONTEUDO DO DASHBOARD */}

        <div className="produtor-painel-conteudo">

          {/* CABECALHO */}

          <header className="produtor-painel-cabecalho">

            <div>

              <button
                type="button"
                className="produtor-menu-mobile"
                aria-expanded={menuAberto}
                onClick={() =>
                  setMenuAberto(
                    (anterior) => !anterior
                  )
                }
              >
                ☰ Menu
              </button>

              <span className="produtor-painel-etiqueta">

                PORTAL DO PRODUTOR

              </span>

              <h1>
                Olá, {primeiroNome}! 👋
              </h1>

              <p>
                Acompanhe o desempenho
                da sua propriedade rural.
              </p>

            </div>

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={atualizarPainel}
            >

              🔄 Atualizar painel

            </button>

          </header>

          {/* MENSAGENS */}

          {(erro || erroPedidos) && (

            <div
              className="produtor-mensagem-erro"
              role="alert"
            >
              {erro || erroPedidos}
            </div>

          )}

          {mensagem && (

            <div
              className="produtor-mensagem"
              role="status"
            >
              {mensagem}
            </div>

          )}

          {/* BANNER DA PROPRIEDADE */}

          <section className="produtor-banner">

            <div>

              <span>
                🌾 AGRICULTURA FAMILIAR
              </span>

              <h2>
                {produtor.propriedade}
              </h2>

              <p>

                📍 {produtor.comunidade}

                {" — "}

                {produtor.cidade}

                {" / "}

                {produtor.uf}

              </p>

              <Link
                to="/painel-produtor/perfil"
                className="produtor-banner-link"
              >

                Gerenciar propriedade →

              </Link>

            </div>

            <div
              className="produtor-banner-icone"
              aria-hidden="true"
            >

              🚜

            </div>

          </section>

          {/* INDICADORES PRINCIPAIS */}

          <section className="produtor-indicadores">

            <Indicador
              icone="🥬"
              titulo="Produtos ativos"
              valor={indicadores.produtosAtivos}
              descricao={
                `${indicadores.totalProdutos} cadastrados`
              }
            />

            <Indicador
              icone="📋"
              titulo="Pedidos recebidos"
              valor={indicadores.totalPedidos}
              descricao={
                `${indicadores.pedidosPendentes} em processamento inicial`
              }
            />

            <Indicador
              icone="💰"
              titulo="Vendas simuladas"
              valor={formatarValor(
                indicadores.vendasCentavos
              )}
              descricao="Pedidos não cancelados"
            />

            <Indicador
              icone="⚠️"
              titulo="Estoque baixo"
              valor={indicadores.estoqueBaixo}
              descricao={
                `${indicadores.produtosEsgotados} esgotados`
              }
              destaque={
                alertasEstoque.length > 0
                  ? "produtor-indicador-alerta"
                  : ""
              }
            />

            <Indicador
              icone="✅"
              titulo="Pedidos entregues"
              valor={indicadores.pedidosEntregues}
              descricao="Pedidos concluídos"
            />

            <Indicador
              icone="📈"
              titulo="Vendas concluídas"
              valor={formatarValor(
                indicadores.vendasConcluidasCentavos
              )}
              descricao="Total simulado entregue"
            />

            <Indicador
              icone="🌱"
              titulo="Produtos disponíveis"
              valor={indicadores.produtosDisponiveis}
              descricao="Com estoque e ativos"
            />

            <Indicador
              icone="⏸️"
              titulo="Produtos inativos"
              valor={indicadores.produtosInativos}
              descricao="Desativados no cadastro"
            />

          </section>

          {/* GRAFICOS */}

          <div className="produtor-dashboard-grid">

            <section className="produtor-painel-cartao">

              <div className="produtor-cartao-cabecalho">

                <div>

                  <h2>📈 Vendas simuladas</h2>

                  <p>
                    Evolução dos pedidos por dia.
                  </p>

                </div>

                <select
                  aria-label="Período do gráfico"
                  value={periodo}
                  onChange={(evento) =>
                    setPeriodo(evento.target.value)
                  }
                >

                  <option value="7">
                    Últimos 7 dias
                  </option>

                  <option value="15">
                    Últimos 15 dias
                  </option>

                  <option value="30">
                    Últimos 30 dias
                  </option>

                </select>

              </div>

              <GraficoVendas
                pedidos={pedidosRecebidos}
                periodo={periodo}
              />

            </section>

            <section className="produtor-painel-cartao">

              <div className="produtor-cartao-cabecalho">

                <div>

                  <h2>📊 Situação dos pedidos</h2>

                  <p>
                    Distribuição por status.
                  </p>

                </div>

              </div>

              <DistribuicaoPedidos
                pedidos={pedidosRecebidos}
              />

            </section>

          </div>

          {/* ATALHOS */}

          <section className="produtor-painel-cartao">

            <div className="produtor-cartao-cabecalho">

              <div>

                <h2>⚡ Acesso rápido</h2>

                <p>
                  Principais ferramentas
                  de gerenciamento.
                </p>

              </div>

            </div>

            <div className="produtor-atalhos">

              <Link
                to="/painel-produtor/produtos/novo"
                className="produtor-atalho"
              >

                <span>➕</span>

                <strong>Novo produto</strong>

                <small>
                  Cadastrar produto
                </small>

              </Link>

              <Link
                to="/painel-produtor/produtos"
                className="produtor-atalho"
              >

                <span>🥬</span>

                <strong>Meus produtos</strong>

                <small>
                  Editar preços e safras
                </small>

              </Link>

              <Link
                to="/painel-produtor/estoque"
                className="produtor-atalho"
              >

                <span>📦</span>

                <strong>Estoque</strong>

                <small>
                  Entrada e saída
                </small>

              </Link>

              <Link
                to="/painel-produtor/pedidos"
                className="produtor-atalho"
              >

                <span>📋</span>

                <strong>Pedidos</strong>

                <small>
                  Gerenciar recebimentos
                </small>

              </Link>

              <Link
                to="/painel-produtor/perfil#logistica"
                className="produtor-atalho"
              >

                <span>🚚</span>

                <strong>Logística</strong>

                <small>
                  Entrega e retirada
                </small>

              </Link>

              <Link
                to="/painel-produtor/perfil"
                className="produtor-atalho"
              >

                <span>👨‍🌾</span>

                <strong>Minha propriedade</strong>

                <small>
                  Atualizar cadastro
                </small>

              </Link>

            </div>

          </section>

          {/* ALERTAS DE ESTOQUE */}

          <section className="produtor-painel-cartao">

            <div className="produtor-cartao-cabecalho">

              <div>

                <h2>⚠️ Alertas de estoque</h2>

                <p>
                  Produtos que precisam
                  de reposição.
                </p>

              </div>

              <Link to="/painel-produtor/estoque">

                Gerenciar estoque →

              </Link>

            </div>

            {alertasEstoque.length === 0 ? (

              <div className="produtor-estado-vazio">

                <span>✅</span>

                <h3>
                  Nenhum alerta de estoque
                </h3>

                <p>

                  {produtos.length === 0
                    ? "Cadastre produtos para acompanhar o estoque."
                    : "Não há produtos ativos com estoque crítico."}

                </p>

              </div>

            ) : (

              <div className="produtor-alertas-lista">

                {alertasEstoque.map((produto) => (

                  <article
                    key={produto.id}
                    className="produtor-alerta-item"
                  >

                    <div>

                      <strong>
                        {produto.nome}
                      </strong>

                      <p>

                        Estoque atual:{" "}

                        {formatarQuantidade(
                          produto.estoque
                        )}

                        {" "}

                        {produto.unidadeNome}

                      </p>

                      <small>

                        Estoque mínimo:{" "}

                        {formatarQuantidade(
                          produto.estoqueMinimo ?? 5
                        )}

                      </small>

                    </div>

                    <span
                      className={
                        produto.estoque === 0
                          ? "produtor-status-esgotado"
                          : "produtor-status-alerta"
                      }
                    >

                      {produto.estoque === 0
                        ? "Esgotado"
                        : "Estoque baixo"}

                    </span>

                  </article>

                ))}

              </div>

            )}

          </section>

          {/* PRODUTOS RECENTES */}

          <section className="produtor-painel-cartao">

            <div className="produtor-cartao-cabecalho">

              <div>

                <h2>🥬 Produtos recentes</h2>

                <p>
                  Últimos produtos cadastrados.
                </p>

              </div>

              <Link to="/painel-produtor/produtos">

                Ver todos →

              </Link>

            </div>

            {produtosRecentes.length === 0 ? (

              <div className="produtor-estado-vazio">

                <span>🌱</span>

                <h3>
                  Nenhum produto cadastrado
                </h3>

                <p>
                  Comece cadastrando os produtos
                  da sua propriedade.
                </p>

                <Link
                  to="/painel-produtor/produtos/novo"
                  className="produtor-botao-primario"
                >

                  Cadastrar primeiro produto

                </Link>

              </div>

            ) : (

              <div className="produtor-tabela-scroll">

                <table className="produtor-tabela">

                  <thead>

                    <tr>

                      <th>Produto</th>

                      <th>Categoria</th>

                      <th>Preço</th>

                      <th>Estoque</th>

                      <th>Status</th>

                      <th>Ação</th>

                    </tr>

                  </thead>

                  <tbody>

                    {produtosRecentes.map(
                      (produto) => (

                        <tr key={produto.id}>

                          <td>

                            <div className="produtor-tabela-produto">

                              {produto.foto ? (

                                <img
                                  src={produto.foto}
                                  alt={
                                    produto.fotoAlt ||
                                    produto.nome
                                  }
                                  loading="lazy"
                                  width="48"
                                  height="48"
                                />

                              ) : (

                                <span>🌱</span>

                              )}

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

                            {formatarValor(
                              produto.precoCentavos
                            )}

                          </td>

                          <td>

                            {formatarQuantidade(
                              produto.estoque
                            )}

                            {" "}

                            {produto.unidadeNome}

                          </td>

                          <td>

                            {produto.estoque === 0
                              ? "Esgotado"
                              : produto.disponivel === false
                                ? "Indisponível"
                                : "Disponível"}

                          </td>

                          <td>

                            <Link
                              to={
                                "/painel-produtor/produtos/" +
                                encodeURIComponent(
                                  produto.id
                                ) +
                                "/editar"
                              }
                            >

                              Editar

                            </Link>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* PEDIDOS RECENTES */}

          <section className="produtor-painel-cartao">

            <div className="produtor-cartao-cabecalho">

              <div>

                <h2>📋 Pedidos recentes</h2>

                <p>
                  Últimos pedidos recebidos
                  pela propriedade.
                </p>

              </div>

              <Link to="/painel-produtor/pedidos">

                Ver todos →

              </Link>

            </div>

            {pedidosRecentes.length === 0 ? (

              <div className="produtor-estado-vazio">

                <span>📦</span>

                <h3>
                  Nenhum pedido recebido
                </h3>

                <p>
                  Os pedidos aparecerão aqui
                  quando os clientes realizarem
                  compras simuladas dos seus produtos.
                </p>

              </div>

            ) : (

              <div className="produtor-tabela-scroll">

                <table className="produtor-tabela">

                  <thead>

                    <tr>

                      <th>Pedido</th>

                      <th>Data</th>

                      <th>Produtos</th>

                      <th>Modalidade</th>

                      <th>Subtotal</th>

                      <th>Status</th>

                    </tr>

                  </thead>

                  <tbody>

                    {pedidosRecentes.map(
                      (pedido) => (

                        <tr key={pedido.numero}>

                          <td>

                            <strong
                              title={pedido.numero}
                            >

                              {String(pedido.numero)
                                .slice(0, 18)}...

                            </strong>

                          </td>

                          <td>
                            {formatarData(pedido.data)}
                          </td>

                          <td>
                            {pedido.quantidadeProdutos}
                          </td>

                          <td>

                            {pedido.modalidade === "entrega"
                              ? "🚚 Entrega"
                              : "🏪 Retirada"}

                          </td>

                          <td>

                            {formatarValor(
                              pedido.subtotalCentavos
                            )}

                          </td>

                          <td>

                            <span
                              className={
                                "produtor-status " +
                                `status-${pedido.status}`
                              }
                            >

                              {formatarStatus(
                                pedido.status
                              )}

                            </span>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* AVISO ACADEMICO */}

          <section className="produtor-aviso">

            <strong>
              🌱 AgroFeira — Ambiente acadêmico
            </strong>

            <p>
              Os indicadores são calculados a partir
              dos registros armazenados neste navegador.
              Nenhuma transação financeira real
              é realizada.
            </p>

          </section>

          {/* RODAPE */}

          <footer className="produtor-painel-rodape">

            <strong>AgroFeira</strong>

            <p>
              Tecnologia a serviço
              da agricultura familiar.
            </p>

            <small>
              Paragominas — Pará
            </small>

          </footer>

        </div>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO PAINEL DO PRODUTOR
   AGROFEIRA REACT - ETAPA 12.6
   ========================================== */
