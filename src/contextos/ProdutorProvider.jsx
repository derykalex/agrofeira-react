
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO GLOBAL DO PRODUTOR
   ETAPA 12.15.8
   Arquivo: src/contextos/ProdutorProvider.jsx
   ========================================== */

import {
  useState,
  useMemo,
  useRef,
  useEffect,
} from "react";

import {
  ProdutorContext,
} from "./ProdutorContext.js";

import { EVENTO_DADOS, notificarAtualizacao } from "../api.js";

/* CHAVES DE ARMAZENAMENTO */

const CHAVE_PRODUTORES = "agrofeira-produtores";
const CHAVE_SESSAO = "agrofeira-sessao-produtor";
const CHAVE_PRODUTOS = "agrofeira-produtos-locais";
const CHAVE_PEDIDOS = "agrofeira-pedidos";

/* FUNCOES AUXILIARES */

function gerarId(prefixo) {
  return `${prefixo}-${crypto.randomUUID()}`;
}

function normalizarEmail(email) {
  return String(email ?? "")
    .trim()
    .toLowerCase();
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function agora() {
  return new Date().toISOString();
}

function sucesso(mensagem, dados = null) {
  return {
    sucesso: true,
    mensagem,
    dados,
  };
}

function falha(mensagem) {
  return {
    sucesso: false,
    mensagem,
  };
}

function lerLista(chave) {
  const dados = localStorage.getItem(chave);

  if (!dados) return [];

  const registros = JSON.parse(dados);

  if (!Array.isArray(registros)) {
    throw new Error("Armazenamento inválido.");
  }

  return registros;
}

/* CARREGAR ESTADO INICIAL */

function carregarEstadoInicial() {
  try {
    const produtores = lerLista(CHAVE_PRODUTORES);
    const produtos = lerLista(CHAVE_PRODUTOS);
    const sessao = localStorage.getItem(CHAVE_SESSAO);

    const produtorId = produtores.some(
      (item) => item.id === sessao && item.ativo !== false
    )
      ? sessao
      : null;

    return {
      produtores,
      produtos,
      produtorId,
      erro: "",
    };

  } catch (error) {
    console.error(error);

    return {
      produtores: [],
      produtos: [],
      produtorId: null,
      erro: "Não foi possível recuperar os dados locais.",
    };
  }
}

/* VALIDAR PRODUTO */

function validarProduto(dados) {
  if (String(dados.nome ?? "").trim().length < 2) {
    return "Informe o nome do produto.";
  }

  if (!String(dados.categoria ?? "").trim()) {
    return "Selecione uma categoria.";
  }

  if (!String(dados.unidadeNome ?? "").trim()) {
    return "Informe a unidade de venda.";
  }

  if (
    !Number.isSafeInteger(dados.precoCentavos) ||
    dados.precoCentavos <= 0
  ) {
    return "Informe um preço válido.";
  }

  if (
    !Number.isFinite(dados.estoque) ||
    dados.estoque < 0
  ) {
    return "Informe uma quantidade de estoque válida.";
  }

  const passo = Number(
    dados.unidadeDetalhe?.passo ?? 1
  );

  if (!Number.isFinite(passo) || passo <= 0) {
    return "Informe um intervalo de venda válido.";
  }

  if (
    Math.abs(
      dados.estoque / passo -
      Math.round(dados.estoque / passo)
    ) > 0.000001
  ) {
    return "O estoque deve respeitar a unidade de venda.";
  }

  return "";
}

/* ==========================================
   PROVIDER PRINCIPAL
   ========================================== */

export default function ProdutorProvider({
  children,
}) {
  const [estado, setEstado] = useState(
    carregarEstadoInicial
  );

  const estadoRef = useRef(estado);

  const [pedidos, setPedidos] = useState([]);
  const [erroPedidos, setErroPedidos] = useState("");

  /* ATUALIZAR ESTADO */

  function atualizarEstado(alteracoes) {
    const novoEstado = {
      ...estadoRef.current,
      ...alteracoes,
    };

    estadoRef.current = novoEstado;
    setEstado(novoEstado);
  }

  /* SALVAR PRODUTORES */

  function salvarProdutores(produtores) {
    if (estadoRef.current.erro) {
      throw new Error(
        "O armazenamento precisa ser recuperado."
      );
    }

    localStorage.setItem(
      CHAVE_PRODUTORES,
      JSON.stringify(produtores)
    );

    atualizarEstado({ produtores });
    notificarAtualizacao(CHAVE_PRODUTORES);
  }

  /* SALVAR PRODUTOS */

  function salvarProdutos(produtos) {
    if (estadoRef.current.erro) {
      throw new Error(
        "O armazenamento precisa ser recuperado."
      );
    }

    localStorage.setItem(
      CHAVE_PRODUTOS,
      JSON.stringify(produtos)
    );

    atualizarEstado({ produtos });
    notificarAtualizacao(CHAVE_PRODUTOS);
  }

  /* GERENCIAR SESSAO */

  function salvarSessao(produtorId) {
    if (produtorId) {
      localStorage.setItem(
        CHAVE_SESSAO,
        produtorId
      );
    } else {
      localStorage.removeItem(CHAVE_SESSAO);
    }

    atualizarEstado({ produtorId });
  }

  function obterProdutorAtual() {
    return estadoRef.current.produtores.find(
      (item) =>
        item.id === estadoRef.current.produtorId && item.ativo !== false
    ) || null;
  }

  /* ========================================
     CADASTRAR PRODUTOR
     ======================================== */

  function cadastrar(dados = {}) {
    const nome = String(dados.nome ?? "").trim();

    const email = normalizarEmail(dados.email);

    const propriedade = String(
      dados.propriedade ?? ""
    ).trim();

    if (nome.length < 3) {
      return falha("Informe o nome do produtor.");
    }

    if (!emailValido(email)) {
      return falha("Informe um e-mail válido.");
    }

    if (propriedade.length < 2) {
      return falha("Informe o nome da propriedade.");
    }

    const existe = estadoRef.current.produtores.some(
      (item) => item.email === email
    );

    if (existe) {
      return falha("Este e-mail já está cadastrado.");
    }

    const produtor = {
      id: gerarId("PRO"),

      nome,
      email,
      propriedade,

      telefone: String(
        dados.telefone ?? ""
      ).trim(),

      comunidade: String(
        dados.comunidade ?? ""
      ).trim(),

      cidade: String(
        dados.cidade ?? "Paragominas"
      ).trim(),

      uf: String(
        dados.uf ?? "PA"
      ).trim().toUpperCase(),

      descricao: String(
        dados.descricao ?? ""
      ).trim(),

      foto: "",

      pedidoMinimoCentavos: 0,

      entregaDisponivel: true,

      pontosRetirada: [],

      perfil: "produtor",

      ativo: true,

      demonstracao: true,

      criadoEm: agora(),

      atualizadoEm: agora(),
    };

    try {
      salvarProdutores([
        ...estadoRef.current.produtores,
        produtor,
      ]);

    } catch (error) {
      console.error(error);

      return falha(
        "Não foi possível salvar o cadastro."
      );
    }

    try {
      salvarSessao(produtor.id);

      return sucesso(
        "Produtor cadastrado com sucesso!",
        produtor
      );

    } catch (error) {
      return sucesso(
        "Cadastro realizado. Entre pela tela de login.",
        produtor
      );
    }
  }

  /* ========================================
     LOGIN DEMONSTRATIVO
     ======================================== */

  function login(emailInformado) {
    const email = normalizarEmail(emailInformado);

    const produtor = estadoRef.current.produtores.find(
      (item) =>
        item.email === email &&
        item.ativo !== false
    );

    if (!produtor) {
      return falha(
        "Produtor não encontrado ou inativo."
      );
    }

    try {
      salvarSessao(produtor.id);

      return sucesso(
        "Login realizado com sucesso!",
        produtor
      );

    } catch (error) {
      return falha(
        "Não foi possível iniciar a sessão."
      );
    }
  }

  /* ENCERRAR SESSAO */

  function logout() {
    try {
      salvarSessao(null);

      return sucesso(
        "Sessão encerrada com sucesso."
      );

    } catch (error) {
      return falha(
        "Não foi possível encerrar a sessão."
      );
    }
  }

  /* ========================================
     ATUALIZAR PERFIL
     ======================================== */

  function atualizarPerfil(dados = {}) {
    const atual = obterProdutorAtual();

    if (!atual) {
      return falha("Acesse sua conta.");
    }

    const nome = String(
      dados.nome ?? atual.nome
    ).trim();

    const email = normalizarEmail(
      dados.email ?? atual.email
    );

    const propriedade = String(
      dados.propriedade ?? atual.propriedade
    ).trim();

    if (nome.length < 3) {
      return falha("Informe um nome válido.");
    }

    if (!emailValido(email)) {
      return falha("Informe um e-mail válido.");
    }

    if (propriedade.length < 2) {
      return falha("Informe a propriedade rural.");
    }

    const emailExiste = estadoRef.current.produtores.some(
      (item) =>
        item.id !== atual.id &&
        item.email === email
    );

    if (emailExiste) {
      return falha("Este e-mail já está em uso.");
    }

    const atualizado = {
      ...atual,

      nome,
      email,
      propriedade,

      telefone: String(
        dados.telefone ?? atual.telefone
      ).trim(),

      comunidade: String(
        dados.comunidade ?? atual.comunidade
      ).trim(),

      cidade: String(
        dados.cidade ?? atual.cidade
      ).trim(),

      uf: String(
        dados.uf ?? atual.uf
      ).trim().toUpperCase(),

      descricao: String(
        dados.descricao ?? atual.descricao
      ).trim(),

      foto: String(
        dados.foto ?? atual.foto
      ).trim(),

      atualizadoEm: agora(),
    };

    try {
      salvarProdutores(
        estadoRef.current.produtores.map(
          (item) =>
            item.id === atual.id
              ? atualizado
              : item
        )
      );

      return sucesso(
        "Perfil atualizado com sucesso.",
        atualizado
      );

    } catch (error) {
      return falha(
        "Não foi possível atualizar o perfil."
      );
    }
  }

  /* ========================================
     CONFIGURAR LOGISTICA
     ======================================== */

  function atualizarLogistica(dados = {}) {
    const atual = obterProdutorAtual();

    if (!atual) {
      return falha("Acesse sua conta.");
    }

    const minimo = Number(
      dados.pedidoMinimoCentavos ??
      atual.pedidoMinimoCentavos
    );

    if (!Number.isSafeInteger(minimo) || minimo < 0) {
      return falha("Pedido mínimo inválido.");
    }

    const pontos =
      dados.pontosRetirada ?? atual.pontosRetirada;

    if (!Array.isArray(pontos)) {
      return falha("Pontos de retirada inválidos.");
    }

    const pontosNormalizados = pontos.map(
      (ponto) => ({
        id: ponto.id || gerarId("RET"),

        nome: String(ponto.nome ?? "").trim(),

        endereco: String(
          ponto.endereco ?? ""
        ).trim(),

        quando: String(
          ponto.quando ?? ""
        ).trim(),

        tipo: String(
          ponto.tipo ?? "Propriedade rural"
        ).trim(),

        observacao: String(
          ponto.observacao ?? ""
        ).trim(),

        disponivel: ponto.disponivel !== false,
      })
    );

    if (
      pontosNormalizados.some(
        (ponto) => !ponto.nome || !ponto.endereco
      )
    ) {
      return falha(
        "Informe o nome e endereço de cada ponto."
      );
    }

    const atualizado = {
      ...atual,

      pedidoMinimoCentavos: minimo,

      entregaDisponivel:
        dados.entregaDisponivel ??
        atual.entregaDisponivel,

      pontosRetirada: pontosNormalizados,

      atualizadoEm: agora(),
    };

    try {
      salvarProdutores(
        estadoRef.current.produtores.map(
          (item) =>
            item.id === atual.id
              ? atualizado
              : item
        )
      );

      return sucesso(
        "Logística atualizada.",
        atualizado
      );

    } catch (error) {
      return falha(
        "Não foi possível atualizar a logística."
      );
    }
  }

  /* ========================================
     CADASTRAR PRODUTO
     ======================================== */

  function adicionarProduto(dados = {}) {
    const produtor = obterProdutorAtual();

    if (!produtor) {
      return falha("Acesse sua conta.");
    }

    const produto = {
      id: gerarId("PRD"),

      produtorId: produtor.id,

      produtorNome: produtor.nome,

      nome: String(dados.nome ?? "").trim(),

      variedade: String(
        dados.variedade ?? ""
      ).trim(),

      categoria: String(
        dados.categoria ?? ""
      ).trim(),

      categoriaNome: String(
        dados.categoriaNome ?? dados.categoria ?? ""
      ).trim(),

      descricao: String(
        dados.descricao ?? ""
      ).trim(),

      conservacao: String(
        dados.conservacao ?? ""
      ).trim(),

      precoCentavos: Number(
        dados.precoCentavos ?? 0
      ),

      estoque: Number(
        dados.estoque ?? 0
      ),

      estoqueMinimo: Number(
        dados.estoqueMinimo ?? 5
      ),

      unidadeNome: String(
        dados.unidadeNome ?? "unidade"
      ).trim(),

      unidadeDetalhe: {
        passo: Number(
          dados.unidadeDetalhe?.passo ?? 1
        ),

        fracionavel: Boolean(
          dados.unidadeDetalhe?.fracionavel
        ),
      },

      foto: String(dados.foto ?? "").trim(),

      fotoAlt: String(
        dados.fotoAlt ?? dados.nome ?? ""
      ).trim(),

      safra: Array.isArray(dados.safra)
        ? dados.safra
        : [],

      disponivel: dados.disponivel !== false,

      ativo: true,

      criadoEm: agora(),

      atualizadoEm: agora(),
    };

    const erro = validarProduto(produto);

    if (erro) return falha(erro);

    if (
      !Number.isFinite(produto.estoqueMinimo) ||
      produto.estoqueMinimo < 0
    ) {
      return falha("Estoque mínimo inválido.");
    }

    try {
      salvarProdutos([
        ...estadoRef.current.produtos,
        produto,
      ]);

      return sucesso(
        "Produto cadastrado com sucesso!",
        produto
      );

    } catch (error) {
      return falha(
        "Não foi possível cadastrar o produto."
      );
    }
  }

  /* ========================================
     ATUALIZAR PRODUTO
     ======================================== */

  function atualizarProduto(produtoId, dados = {}) {
    const produtor = obterProdutorAtual();

    if (!produtor) {
      return falha("Acesse sua conta.");
    }

    const atual = estadoRef.current.produtos.find(
      (item) =>
        item.id === produtoId &&
        item.produtorId === produtor.id
    );

    if (!atual) {
      return falha(
        "Produto não encontrado na sua propriedade."
      );
    }

    const camposPermitidos = [
      "nome",
      "variedade",
      "categoria",
      "categoriaNome",
      "descricao",
      "conservacao",
      "precoCentavos",
      "estoque",
      "estoqueMinimo",
      "unidadeNome",
      "unidadeDetalhe",
      "foto",
      "fotoAlt",
      "safra",
      "disponivel",
      "ativo",
    ];

    const alteracoes = Object.fromEntries(
      Object.entries(dados).filter(
        ([campo]) => camposPermitidos.includes(campo)
      )
    );

    const atualizado = {
      ...atual,
      ...alteracoes,

      produtorNome: produtor.nome,

      precoCentavos: Number(
        alteracoes.precoCentavos ??
        atual.precoCentavos
      ),

      estoque: Number(
        alteracoes.estoque ?? atual.estoque
      ),

      estoqueMinimo: Number(
        alteracoes.estoqueMinimo ??
        atual.estoqueMinimo
      ),

      atualizadoEm: agora(),
    };

    const erro = validarProduto(atualizado);

    if (erro) return falha(erro);

    if (
      !Number.isFinite(atualizado.estoqueMinimo) ||
      atualizado.estoqueMinimo < 0
    ) {
      return falha("Estoque mínimo inválido.");
    }

    try {
      salvarProdutos(
        estadoRef.current.produtos.map(
          (item) =>
            item.id === produtoId
              ? atualizado
              : item
        )
      );

      return sucesso(
        "Produto atualizado com sucesso.",
        atualizado
      );

    } catch (error) {
      return falha(
        "Não foi possível atualizar o produto."
      );
    }
  }

  /* ========================================
     CONTROLE DE ESTOQUE
     ======================================== */

  function atualizarEstoque(produtoId, quantidade) {
    return atualizarProduto(produtoId, {
      estoque: Number(quantidade),
    });
  }

  function movimentarEstoque(produtoId, quantidade) {
    const produtor = obterProdutorAtual();

    if (!produtor) {
      return falha("Acesse sua conta.");
    }

    const produto = estadoRef.current.produtos.find(
      (item) =>
        item.id === produtoId &&
        item.produtorId === produtor.id
    );

    if (!produto) {
      return falha("Produto não encontrado.");
    }

    const movimento = Number(quantidade);

    if (!Number.isFinite(movimento)) {
      return falha("Quantidade inválida.");
    }

    const novoEstoque = Number(
      (produto.estoque + movimento).toFixed(6)
    );

    if (novoEstoque < 0) {
      return falha("Estoque insuficiente.");
    }

    return atualizarEstoque(
      produtoId,
      novoEstoque
    );
  }

  /* ATUALIZAR PRECO */

  function atualizarPreco(produtoId, precoCentavos) {
    return atualizarProduto(produtoId, {
      precoCentavos: Number(precoCentavos),
    });
  }

  /* ALTERAR DISPONIBILIDADE */

  function alterarDisponibilidade(
    produtoId,
    disponivel
  ) {
    return atualizarProduto(produtoId, {
      disponivel: Boolean(disponivel),
    });
  }

  /* DESATIVAR PRODUTO */

  function removerProduto(produtoId) {
    return atualizarProduto(produtoId, {
      ativo: false,
      disponivel: false,
    });
  }

  /* REATIVAR PRODUTO */

  function reativarProduto(produtoId) {
    return atualizarProduto(produtoId, {
      ativo: true,
      disponivel: true,
    });
  }

  /* ========================================
     CONSULTAR PEDIDOS
     ======================================== */

  function atualizarPedidos() {
    try {
      setPedidos(lerLista(CHAVE_PEDIDOS));
      setErroPedidos("");

    } catch (error) {
      setPedidos([]);

      setErroPedidos(
        "Não foi possível consultar os pedidos."
      );
    }
  }

  /* Recarrega o estado sem gravar novamente no armazenamento. */
  function atualizarDadosLocais() {
    const novoEstado = carregarEstadoInicial();
    estadoRef.current = novoEstado;
    setEstado(novoEstado);
  }

  // Sincroniza registros locais e pedidos com eventos de armazenamento, dados e foco.
  useEffect(() => {
    function sincronizar(chave) {
      if (chave == null || [CHAVE_PRODUTORES, CHAVE_PRODUTOS, CHAVE_SESSAO].includes(chave)) {
        atualizarDadosLocais();
      }
      if (chave == null || chave === CHAVE_PEDIDOS) {
        atualizarPedidos();
      }
    }

    function aoAlterarArmazenamento(evento) {
      if (evento.storageArea === localStorage) sincronizar(evento.key);
    }

    function aoAtualizarDados(evento) {
      sincronizar(evento.detail?.chave);
    }

    function aoReceberFoco() {
      sincronizar(null);
    }

    window.addEventListener("storage", aoAlterarArmazenamento);
    window.addEventListener(EVENTO_DADOS, aoAtualizarDados);
    window.addEventListener("focus", aoReceberFoco);
    sincronizar(null);

    return () => {
      window.removeEventListener("storage", aoAlterarArmazenamento);
      window.removeEventListener(EVENTO_DADOS, aoAtualizarDados);
      window.removeEventListener("focus", aoReceberFoco);
    };
  }, []);

  /* ========================================
     PRODUTOR CONECTADO
     ======================================== */

  const produtor = useMemo(() => {
    return estado.produtores.find(
      (item) => item.id === estado.produtorId && item.ativo !== false
    ) || null;

  }, [estado.produtores, estado.produtorId]);

  const autenticado = Boolean(produtor);

  /* PRODUTOS INDIVIDUAIS */

  const produtos = useMemo(() => {
    if (!produtor) return [];

    return estado.produtos.filter(
      (item) => item.produtorId === produtor.id
    );

  }, [estado.produtos, produtor]);

  /* PEDIDOS INDIVIDUAIS */

  const pedidosRecebidos = useMemo(() => {
    if (!produtor) return [];

    return pedidos
      .filter(
        (pedido) =>
          pedido &&
          Array.isArray(pedido.produtos)
      )
      .map((pedido) => {
        const itens = pedido.produtos.filter(
          (item) =>
            item.produtorId === produtor.id
        );

        const subtotalCentavos = itens.reduce(
          (total, item) =>
            total + Math.round(
              Number(
                item.subtotalCentavos ??
                (
                  Number(item.precoCentavos || 0) *
                  Number(item.quantidade || 0)
                )
              )
            ),
          0
        );

        return {
          numero: pedido.numero,

          data: pedido.data,

          modalidade: pedido.modalidade,

          status:
            pedido.statusPorProdutor?.[produtor.id]
              ?.status ?? "simulado",

          produtos: itens,

          subtotalCentavos,

          quantidadeProdutos: itens.length,

          detalhesRetirada: (
            Array.isArray(pedido.detalhesRetirada)
              ? pedido.detalhesRetirada
              : []
          ).filter(
            (ponto) =>
              ponto.produtorId === produtor.id
          ),

          historico:
            pedido.statusPorProdutor?.[produtor.id]
              ?.historico ?? [],
        };
      })
      .filter(
        (pedido) => pedido.produtos.length > 0
      )
      .sort(
        (a, b) =>
          new Date(b.data).getTime() -
          new Date(a.data).getTime()
      );

  }, [pedidos, produtor]);

  /* ========================================
     ATUALIZAR STATUS DO PRODUTOR
     ======================================== */

  function atualizarStatusPedido(numero, status) {
    const atual = obterProdutorAtual();

    if (!atual) {
      return falha("Acesse sua conta.");
    }

    const transicoes = {
      simulado: ["confirmado", "cancelado"],

      confirmado: ["preparando", "cancelado"],

      preparando: [
        "enviado",
        "pronto-retirada",
        "cancelado",
      ],

      enviado: ["entregue"],

      "pronto-retirada": ["entregue"],

      entregue: [],

      cancelado: [],
    };

    try {
      const registros = lerLista(CHAVE_PEDIDOS);

      const pedido = registros.find(
        (item) =>
          item &&
          item.numero === numero &&
          Array.isArray(item.produtos) &&
          item.produtos.some(
            (produto) =>
              produto.produtorId === atual.id
          )
      );

      if (!pedido) {
        return falha(
          "Pedido não encontrado para este produtor."
        );
      }

      const registroAtual =
        pedido.statusPorProdutor?.[atual.id];

      const statusAtual =
        registroAtual?.status ?? "simulado";

      if (
        !(transicoes[statusAtual] ?? [])
          .includes(status)
      ) {
        return falha(
          "Alteração de status não permitida."
        );
      }

      if (
        status === "enviado" &&
        pedido.modalidade !== "entrega"
      ) {
        return falha(
          "Este pedido é de retirada presencial."
        );
      }

      if (
        status === "pronto-retirada" &&
        pedido.modalidade !== "retirada"
      ) {
        return falha(
          "Este pedido é de entrega domiciliar."
        );
      }

      const atualizado = {
        ...pedido,

        statusPorProdutor: {
          ...pedido.statusPorProdutor,

          [atual.id]: {
            status,

            atualizadoEm: agora(),

            historico: [
              ...(registroAtual?.historico ?? []),

              {
                status,

                descricao:
                  `Status do produtor: ${status}`,

                data: agora(),
              },
            ],
          },
        },
      };

      const registrosAtualizados = registros.map(
        (item) =>
          item?.numero === numero
            ? atualizado
            : item
      );

      localStorage.setItem(
        CHAVE_PEDIDOS,
        JSON.stringify(registrosAtualizados)
      );

      setPedidos(registrosAtualizados);
      notificarAtualizacao(CHAVE_PEDIDOS);

      return sucesso(
        "Status atualizado com sucesso."
      );

    } catch (error) {
      return falha(
        "Não foi possível atualizar o pedido."
      );
    }
  }

  /* ========================================
     INDICADORES DO DASHBOARD
     ======================================== */

  const indicadores = useMemo(() => {
    const ativos = produtos.filter(
      (item) => item.ativo !== false
    );

    const pedidosValidos = pedidosRecebidos.filter(
      (item) => item.status !== "cancelado"
    );

    return {
      totalProdutos: produtos.length,

      produtosAtivos: ativos.length,

      produtosDisponiveis: ativos.filter(
        (item) =>
          item.disponivel !== false &&
          item.estoque > 0
      ).length,

      produtosInativos: produtos.filter(
        (item) => item.ativo === false
      ).length,

      estoqueBaixo: ativos.filter(
        (item) =>
          item.estoque > 0 &&
          item.estoque <= item.estoqueMinimo
      ).length,

      produtosEsgotados: ativos.filter(
        (item) => item.estoque === 0
      ).length,

      totalPedidos: pedidosRecebidos.length,

      pedidosPendentes: pedidosRecebidos.filter(
        (item) =>
          ["simulado", "confirmado", "preparando", "enviado", "pronto-retirada"]
            .includes(item.status)
      ).length,

      pedidosEntregues: pedidosRecebidos.filter(
        (item) => item.status === "entregue"
      ).length,

      vendasCentavos: pedidosValidos.reduce(
        (total, item) =>
          total + item.subtotalCentavos,
        0
      ),

      vendasConcluidasCentavos: pedidosValidos
        .filter(
          (item) => item.status === "entregue"
        )
        .reduce(
          (total, item) =>
            total + item.subtotalCentavos,
          0
        ),
    };

  }, [produtos, pedidosRecebidos]);

  /* ========================================
     DISPONIBILIZAR CONTEXTO
     ======================================== */

  const valor = {
    produtor,
    autenticado,

    erro: estado.erro,
    erroPedidos,

    produtos,
    pedidosRecebidos,
    indicadores,

    cadastrar,
    login,
    logout,

    atualizarPerfil,
    atualizarLogistica,

    adicionarProduto,
    atualizarProduto,
    removerProduto,
    reativarProduto,

    atualizarEstoque,
    movimentarEstoque,

    atualizarPreco,
    alterarDisponibilidade,

    atualizarPedidos,
    atualizarDadosLocais,
    atualizarStatusPedido,
  };

  return (
    <ProdutorContext.Provider value={valor}>
      {children}
    </ProdutorContext.Provider>
  );
}

/* ==========================================
   FIM DO PRODUTOR PROVIDER
   AGROFEIRA REACT - ETAPA 12.15.8
   ========================================== */
