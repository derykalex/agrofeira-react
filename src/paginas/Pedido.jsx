
/* ==========================================
   AGROFEIRA REACT
   DETALHES INDIVIDUAIS DO PEDIDO
   ETAPA 12.15.10
   Arquivo: src/paginas/Pedido.jsx
   ========================================== */

import {
  useState,
  useEffect,
  useMemo,
} from "react";

import {
  Link,
  useParams,
} from "react-router";

import useCliente from "../hooks/useCliente.js";
import { EVENTO_DADOS } from "../api.js";

import {
  formatarMoeda,
} from "../utils/calcularFrete.js";

/* CONFIGURACAO DO ARMAZENAMENTO */

const CHAVE_PEDIDOS = "agrofeira-pedidos";

/* FORMATAR DATA */

function formatarData(data) {
  const registro = new Date(data);

  if (Number.isNaN(registro.getTime())) {
    return "Data não informada";
  }

  return registro.toLocaleString("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

/* FORMATAR VALORES EM CENTAVOS */

function formatarValor(centavos) {
  if (
    centavos == null ||
    !Number.isFinite(Number(centavos))
  ) {
    return "Não informado";
  }

  return formatarMoeda(
    Number(centavos) / 100
  );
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

/* Combinar o histórico geral com os eventos de cada produtor. */
function historicoIntegrado(pedido) {
  const eventos = (Array.isArray(pedido.historico) ? pedido.historico : [])
    .filter(evento => evento && typeof evento === "object")
    .map(evento => ({ ...evento, produtorNome: null }));
  for (const produtor of situacoesProdutores(pedido)) {
    const registro = pedido.statusPorProdutor?.[produtor.id];
    const historico = Array.isArray(registro?.historico) ? registro.historico : [];
    for (const evento of historico) {
      if (!evento || typeof evento !== "object") continue;
      eventos.push({ ...evento, produtorNome: produtor.nome,
        descricao: `Situação do produtor: ${formatarStatus(evento.status)}.` });
    }
    if (registro?.status && registro.atualizadoEm && !historico.some(e => e?.status === registro.status)) {
      eventos.push({ status: registro.status, data: registro.atualizadoEm,
        produtorNome: produtor.nome, descricao: `Situação do produtor: ${formatarStatus(registro.status)}.` });
    }
  }
  return eventos.sort((a,b) => (Date.parse(a.data) || 0) - (Date.parse(b.data) || 0));
}

/* AGRUPAR PRODUTOS POR PRODUTOR */

function agruparProdutos(produtos = []) {
  const grupos = new Map();

  produtos.forEach((produto) => {
    const id = String(
      produto.produtorId ??
      produto.produtorNome ??
      "desconhecido"
    );

    if (!grupos.has(id)) {
      grupos.set(id, {
        id,

        nome:
          produto.produtorNome ||
          "Produtor local",

        produtos: [],

        subtotalCentavos: 0,
      });
    }

    const grupo = grupos.get(id);

    const subtotal = Math.round(
      Number(
        produto.subtotalCentavos ??
        (
          Number(produto.precoCentavos || 0) *
          Number(produto.quantidade || 0)
        )
      )
    );

    grupo.produtos.push({
      ...produto,
      subtotalCentavos: subtotal,
    });

    grupo.subtotalCentavos += subtotal;
  });

  return Array.from(grupos.values());
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function Pedido() {
  const { numero } = useParams();

  const {
    cliente,
    autenticado,
  } = useCliente();

  /* VERIFICAR AUTENTICACAO */

  if (!autenticado || !cliente?.id) {
    return (
      <main className="pagina-pedido">

        <section className="pedidos-vazio">

          <div className="icone-pedidos">
            👤
          </div>

          <h1>Acesse sua conta</h1>

          <p>
            Entre na sua conta AgroFeira
            para consultar os detalhes
            dos seus pedidos.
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
            to="/catalogo"
            className="pedidos-voltar"
          >
            Explorar catálogo
          </Link>

        </section>

      </main>
    );
  }

  /* ISOLAR ESTADO POR CLIENTE E PEDIDO */

  return (
    <DetalhePedidoCliente
      key={`${cliente.id}-${numero}`}
      cliente={cliente}
      numero={numero}
    />
  );
}

/* ==========================================
   DETALHES DO PEDIDO AUTORIZADO
   ========================================== */

function DetalhePedidoCliente({
  cliente,
  numero,
}) {
  const [pedido, setPedido] =
    useState(null);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState("");

  const [tentativa, setTentativa] =
    useState(0);

  const [mensagem, setMensagem] =
    useState("");

  const clienteId = cliente.id;

  /* ========================================
     CONSULTAR PEDIDO DO CLIENTE
     ======================================== */

  useEffect(() => {
    function carregarPedido() {
      setCarregando(true);
      setErro("");
      setPedido(null);
      setMensagem("");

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

        /* VERIFICAR NUMERO E PROPRIEDADE */

        const encontrado = registros.find(
          (registro) =>
            registro &&
            typeof registro === "object" &&
            registro.numero &&
            String(registro.numero) ===
              String(numero) &&
            registro.clienteId === clienteId
        );

        setPedido(encontrado || null);

      } catch (error) {
        console.error(
          "Erro ao consultar pedido:",
          error
        );

        setPedido(null);

        setErro(
          "Não foi possível recuperar " +
          "os dados do pedido."
        );

      } finally {
        setCarregando(false);
      }
    }

    carregarPedido();

    function atualizarPedido(evento) {
      if (
        evento.key === CHAVE_PEDIDOS ||
        evento.key === null
      ) {
        carregarPedido();
      }
    }

    function atualizarEvento(evento) {
      if (evento.detail?.chave == null || evento.detail.chave === CHAVE_PEDIDOS) carregarPedido();
    }
    window.addEventListener(EVENTO_DADOS, atualizarEvento);
    window.addEventListener("focus", carregarPedido);

    window.addEventListener(
      "storage",
      atualizarPedido
    );

    return () => {
      window.removeEventListener(EVENTO_DADOS, atualizarEvento);
      window.removeEventListener("focus", carregarPedido);
      window.removeEventListener(
        "storage",
        atualizarPedido
      );
    };

  }, [numero, clienteId, tentativa]);

  /* ========================================
     VERIFICACAO DE PROPRIEDADE
     ======================================== */

  const pedidoAutorizado =
    Boolean(
      pedido &&
      pedido.clienteId === clienteId &&
      String(pedido.numero) === String(numero)
    );

  /* AGRUPAMENTO DOS PRODUTOS */

  const grupos = useMemo(() => {
    if (!pedidoAutorizado) {
      return [];
    }

    const produtos = Array.isArray(
      pedido?.produtos
    )
      ? pedido.produtos
      : [];

    return agruparProdutos(produtos);

  }, [pedido, pedidoAutorizado]);

  /* ========================================
     COPIAR NUMERO DO PEDIDO
     ======================================== */

  async function copiarNumero() {
    if (!pedidoAutorizado) return;

    try {
      await navigator.clipboard.writeText(
        pedido.numero
      );

      setMensagem(
        "✓ Número do pedido copiado!"
      );

    } catch (error) {
      console.error(error);

      setMensagem(
        "Não foi possível copiar automaticamente."
      );
    }
  }

  /* IMPRIMIR COMPROVANTE */

  function imprimirPedido() {
    if (!pedidoAutorizado) return;

    window.print();
  }

  /* ========================================
     COMPARTILHAR RESUMO
     ======================================== */

  async function compartilharPedido() {
    if (!pedidoAutorizado) return;

    const texto = [
      "AGROFEIRA - RESUMO DO PEDIDO",

      "",

      `Pedido: ${pedido.numero}`,

      `Data: ${formatarData(pedido.data)}`,

      `Modalidade: ${formatarModalidade(
        pedido.modalidade
      )}`,

      `Status: ${formatarStatus(
        statusGeral(pedido)
      )}`,

      "",

      ...situacoesProdutores(pedido).map(p => `${p.nome}: ${formatarStatus(p.status)}`),
      "",
      `Subtotal: ${formatarValor(
        pedido.subtotalCentavos
      )}`,

      `Frete: ${
        pedido.freteCentavos === 0
          ? "Grátis"
          : formatarValor(
              pedido.freteCentavos
            )
      }`,

      `Total: ${formatarValor(
        pedido.totalCentavos
      )}`,

      "",

      "Pedido simulado para fins acadêmicos.",

      "Nenhum pagamento foi realizado.",

    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Pedido AgroFeira",
          text: texto,
        });

      } else {
        await navigator.clipboard.writeText(
          texto
        );

        setMensagem(
          "✓ Resumo do pedido copiado!"
        );
      }

    } catch (error) {
      if (error.name !== "AbortError") {
        setMensagem(
          "Não foi possível compartilhar o pedido."
        );
      }
    }
  }

  /* ========================================
     CARREGAMENTO
     ======================================== */

  if (carregando) {
    return (
      <main className="pagina-pedido">

        <section
          className="pedidos-carregando"
          role="status"
        >

          <h1>📦 Carregando pedido...</h1>

          <p>
            Consultando as informações
            da sua compra.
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
      <main className="pagina-pedido">

        <section
          className="pedidos-erro"
          role="alert"
        >

          <h1>Não foi possível continuar</h1>

          <p>{erro}</p>

          <button
            type="button"
            className="botao"
            onClick={() =>
              setTentativa(
                (valor) => valor + 1
              )
            }
          >
            Tentar novamente
          </button>

          <Link
            to="/pedidos"
            className="pedidos-voltar"
          >
            Voltar aos meus pedidos
          </Link>

        </section>

      </main>
    );
  }

  /* ========================================
     PEDIDO INDISPONIVEL PARA A CONTA
     ======================================== */

  if (!pedidoAutorizado) {
    return (
      <main className="pagina-pedido">

        <section className="pedidos-vazio">

          <div className="icone-pedidos">
            🔒
          </div>

          <h1>Pedido indisponível</h1>

          <p>
            O pedido solicitado não foi encontrado
            no histórico da sua conta.
          </p>

          <p>
            Você pode consultar os pedidos
            vinculados ao seu cadastro.
          </p>

          <Link
            to="/pedidos"
            className="botao"
          >
            📋 Consultar meus pedidos
          </Link>

          <Link
            to="/perfil"
            className="pedidos-voltar"
          >
            👤 Minha conta
          </Link>

          <Link
            to="/catalogo"
            className="pedidos-voltar"
          >
            Explorar catálogo
          </Link>

        </section>

      </main>
    );
  }

  /* ========================================
     INFORMACOES COMPLEMENTARES
     ======================================== */

  const endereco = pedido.endereco || {};

  const retiradas = Array.isArray(
    pedido.detalhesRetirada
  )
    ? pedido.detalhesRetirada
    : [];

  const historico = historicoIntegrado(pedido);
  const situacoes = situacoesProdutores(pedido);
  const status = statusGeral(pedido);

  const quantidadeProdutos =
    pedido.quantidadeProdutos ??
    grupos.reduce(
      (total, grupo) =>
        total + grupo.produtos.length,
      0
    );

  const quantidadeProdutores =
    pedido.quantidadeProdutores ??
    grupos.length;

  const nomeComprador =
    pedido.clienteNome ||
    pedido.cliente?.nome ||
    cliente.nome;

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <main className="pagina-pedido">

      {/* CABECALHO */}

      <header className="pedido-detalhe-cabecalho">

        <Link
          to="/pedidos"
          className="pedidos-voltar"
        >
          ← Voltar aos meus pedidos
        </Link>

        <h1>📦 Detalhes do pedido</h1>

        <p>
          Consulte todas as informações
          da sua compra simulada.
        </p>

      </header>

      {/* IDENTIFICACAO DO PEDIDO */}

      <section className="pedido-identificacao">

        <div className="pedido-identificacao-topo">

          <div>

            <span className="pedido-legenda">
              Número do pedido
            </span>

            <h2 className="pedido-numero">
              {pedido.numero}
            </h2>

          </div>

          <span className="pedido-status">
            {formatarStatus(status)}
          </span>

        </div>

        <p>
          📅 Registrado em:{" "}
          {formatarData(pedido.data)}
        </p>

        <p>
          👤 Comprador:{" "}
          <strong>{nomeComprador}</strong>
        </p>

        <button
          type="button"
          className="botao-copiar-pedido"
          onClick={copiarNumero}
        >
          📋 Copiar número
        </button>
        <button type="button" className="botao-copiar-pedido"
          onClick={() => setTentativa(v => v + 1)}>Atualizar pedido</button>

        {mensagem && (
          <p
            className="pedido-mensagem"
            role="status"
          >
            {mensagem}
          </p>
        )}

      </section>

      {/* ====================================
         IDENTIFICACAO DO COMPRADOR
         ==================================== */}

      <section
        className="pedido-secao"
        style={{
          marginBottom: "24px",
        }}
      >

        <h2>👤 Identificação do comprador</h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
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
            {nomeComprador
              ?.trim()
              .charAt(0)
              .toUpperCase() || "C"}
          </div>

          <div
            style={{
              flex: 1,
              minWidth: 0,
              overflowWrap: "anywhere",
            }}
          >

            <strong>
              {nomeComprador}
            </strong>

            <p>
              Cliente AgroFeira
            </p>

            <small
              style={{
                color: "#397b45",
                fontWeight: 600,
              }}
            >
              ✓ Pedido vinculado à sua conta
            </small>

          </div>

          <Link
            to="/perfil"
            className="pedidos-voltar"
          >
            Minha conta →
          </Link>

        </div>

      </section>

      {/* ====================================
         INDICADORES
         ==================================== */}

      <section className="pedido-detalhe-indicadores">

        <article className="pedido-indicador">

          <span className="indicador-icone">
            🛒
          </span>

          <span>Produtos diferentes</span>

          <strong>
            {quantidadeProdutos}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            🌱
          </span>

          <span>Produtores</span>

          <strong>
            {quantidadeProdutores}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            {pedido.modalidade === "entrega"
              ? "🚚"
              : "🏪"}
          </span>

          <span>Recebimento</span>

          <strong>
            {formatarModalidade(
              pedido.modalidade
            )}
          </strong>

        </article>

        <article className="pedido-indicador">

          <span className="indicador-icone">
            💰
          </span>

          <span>Total original do pedido</span>

          <strong>
            {formatarValor(
              pedido.totalCentavos
            )}
          </strong>

        </article>

      </section>

      {/* ====================================
         ORGANIZACAO PRINCIPAL
         ==================================== */}

      <div className="pedido-detalhe-layout">

        <div className="pedido-detalhe-conteudo">

          <section className="pedido-secao">
            <h2>Acompanhamento por produtor</h2>
            <p role="status">{situacoes.filter(p => p.status === "entregue").length} de {situacoes.length} produtor(es) com pedido entregue.</p>
            {situacoes.length === 0 && <p>Nenhum produtor identificado.</p>}
            {situacoes.map(p => (
              <article className="pedido-grupo-produtor" key={p.id}>
                <h3>{p.nome}</h3>
                <p><strong>{formatarStatus(p.status)}</strong></p>
                <small>Atualização: {formatarData(p.atualizadoEm)}</small>
              </article>
            ))}
            {situacoes.some(p => p.status === "cancelado") && (
              <p role="status">Há itens de produtores cancelados. Os valores originais permanecem no comprovante; não houve pagamento ou estorno real.</p>
            )}
            <small>O acompanhamento é local e demonstrativo.</small>
          </section>

          {/* PRODUTOS POR PRODUTOR */}

          <section className="pedido-secao">

            <h2>🌿 Produtos por produtor</h2>

            {grupos.length === 0 && (
              <p>
                Nenhum produto registrado.
              </p>
            )}

            {grupos.map((grupo) => (

              <article
                key={grupo.id}
                className="pedido-grupo-produtor"
              >

                <h3>🌱 {grupo.nome}</h3>
                <p>{formatarStatus(situacoes.find(p => p.id === grupo.id)?.status ?? pedido.status)}</p>

                {grupo.produtos.map(
                  (produto, indice) => (

                    <div
                      key={`${produto.id}-${indice}`}
                      className="pedido-detalhe-produto"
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

                        <h4>
                          {produto.nome}
                        </h4>

                        {produto.variedade && (
                          <p>
                            {produto.variedade}
                          </p>
                        )}

                        <p>

                          Quantidade:{" "}

                          <strong>
                            {Number(
                              produto.quantidade
                            ).toLocaleString("pt-BR")}
                          </strong>

                          {" "}
                          {produto.unidadeNome}

                        </p>

                        <p>
                          Preço unitário:{" "}

                          {formatarValor(
                            produto.precoCentavos
                          )}
                        </p>

                      </div>

                      <strong className="pedido-produto-total">

                        {formatarValor(
                          produto.subtotalCentavos
                        )}

                      </strong>

                    </div>
                  )
                )}

                <div className="pedido-subtotal-produtor">

                  <span>
                    Subtotal do produtor
                  </span>

                  <strong>
                    {formatarValor(
                      grupo.subtotalCentavos
                    )}
                  </strong>

                </div>

              </article>
            ))}

          </section>

          {/* ==================================
             ENTREGA DOMICILIAR
             ================================== */}

          {pedido.modalidade === "entrega" && (

            <section className="pedido-secao">

              <h2>🚚 Endereço de entrega</h2>

              <p>
                Endereço registrado no momento
                da confirmação do pedido.
              </p>

              <div className="pedido-endereco">

                <div className="pedido-campo">
                  <span>CEP</span>

                  <strong>
                    {endereco.cep ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Logradouro</span>

                  <strong>
                    {endereco.logradouro ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Número</span>

                  <strong>
                    {endereco.numero ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Bairro</span>

                  <strong>
                    {endereco.bairro ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Cidade</span>

                  <strong>
                    {endereco.cidade ||
                      "Não informada"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Estado</span>

                  <strong>
                    {endereco.uf ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Complemento</span>

                  <strong>
                    {endereco.complemento ||
                      "Não informado"}
                  </strong>
                </div>

                <div className="pedido-campo">
                  <span>Ponto de referência</span>

                  <strong>
                    {endereco.referencia ||
                      "Não informado"}
                  </strong>
                </div>

              </div>

            </section>
          )}

          {/* ==================================
             RETIRADA PRESENCIAL
             ================================== */}

          {pedido.modalidade === "retirada" && (

            <section className="pedido-secao">

              <h2>🏪 Pontos de retirada</h2>

              {retiradas.length === 0 && (
                <p>
                  Nenhum ponto de retirada
                  registrado.
                </p>
              )}

              {retiradas.map(
                (ponto, indice) => (

                  <article
                    className="pedido-ponto-retirada"
                    key={`${ponto.produtorId}-${indice}`}
                  >

                    <h3>
                      🌱 {ponto.produtorNome}
                    </h3>

                    <p>
                      <strong>Local:</strong>{" "}

                      {ponto.nome ||
                        "Não informado"}
                    </p>

                    <p>
                      <strong>Endereço:</strong>{" "}

                      {ponto.endereco ||
                        "Não informado"}
                    </p>

                    <p>
                      <strong>Horário:</strong>{" "}

                      {ponto.quando ||
                        "Não informado"}
                    </p>

                    <p>
                      <strong>Tipo:</strong>{" "}

                      {ponto.tipo ||
                        "Não informado"}
                    </p>

                  </article>
                )
              )}

            </section>
          )}

          {/* ==================================
             HISTORICO DO PEDIDO
             ================================== */}

          <section className="pedido-secao">

            <h2>📋 Histórico do pedido</h2>

            <div className="pedido-linha-tempo">

              {historico.length === 0 && (
                <p>
                  Nenhuma atualização registrada.
                </p>
              )}

              {historico.map(
                (evento, indice) => (

                  <article
                    className="pedido-evento"
                    key={`${evento.data}-${indice}`}
                  >

                    <div className="pedido-evento-icone">
                      ✓
                    </div>

                    <div className="pedido-evento-info">

                      <h3>
                        {formatarStatus(
                          evento.status
                        )}
                      </h3>

                      <p>
                        {evento.produtorNome && <strong>{evento.produtorNome}: </strong>}
                        {evento.descricao}
                      </p>

                      <small>
                        {formatarData(
                          evento.data
                        )}
                      </small>

                    </div>

                  </article>
                )
              )}

            </div>

          </section>

        </div>

        {/* ====================================
           RESUMO FINANCEIRO
           ==================================== */}

        <aside className="pedido-detalhe-resumo">

          <h2>Resumo financeiro</h2>

          <div className="pedido-linha">

            <span>Produtos diferentes</span>

            <strong>
              {quantidadeProdutos}
            </strong>

          </div>

          <div className="pedido-linha">

            <span>Produtores</span>

            <strong>
              {quantidadeProdutores}
            </strong>

          </div>

          <hr />

          <div className="pedido-linha">

            <span>Subtotal</span>

            <strong>
              {formatarValor(
                pedido.subtotalCentavos
              )}
            </strong>

          </div>

          <div className="pedido-linha">

            <span>Frete</span>

            <strong>
              {pedido.freteCentavos === 0
                ? "Grátis"
                : formatarValor(
                    pedido.freteCentavos
                  )}
            </strong>

          </div>

          <hr />

          <div className="pedido-total">

            <span>Total original do pedido</span>

            <strong>
              {formatarValor(
                pedido.totalCentavos
              )}
            </strong>

          </div>

          {/* AVISO ACADEMICO */}

          <div className="pedido-aviso-simulacao">

            <strong>
              🌱 Pedido simulado
            </strong>

            <p>
              Nenhum pagamento foi realizado.
              O registro possui finalidade
              exclusivamente acadêmica.
            </p>

            <p>
              Os dados estão armazenados
              localmente neste navegador.
            </p>

          </div>

          {/* BOTOES DE ACAO */}

          <div className="pedido-detalhe-acoes">

            <button
              type="button"
              className="botao"
              onClick={imprimirPedido}
            >
              🖨️ Imprimir comprovante
            </button>

            <button
              type="button"
              className="botao-compartilhar-pedido"
              onClick={compartilharPedido}
            >
              Compartilhar resumo
            </button>

            <Link
              to="/pedidos"
              className="botao-voltar-pedidos"
            >
              📋 Meus pedidos
            </Link>

            <Link
              to="/perfil"
              className="botao-voltar-pedidos"
            >
              👤 Minha conta
            </Link>

            <Link
              to="/catalogo"
              className="botao-voltar-pedidos"
            >
              🛒 Continuar comprando
            </Link>

          </div>

        </aside>

      </div>

      {/* ====================================
         RODAPE DO COMPROVANTE
         ==================================== */}

      <footer className="pedido-rodape">

        <strong>AgroFeira</strong>

        <p>
          Do campo para sua mesa.
        </p>

        <p>
          Agricultura familiar de Paragominas — Pará
        </p>

        <small>
          Comprovante de simulação acadêmica.
          Não possui validade fiscal.
        </small>

      </footer>

    </main>
  );
}

/* ==========================================
   FIM DO ARQUIVO PEDIDO.JSX
   AGROFEIRA REACT - ETAPA 12.15.10
   ========================================== */
