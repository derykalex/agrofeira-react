
/* ==========================================
   AGROFEIRA REACT - CHECKOUT
   ETAPA 12.15.7 - INTEGRACAO COM PRODUTORES
   Arquivo: src/paginas/Checkout.jsx
   ========================================== */

import {
  useState,
  useEffect,
  useMemo,
  useRef,
} from "react";

import { Link } from "react-router";

import {
  API_BASE, consultarApi, CHAVES_STORAGE, EVENTO_DADOS,
} from "../api.js";

import useCarrinho from "../hooks/useCarrinho.js";
import useCliente from "../hooks/useCliente.js";

import ModalidadeEntrega
  from "../componentes/ModalidadeEntrega.jsx";

import FormularioEndereco
  from "../componentes/FormularioEndereco.jsx";

import PontosRetirada
  from "../componentes/PontosRetirada.jsx";

import {
  validarPedido,
} from "../utils/validarPedido.js";

import {
  formatarMoeda,
} from "../utils/calcularFrete.js";

/* ==========================================
   CONFIGURACOES
   ========================================== */

const CHAVE_PEDIDOS = "agrofeira-pedidos";

const ENDERECO_INICIAL = {
  cep: "",
  logradouro: "",
  numero: "",
  bairro: "",
  complemento: "",
  cidade: "",
  uf: "",
  referencia: "",
  ibge: "",
};

/* ==========================================
   NORMALIZAR ENDERECO
   ========================================== */

function prepararEndereco(endereco) {
  return Object.fromEntries(
    Object.keys(ENDERECO_INICIAL).map(
      (campo) => [
        campo,
        String(endereco?.[campo] ?? ""),
      ]
    )
  );
}

/* ==========================================
   CONSULTAR PEDIDOS ARMAZENADOS
   ========================================== */

function carregarPedidosSalvos() {
  const dados = localStorage.getItem(
    CHAVE_PEDIDOS
  );

  if (!dados) {
    return [];
  }

  const pedidos = JSON.parse(dados);

  if (!Array.isArray(pedidos)) {
    throw new Error(
      "O histórico de pedidos possui dados inválidos."
    );
  }

  return pedidos;
}

/* ==========================================
   SALVAR PEDIDO
   ========================================== */

// Registro local com compensação em caso de falha de gravação.
function salvarPedido(pedido) {
  const pedidos = carregarPedidosSalvos();

  if (
    pedidos.some(
      (registro) => registro.numero === pedido.numero
    )
  ) {
    throw new Error(
      "Este número de pedido já está registrado."
    );
  }

  const pedidosAtualizados = [
    pedido,
    ...pedidos,
  ];

  const chaveProdutos = CHAVES_STORAGE.PRODUTOS;
  const original = localStorage.getItem(chaveProdutos);
  const locais = JSON.parse(original ?? "[]");
  if (!Array.isArray(locais)) throw new Error("Estoque local inválido.");
  const quantidades = new Map();
  for (const item of pedido.produtos) {
    const id = String(item.id);
    if (!id.startsWith("PRD-")) continue;
    quantidades.set(id, (quantidades.get(id) ?? 0) + Number(item.quantidade));
  }
  const produtoresLocais = JSON.parse(localStorage.getItem(CHAVES_STORAGE.PRODUTORES) ?? "[]");
  for (const [id, quantidade] of quantidades) {
    const produto = locais.find(p => String(p.id) === id);
    const item = pedido.produtos.find(p => String(p.id) === id);
    if (!produto || produto.ativo === false || produto.disponivel === false ||
        !produtoresLocais.some(p => String(p.id) === String(produto.produtorId) && p.ativo !== false) ||
        String(produto.produtorId) !== String(item.produtorId) ||
        Number(produto.precoCentavos) !== Number(item.precoCentavos) ||
        !Number.isFinite(quantidade) || quantidade <= 0 ||
        !Number.isFinite(Number(produto.estoque)) || Number(produto.estoque) < quantidade) {
      throw new Error("Preço, estoque ou disponibilidade mudou. Atualize o carrinho.");
    }
  }
  const atualizados = locais.map(produto => {
    const quantidade = quantidades.get(String(produto.id));
    if (quantidade == null) return produto;
    return { ...produto, estoque: Number((Number(produto.estoque) - quantidade).toFixed(6)), atualizadoEm: pedido.data };
  });
  const estoqueJson = JSON.stringify(atualizados);
  const pedidosJson = JSON.stringify(pedidosAtualizados);
  let estoqueGravado = false;
  try {
    if (quantidades.size) {
      localStorage.setItem(chaveProdutos, estoqueJson);
      estoqueGravado = true;
    }
    localStorage.setItem(CHAVE_PEDIDOS, pedidosJson);
  } catch (error) {
    if (estoqueGravado) {
      try {
        if (original === null) localStorage.removeItem(chaveProdutos);
        else localStorage.setItem(chaveProdutos, original);
      } catch {
        throw new Error("Falha ao restaurar estoque. Confira o painel do produtor antes de tentar novamente.");
      }
    }
    throw error;
  }
}

/* ==========================================
   GERAR NUMERO DO PEDIDO
   ========================================== */

function gerarNumeroPedido() {
  const ano = new Date().getFullYear();

  const identificador =
    globalThis.crypto.randomUUID()
      .replace(/-/g, "")
      .toUpperCase();

  return `AF-${ano}-${identificador}`;
}

async function consultarProdutores(ids, signal) {
        return await Promise.all(
          ids.map(async (id) => {

            const resposta = await consultarApi(
              `${API_BASE}/produtores/${encodeURIComponent(id)}.json`,
              {
                signal,
                cache: "no-store",
              }
            );

            if (!resposta.ok) {
              throw new Error(
                "Não foi possível carregar os produtores."
              );
            }

            const dados = await resposta.json();

            if (
              !dados ||
              typeof dados !== "object" ||
              Array.isArray(dados)
            ) {
              throw new Error(
                "Dados do produtor inválidos."
              );
            }

            return {
              ...dados,

              id: dados.id ?? id,

              pontosRetirada:
                Array.isArray(dados.pontosRetirada)
                  ? dados.pontosRetirada.filter(
                      (ponto) =>
                        ponto.id != null &&
                        ponto.disponivel !== false
                    )
                  : [],
            };
          })
        );
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function Checkout() {
  const {
    itens,
  } = useCarrinho();

  const {
    cliente,
    autenticado,
    enderecos,
    enderecoPadrao,
  } = useCliente();

  /* CARRINHO VAZIO PARA VISITANTES */

  if (!autenticado && itens.length === 0) {
    return (
      <main className="checkout-pagina">
        <section className="checkout-vazio">
          <h1>🛒 Seu carrinho está vazio</h1>

          <p>
            Adicione produtos para continuar.
          </p>

          <Link
            to="/catalogo"
            className="botao-voltar"
          >
            Explorar produtos
          </Link>
        </section>
      </main>
    );
  }

  /* SOLICITAR LOGIN */

  if (!autenticado || !cliente) {
    return (
      <main className="checkout-pagina">

        <section className="checkout-vazio">

          <div
            style={{
              fontSize: "3rem",
              marginBottom: "16px",
            }}
          >
            👤
          </div>

          <h1>Identifique-se para continuar</h1>

          <p>
            Entre na sua conta AgroFeira
            para finalizar seu pedido.
          </p>

          <p>
            Os produtos do seu carrinho
            serão preservados.
          </p>

          <div
            style={{
              display: "grid",
              gap: "12px",
              marginTop: "24px",
            }}
          >
            <Link
              to="/login"
              state={{ destino: "/checkout" }}
              className="botao-finalizar"
            >
              Entrar na minha conta
            </Link>

            <Link
              to="/cadastro"
              state={{ destino: "/checkout" }}
              className="botao-voltar"
            >
              Criar minha conta
            </Link>

            <Link
              to="/carrinho"
              className="botao-voltar"
            >
              ← Voltar ao carrinho
            </Link>
          </div>

          <div
            className="aviso-modalidade"
            style={{ marginTop: "20px" }}
          >
            Ambiente de demonstração acadêmica.
            Utilize somente dados fictícios.
          </div>

        </section>

      </main>
    );
  }

  /* CHECKOUT INDIVIDUAL POR CLIENTE */

  return (
    <CheckoutCliente
      key={cliente.id}
      cliente={cliente}
      enderecos={enderecos}
      enderecoPadrao={enderecoPadrao}
    />
  );
}

/* ==========================================
   CHECKOUT DO CLIENTE AUTENTICADO
   ========================================== */

function CheckoutCliente({
  cliente,
  enderecos,
  enderecoPadrao,
}) {
  const {
    itens,
    limpar,
    sincronizarCarrinho,
    sincronizando,
    avisos,
    pendencias,
    carrinhoValido,
    erroSincronizacao,
  } = useCarrinho();

  const [modalidade, setModalidade] =
    useState("entrega");

  const [endereco, setEndereco] =
    useState(
      () => prepararEndereco(enderecoPadrao)
    );

  const [
    enderecoSelecionado,
    setEnderecoSelecionado,
  ] = useState(
    enderecoPadrao?.id
      ? String(enderecoPadrao.id)
      : ""
  );

  const [
    pontosSelecionados,
    setPontosSelecionados,
  ] = useState({});

  const [produtores, setProdutores] =
    useState([]);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState("");

  const [
    erroConfirmacao,
    setErroConfirmacao,
  ] = useState("");

  const [tentativa, setTentativa] =
    useState(0);

  const [
    chaveCarregada,
    setChaveCarregada,
  ] = useState(null);

  const [
    pedidoConfirmado,
    setPedidoConfirmado,
  ] = useState(null);

  const [finalizando, setFinalizando] =
    useState(false);

  const bloqueioConfirmacao = useRef(false);

  /* ========================================
     SELECIONAR ENDERECO CADASTRADO
     ======================================== */

  function selecionarEndereco(id) {
    setEnderecoSelecionado(id);
    setErroConfirmacao("");

    if (!id) {
      setEndereco({ ...ENDERECO_INICIAL });
      return;
    }

    const encontrado = enderecos.find(
      (registro) =>
        String(registro.id) === String(id)
    );

    if (encontrado) {
      setEndereco(
        prepararEndereco(encontrado)
      );
    } else {
      setEnderecoSelecionado("");
      setEndereco({ ...ENDERECO_INICIAL });
    }
  }

  /* EDITAR ENDERECO SOMENTE NESTE PEDIDO */

  function alterarEndereco(atualizacao) {
    setEnderecoSelecionado("");

    setEndereco((anterior) =>
      typeof atualizacao === "function"
        ? atualizacao(anterior)
        : atualizacao
    );

    setErroConfirmacao("");
  }

  /* ========================================
     IDENTIFICAR PRODUTORES
     ======================================== */

  const chaveProdutores = JSON.stringify(
    [...new Set(
      itens
        .map((item) => item.produto?.produtorId)
        .filter((id) => id != null)
        .map(String)
    )].sort()
  );

  /* ========================================
     CARREGAR DADOS DOS PRODUTORES
     ======================================== */

  useEffect(() => {
    const controller = new AbortController();

    async function carregarProdutores() {
      const ids = JSON.parse(chaveProdutores);

      setCarregando(true);
      setErro("");
      setProdutores([]);
      setChaveCarregada(null);

      if (ids.length === 0) {
        setChaveCarregada(chaveProdutores);
        setCarregando(false);
        return;
      }

      try {
        const resultados = await consultarProdutores(ids, controller.signal);

        if (!controller.signal.aborted) {
          setProdutores(resultados);
          setChaveCarregada(chaveProdutores);
        }

      } catch (error) {
        if (!controller.signal.aborted) {
          setErro(
            error.message ||
            "Erro ao carregar os produtores."
          );
        }

      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    }

    carregarProdutores();

    return () => controller.abort();

  }, [chaveProdutores, tentativa]);

  useEffect(() => {
    sincronizarCarrinho();
  }, [sincronizarCarrinho]);

  useEffect(() => {
    function atualizar(evento) {
      const chave = evento.type === "storage" ? evento.key : evento.detail?.chave;
      if (chave == null || chave === CHAVES_STORAGE.PRODUTORES) {
        setTentativa(v => v + 1);
      }
    }
    window.addEventListener(EVENTO_DADOS, atualizar);
    window.addEventListener("storage", atualizar);
    return () => {
      window.removeEventListener(EVENTO_DADOS, atualizar);
      window.removeEventListener("storage", atualizar);
    };
  }, []);

  /* ========================================
     VALIDACAO AUTOMATICA
     ======================================== */

  const validacao = useMemo(
    () =>
      validarPedido({
        itens,
        produtores,
        modalidade,
        endereco,
        pontosSelecionados,
      }),
    [
      itens,
      produtores,
      modalidade,
      endereco,
      pontosSelecionados,
    ]
  );

  /* DISPONIBILIDADE DAS MODALIDADES */

  const entregaDisponivel =
    produtores.length > 0 &&
    produtores.every(
      (produtor) =>
        produtor.entregaDisponivel !== false
    );

  const retiradaDisponivel =
    produtores.length > 0 &&
    produtores.every(
      (produtor) =>
        produtor.pontosRetirada.length > 0
    );

  const dadosProntos =
    !carregando &&
    !erro &&
    chaveCarregada === chaveProdutores;

  /* AJUSTAR MODALIDADE INDISPONIVEL */

  useEffect(() => {
    if (!dadosProntos) return;

    if (
      modalidade === "entrega" &&
      !entregaDisponivel &&
      retiradaDisponivel
    ) {
      setModalidade("retirada");
    }

    if (
      modalidade === "retirada" &&
      !retiradaDisponivel &&
      entregaDisponivel
    ) {
      setModalidade("entrega");
    }

  }, [
    dadosProntos,
    modalidade,
    entregaDisponivel,
    retiradaDisponivel,
  ]);

  /* ========================================
     AUTORIZACAO PARA FINALIZAR
     ======================================== */

  const modalidadeDisponivel =
    modalidade === "entrega"
      ? entregaDisponivel
      : modalidade === "retirada"
        ? retiradaDisponivel
        : false;

  const podeFinalizar =
    Boolean(cliente?.id) &&
    dadosProntos &&
    modalidadeDisponivel &&
    validacao.valido &&
    carrinhoValido &&
    itens.length > 0 &&
    !finalizando;

  /* ========================================
     CONFIRMAR E ARMAZENAR PEDIDO
     ======================================== */

  async function confirmarPedido(evento) {
    evento.preventDefault();

    if (
      !podeFinalizar ||
      bloqueioConfirmacao.current
    ) {
      return;
    }

    bloqueioConfirmacao.current = true;

    setFinalizando(true);
    setErroConfirmacao("");

    let pedido;

    try {
      const conferido = await sincronizarCarrinho();
      if (!conferido.sucesso) throw new Error("Não foi possível validar todos os produtos. Revise o carrinho.");
      const assinatura = lista => JSON.stringify(lista.map(({produto, quantidade}) => [String(produto.id), String(produto.produtorId), Number(produto.precoCentavos), Number(quantidade), produto.unidadeNome, Number(produto.unidadeDetalhe?.passo ?? 1)]));
      if (assinatura(conferido.itens) !== assinatura(itens)) {
        throw new Error("Os dados do carrinho mudaram. Confira o resumo e confirme novamente.");
      }
      const itensConferidos = conferido.itens;
      const produtoresNovos = await consultarProdutores(JSON.parse(chaveProdutores));
      const assinaturaProdutores = lista => JSON.stringify(lista.map(p => [String(p.id), p.pedidoMinimoCentavos, p.entregaDisponivel, p.pontosRetirada]));
      setProdutores(produtoresNovos);
      if (assinaturaProdutores(produtoresNovos) !== assinaturaProdutores(produtores)) {
        throw new Error("As condições de entrega ou pedido mínimo mudaram. Revise e confirme novamente.");
      }
      const validacaoFinal = validarPedido({ itens: itensConferidos, produtores: produtoresNovos, modalidade, endereco, pontosSelecionados });
      if (!validacaoFinal.valido) throw new Error(validacaoFinal.erros.join(" "));
      const numeroPedido =
        gerarNumeroPedido();

      const dataPedido =
        new Date().toISOString();

      /* REGISTRAR PONTOS DE RETIRADA */

      const detalhesRetirada =
        modalidade === "retirada"
          ? produtores.map((produtor) => {

              const pontoSelecionado =
                pontosSelecionados[produtor.id];

              const ponto =
                produtor.pontosRetirada.find(
                  (registro) =>
                    String(registro.id) ===
                    String(pontoSelecionado)
                );

              return {
                produtorId: produtor.id,
                produtorNome: produtor.nome,
                pontoId: ponto?.id ?? null,
                nome: ponto?.nome ?? "",
                endereco: ponto?.endereco ?? "",
                quando: ponto?.quando ?? "",
                tipo: ponto?.tipo ?? "",
              };

            })
          : [];

      /* ====================================
         REGISTRO COMPLETO DO PEDIDO
         ==================================== */

      pedido = {
        numero: numeroPedido,

        data: dataPedido,

        /* IDENTIFICACAO DO CLIENTE */

        clienteId: cliente.id,

        clienteNome: cliente.nome,

        cliente: {
          id: cliente.id,
          nome: cliente.nome,
        },

        /* INFORMACOES DO PEDIDO */

        modalidade,

        status: "simulado",

        simulado: true,
        statusPorProdutor: Object.fromEntries(produtoresNovos.map(p => [p.id, {
          status: "simulado", atualizadoEm: dataPedido,
          historico: [{ status: "simulado", descricao: "Pedido simulado registrado.", data: dataPedido }],
        }])) ,

        enderecoId:
          modalidade === "entrega"
            ? enderecoSelecionado || null
            : null,

        endereco:
          modalidade === "entrega"
            ? { ...endereco }
            : null,

        pontosRetirada:
          modalidade === "retirada"
            ? { ...pontosSelecionados }
            : {},

        detalhesRetirada,

        /* PRODUTOS */

        produtos: itensConferidos.map((item) => ({
          id: item.produto.id,

          nome: item.produto.nome,

          variedade:
            item.produto.variedade || "",

          foto:
            item.produto.foto || "",

          fotoAlt:
            item.produto.fotoAlt ||
            item.produto.nome,

          produtorId:
            item.produto.produtorId,

          produtorNome:
            item.produto.produtorNome,

          unidadeNome:
            item.produto.unidadeNome || "",

          quantidade:
            item.quantidade,

          precoCentavos:
            item.produto.precoCentavos,

          subtotalCentavos:
            Math.round(
              item.produto.precoCentavos *
              item.quantidade
            ),
        })),

        /* PRODUTORES */

        produtores: produtores.map(
          (produtor) => ({
            id: produtor.id,
            nome: produtor.nome,

            pedidoMinimoCentavos:
              produtor.pedidoMinimoCentavos,
          })
        ),

        /* VALORES FINANCEIROS */

        quantidadeProdutos:
          validacao.quantidadeProdutos,

        quantidadeProdutores:
          validacao.quantidadeProdutores,

        subtotalCentavos:
          validacao.subtotalCentavos,

        freteCentavos:
          validacao.freteCentavos,

        totalCentavos:
          validacao.totalCentavos,

        /* HISTORICO */

        historico: [
          {
            status: "simulado",

            descricao:
              "Pedido simulado registrado " +
              "e vinculado à conta do cliente.",

            data: dataPedido,
          },
        ],
      };

      /* SALVAR NO LOCALSTORAGE */

      salvarPedido(pedido);

    } catch (error) {
      console.error(
        "Erro ao registrar pedido:",
        error
      );

      setErroConfirmacao(
        (error.message || "Não foi possível salvar seu pedido.") +
        " Seu carrinho foi preservado."
      );

      bloqueioConfirmacao.current = false;

      setFinalizando(false);

      return;
    }

    /* ATUALIZAR CONFIRMACAO */

    setPedidoConfirmado(pedido);

    /* LIMPAR CARRINHO SOMENTE APOS SALVAR */

    try {
      limpar();
      for (const chave of [CHAVES_STORAGE.PRODUTOS, CHAVE_PEDIDOS]) {
        window.dispatchEvent(new CustomEvent(EVENTO_DADOS, { detail: { chave } }));
      }

    } catch (error) {
      console.error(
        "Pedido salvo, mas o carrinho não foi limpo:",
        error
      );

      setErroConfirmacao(
        "Seu pedido foi salvo, mas não foi possível " +
        "esvaziar o carrinho automaticamente."
      );
    }

    setFinalizando(false);
  }

  /* ========================================
     TELA DE CONFIRMACAO
     ======================================== */

  if (pedidoConfirmado) {
    return (
      <main className="checkout-pagina">

        <section className="pedido-confirmado">

          <div className="icone-confirmacao">
            ✓
          </div>

          <h1>Pedido registrado com sucesso!</h1>

          <p>
            Obrigado,{" "}
            <strong>
              {pedidoConfirmado.clienteNome}
            </strong>
            !
          </p>

          <p>
            Seu pedido simulado foi registrado
            e vinculado à sua conta AgroFeira.
          </p>

          <div className="numero-pedido">

            <span>Número do pedido</span>

            <strong>
              {pedidoConfirmado.numero}
            </strong>

          </div>

          <p>
            Cliente:{" "}
            <strong>
              {pedidoConfirmado.clienteNome}
            </strong>
          </p>

          <p>
            Data:{" "}
            <strong>
              {new Date(
                pedidoConfirmado.data
              ).toLocaleString("pt-BR")}
            </strong>
          </p>

          <p>
            Modalidade:{" "}
            <strong>
              {pedidoConfirmado.modalidade === "entrega"
                ? "Entrega domiciliar"
                : "Retirada presencial"}
            </strong>
          </p>

          <p>
            Produtos:{" "}
            <strong>
              {pedidoConfirmado.quantidadeProdutos}
            </strong>
          </p>

          <p>
            Produtores:{" "}
            <strong>
              {pedidoConfirmado.quantidadeProdutores}
            </strong>
          </p>

          <h2>
            {formatarMoeda(
              pedidoConfirmado.totalCentavos / 100
            )}
          </h2>

          <div className="aviso-modalidade">
            Esta é uma simulação acadêmica.

            Nenhum pagamento foi realizado
            e nenhum pedido foi enviado ao produtor.

            Os dados foram armazenados
            neste navegador.
          </div>

          {erroConfirmacao && (
            <div
              className="erro-entrega"
              role="alert"
            >
              {erroConfirmacao}
            </div>
          )}

          <Link
            to="/pedidos"
            className="botao-finalizar"
          >
            📋 Ver meus pedidos
          </Link>

          <Link
            to={`/pedido/${encodeURIComponent(
              pedidoConfirmado.numero
            )}`}
            className="botao-voltar"
          >
            Visualizar detalhes do pedido
          </Link>

          <Link
            to="/perfil"
            className="botao-voltar"
          >
            👤 Minha conta
          </Link>

          <Link
            to="/catalogo"
            className="botao-voltar"
          >
            Continuar comprando
          </Link>

          <Link
            to="/"
            className="botao-voltar"
          >
            Voltar ao início
          </Link>

        </section>

      </main>
    );
  }

  /* ========================================
     CARRINHO VAZIO
     ======================================== */

  if (itens.length === 0) {
    return (
      <main className="checkout-pagina">

        <section className="checkout-vazio">

          <h1>🛒 Seu carrinho está vazio</h1>

          <p>
            Adicione produtos para continuar.
          </p>

          <Link
            to="/catalogo"
            className="botao-voltar"
          >
            Explorar produtos
          </Link>

          <Link
            to="/pedidos"
            className="botao-voltar"
          >
            Meus pedidos
          </Link>

        </section>

      </main>
    );
  }

  /* ========================================
     CARREGAMENTO
     ======================================== */

  if (carregando || (!erro && !dadosProntos)) {
    return (
      <main className="checkout-pagina">

        <section
          className="checkout-carregando"
          role="status"
        >
          <h2>🌱 Preparando seu pedido...</h2>

          <p>
            Consultando os dados dos produtores.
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
      <main className="checkout-pagina">

        <section
          className="checkout-erro"
          role="alert"
        >
          <h2>Não foi possível continuar</h2>

          <p>{erro}</p>

          <button
            type="button"
            onClick={() =>
              setTentativa((valor) => valor + 1)
            }
          >
            Tentar novamente
          </button>

          <Link to="/carrinho">
            Voltar ao carrinho
          </Link>
        </section>

      </main>
    );
  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <main className="checkout-pagina">

      <header className="checkout-cabecalho">

        <Link
          to="/carrinho"
          className="checkout-voltar"
        >
          ← Voltar ao carrinho
        </Link>

        <h1>Finalizar pedido</h1>

        <p>
          Confira seus produtos e escolha
          a forma de recebimento.
        </p>

      </header>

      <form
        className="checkout-layout"
        onSubmit={confirmarPedido}
      >

        {/* COLUNA PRINCIPAL */}

        <div className="checkout-conteudo" inert={finalizando ? true : undefined}>

          {/* ==================================
             IDENTIFICACAO DO CLIENTE
             ================================== */}

          <section className="checkout-minimos">

            <h2>👤 Identificação do cliente</h2>

            <div
              className="checkout-produtor produtor-valido"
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
                {cliente.nome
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
                <h3>{cliente.nome}</h3>

                <p>{cliente.email}</p>

                {cliente.telefone && (
                  <p>
                    Telefone: {cliente.telefone}
                  </p>
                )}

                <span>
                  ✓ Cliente identificado
                </span>
              </div>

              <Link
                to="/perfil"
                className="checkout-voltar"
              >
                Minha conta →
              </Link>

            </div>

          </section>

          {/* MODALIDADE DE ENTREGA */}

          <ModalidadeEntrega
            modalidade={modalidade}
            onChange={setModalidade}
            entregaDisponivel={entregaDisponivel}
            retiradaDisponivel={retiradaDisponivel}
          />

          {/* ==================================
             ENDERECOS CADASTRADOS
             ================================== */}

          {modalidade === "entrega" && (
            <>

              <section className="checkout-minimos">

                <h2>📍 Endereço de entrega</h2>

                {enderecos.length > 0 ? (
                  <>

                    <p>
                      Selecione um endereço cadastrado
                      ou informe um novo endereço
                      para este pedido.
                    </p>

                    <div
                      style={{
                        display: "grid",
                        gap: "12px",
                        marginTop: "16px",
                      }}
                    >

                      {enderecos.map((registro) => {

                        const selecionado =
                          enderecoSelecionado ===
                          String(registro.id);

                        const padrao =
                          String(registro.id) ===
                          String(enderecoPadrao?.id);

                        return (
                          <label
                            key={registro.id}
                            className={`checkout-produtor ${
                              selecionado
                                ? "produtor-valido"
                                : ""
                            }`}
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "12px",
                              cursor: "pointer",

                              border: selecionado
                                ? "2px solid #397b45"
                                : "1px solid #dce4d9",

                              borderRadius: "12px",
                              padding: "16px",
                            }}
                          >

                            <input
                              type="radio"
                              name="endereco-cadastrado"
                              value={registro.id}
                              checked={selecionado}
                              onChange={() =>
                                selecionarEndereco(
                                  String(registro.id)
                                )
                              }
                              style={{
                                accentColor: "#194b32",
                                marginTop: "5px",
                              }}
                            />

                            <div>

                              <strong>
                                {registro.titulo ||
                                  "Meu endereço"}
                              </strong>

                              {padrao && (
                                <small
                                  style={{
                                    display: "block",
                                    color: "#397b45",
                                    fontWeight: 600,
                                  }}
                                >
                                  ✓ Endereço padrão
                                </small>
                              )}

                              <p>
                                {registro.logradouro},
                                {" "}{registro.numero}
                              </p>

                              <p>
                                {registro.bairro}
                              </p>

                              <p>
                                {registro.cidade}
                                {" - "}{registro.uf}
                              </p>

                              <small>
                                CEP: {registro.cep}
                              </small>

                            </div>

                          </label>
                        );
                      })}

                      <label
                        className="checkout-produtor"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          cursor: "pointer",
                        }}
                      >

                        <input
                          type="radio"
                          name="endereco-cadastrado"
                          value=""
                          checked={!enderecoSelecionado}
                          onChange={() =>
                            selecionarEndereco("")
                          }
                          style={{
                            accentColor: "#194b32",
                          }}
                        />

                        <span>
                          ➕ Informar outro endereço
                        </span>

                      </label>

                    </div>

                  </>
                ) : (
                  <div className="aviso-modalidade">

                    Você ainda não possui endereços
                    cadastrados.

                    Preencha os dados abaixo
                    para continuar.

                  </div>
                )}

                <Link
                  to="/enderecos"
                  className="checkout-voltar"
                  style={{
                    display: "inline-block",
                    marginTop: "16px",
                  }}
                >
                  Gerenciar meus endereços →
                </Link>

              </section>

              {/* FORMULARIO DE ENDERECO */}

              <FormularioEndereco
                endereco={endereco}
                onChange={alterarEndereco}
              />

              <small
                style={{
                  color: "#68776b",
                  display: "block",
                  margin: "8px 0 16px",
                }}
              >
                Alterações feitas neste formulário
                serão utilizadas somente neste pedido
                e não modificarão seus endereços
                cadastrados.
              </small>

            </>
          )}

          {/* PONTOS DE RETIRADA */}

          {modalidade === "retirada" && (
            <PontosRetirada
              produtores={produtores}
              selecionados={pontosSelecionados}
              onChange={setPontosSelecionados}
            />
          )}

          {/* ==================================
             PEDIDOS MINIMOS
             ================================== */}

          <section className="checkout-minimos">

            <h2>🌱 Pedidos por produtor</h2>

            {validacao.pedidosMinimos.map(
              (pedido) => (

                <article
                  key={pedido.produtorId}
                  className={`checkout-produtor ${
                    pedido.valido
                      ? "produtor-valido"
                      : "produtor-pendente"
                  }`}
                >

                  <h3>{pedido.nome}</h3>

                  <p>
                    Subtotal:{" "}

                    <strong>
                      {formatarMoeda(
                        pedido.subtotalCentavos / 100
                      )}
                    </strong>
                  </p>

                  <p>
                    Pedido mínimo:{" "}

                    <strong>
                      {pedido.minimoCentavos === null
                        ? "Não informado"
                        : formatarMoeda(
                            pedido.minimoCentavos / 100
                          )}
                    </strong>
                  </p>

                  <span>
                    {pedido.valido ? "✓" : "⚠"}

                    {" "}{pedido.mensagem}
                  </span>

                </article>
              )
            )}

          </section>

        </div>

        {/* ====================================
           RESUMO FINANCEIRO
           ==================================== */}

        <aside className="checkout-resumo">

          <h2>Resumo do pedido</h2>

          <div
            className="checkout-aprovado"
            style={{
              marginBottom: "16px",
              overflowWrap: "anywhere",
            }}
          >
            👤 Cliente: {cliente.nome}
          </div>

          <div className="checkout-resumo-itens">

            {itens.map((item) => (

              <div
                key={item.produto.id}
                className="checkout-item"
              >

                <div>

                  <strong>
                    {item.produto.nome}
                  </strong>

                  <small>
                    Quantidade:{" "}
                    {item.quantidade.toLocaleString(
                      "pt-BR"
                    )}
                  </small>

                </div>

                <span>
                  {formatarMoeda(
                    Math.round(
                      item.produto.precoCentavos *
                      item.quantidade
                    ) / 100
                  )}
                </span>

              </div>
            ))}

          </div>

          <div className="checkout-linha">

            <span>Produtos diferentes</span>

            <strong>
              {validacao.quantidadeProdutos}
            </strong>

          </div>

          <div className="checkout-linha">

            <span>Produtores</span>

            <strong>
              {validacao.quantidadeProdutores}
            </strong>

          </div>

          <div className="checkout-linha">

            <span>Modalidade</span>

            <strong>
              {modalidade === "entrega"
                ? "Entrega"
                : "Retirada"}
            </strong>

          </div>

          <div className="checkout-linha">

            <span>Subtotal</span>

            <strong>
              {formatarMoeda(
                validacao.subtotalCentavos / 100
              )}
            </strong>

          </div>

          <div className="checkout-linha">

            <span>Frete</span>

            <strong>
              {validacao.freteCentavos === null
                ? "A calcular"
                : validacao.freteCentavos === 0
                  ? "Grátis"
                  : formatarMoeda(
                      validacao.freteCentavos / 100
                    )}
            </strong>

          </div>

          <div className="checkout-aviso-frete">

            {validacao.frete.mensagem}

          </div>

          <hr />

          <div className="checkout-total">

            <span>Total do pedido</span>

            <strong>
              {validacao.totalCentavos === null
                ? "A calcular"
                : formatarMoeda(
                    validacao.totalCentavos / 100
                  )}
            </strong>

          </div>

          <section className="checkout-minimos" aria-live="polite">
            <h3>Conferência do carrinho</h3>
            {sincronizando && <p>Conferindo preços e estoque...</p>}
            {erroSincronizacao && <p role="alert">{erroSincronizacao}</p>}
            {avisos.map((aviso, i) => <p key={i}>{aviso.mensagem}</p>)}
            {pendencias.map((pendencia, i) => <p key={i} role="alert">{pendencia.mensagem}</p>)}
            <button type="button" className="botao-voltar" disabled={sincronizando || finalizando} onClick={() => sincronizarCarrinho()}>Atualizar preços e estoque</button>
            <Link to="/carrinho">Revisar carrinho</Link>
          </section>

          {/* PENDENCIAS */}

          {!podeFinalizar && !finalizando && (

            <div
              className="checkout-pendencias"
              role="status"
            >

              <h3>⚠ Pendências do pedido</h3>

              <ul>

                {!modalidadeDisponivel && (
                  <li>
                    Modalidade indisponível.
                  </li>
                )}

                {validacao.erros.map(
                  (mensagem) => (
                    <li key={mensagem}>
                      {mensagem}
                    </li>
                  )
                )}

              </ul>

            </div>

          )}

          {podeFinalizar && (

            <div className="checkout-aprovado">

              ✓ Pedido apto para finalização.

            </div>

          )}

          {/* ERRO AO SALVAR */}

          {erroConfirmacao && (

            <div
              className="erro-entrega"
              role="alert"
            >
              {erroConfirmacao}
            </div>

          )}

          {/* CONFIRMACAO */}

          <button
            type="submit"
            className="botao-finalizar"
            disabled={!podeFinalizar}
          >

            {finalizando
              ? "Registrando pedido..."
              : podeFinalizar
                ? "Confirmar pedido"
                : "Resolva as pendências"}

          </button>

          <small className="checkout-seguranca">

            🌱 Ambiente de demonstração acadêmica.

            O pedido será vinculado à sua conta
            e armazenado neste navegador.

            Nenhum pagamento real será realizado.

          </small>

        </aside>

      </form>

    </main>
  );
}

/* ==========================================
   FIM DO ARQUIVO CHECKOUT.JSX
   AGROFEIRA REACT - ETAPA 12.15.7
   ========================================== */
