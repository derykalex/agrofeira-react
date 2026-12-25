
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO INTEGRADO DO CARRINHO
   ETAPA 12.15.6
   Arquivo: src/contextos/CarrinhoProvider.jsx
   ========================================== */

import {
  useReducer,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import { CarrinhoContext } from "./CarrinhoContext.js";

import carrinhoReducer, {
  estadoInicial,
  quantidadeValida,
} from "./carrinhoReducer.js";

import {
  API_BASE,
  consultarApi,
  EVENTO_DADOS,
  CHAVES_STORAGE,
  formatarPreco,
} from "../api.js";

/* ==========================================
   01. CONFIGURACOES
   ========================================== */

const CHAVE = "agrofeira-carrinho";

const TOLERANCIA = 0.000001;

/* ==========================================
   02. FUNCOES AUXILIARES
   ========================================== */

function mesmoId(a, b) {
  return String(a) === String(b);
}

function arredondar(valor) {
  return Number(Number(valor).toFixed(6));
}

function produtoDisponivel(produto) {

  return Boolean(

    produto &&

    produto.ativo !== false &&

    produto.disponivel !== false &&

    produto.estoque != null &&

    Number.isFinite(Number(produto.estoque)) &&

    Number(produto.estoque) > 0 &&

    Number.isSafeInteger(
      Number(produto.precoCentavos)
    ) &&

    Number(produto.precoCentavos) > 0

  );
}

function validarQuantidade(produto, quantidade) {

  const q = Number(quantidade);

  const passo = Number(
    produto?.unidadeDetalhe?.passo ?? 1
  );

  if (
    !produtoDisponivel(produto) ||
    !Number.isFinite(q) ||
    !Number.isFinite(passo) ||
    passo <= 0 ||
    q < passo ||
    q > Number(produto.estoque) + TOLERANCIA
  ) {
    return false;
  }

  if (
    !produto.unidadeDetalhe?.fracionavel &&
    !Number.isInteger(q)
  ) {
    return false;
  }

  if (
    Math.abs(
      q / passo - Math.round(q / passo)
    ) > TOLERANCIA
  ) {
    return false;
  }

  return quantidadeValida(produto, q);
}

/* ==========================================
   03. RECUPERAR CARRINHO SALVO
   ========================================== */

function carregarCarrinho() {

  try {

    const salvo = JSON.parse(
      localStorage.getItem(CHAVE)
    );

    if (Array.isArray(salvo?.itens)) {

      return {

        itens: salvo.itens

          .filter((item) =>

            item?.produto?.id != null &&

            Number.isFinite(
              Number(item.quantidade)
            ) &&

            Number(item.quantidade) > 0

          )

          .map((item) => ({

            ...item,

            quantidade: Number(item.quantidade),

          })),

      };
    }

  } catch (erro) {

    console.error(
      "Erro ao recuperar carrinho:",
      erro
    );
  }

  return estadoInicial;
}

/* ==========================================
   04. REDUCER INTEGRADO

   Preserva o reducer original e acrescenta
   a substituicao dos itens sincronizados.
   ========================================== */

function reducerIntegrado(estado, acao) {

  if (acao.type === "SINCRONIZAR_ITENS") {

    return {

      ...estado,

      itens: acao.payload,

    };
  }

  return carrinhoReducer(estado, acao);
}

/* ==========================================
   05. PROVIDER PRINCIPAL
   ========================================== */

export default function CarrinhoProvider({
  children,
}) {

  const [estado, dispatch] = useReducer(

    reducerIntegrado,

    estadoInicial,

    carregarCarrinho

  );

  const estadoRef = useRef(estado);

  const controladorRef = useRef(null);

  const versaoRef = useRef(0);

  const [sincronizando, setSincronizando] =
    useState(false);

  const [avisos, setAvisos] =
    useState([]);

  const [pendencias, setPendencias] =
    useState([]);

  const [erroSincronizacao, setErroSincronizacao] =
    useState(null);

  const [ultimaSincronizacao, setUltimaSincronizacao] =
    useState(null);

  /* ========================================
     06. APLICAR ALTERACOES
     ======================================== */

  const aplicarAcao = useCallback((acao) => {

    const proximo = reducerIntegrado(
      estadoRef.current,
      acao
    );

    estadoRef.current = proximo;

    versaoRef.current += 1;

    dispatch(acao);

  }, []);

  /* ========================================
     07. PERSISTENCIA DO CARRINHO
     ======================================== */

  useEffect(() => {

    try {

      localStorage.setItem(

        CHAVE,

        JSON.stringify(estado)

      );

    } catch (erro) {

      console.error(
        "Erro ao salvar carrinho:",
        erro
      );

      setErroSincronizacao(
        "Não foi possível salvar o carrinho neste dispositivo."
      );
    }

  }, [estado]);

  /* ========================================
     08. ADICIONAR PRODUTO
     ======================================== */

  function adicionar(produto, quantidade) {

    const atual = estadoRef.current;

    const q = Number(quantidade);

    const existente = atual.itens.find(

      (item) =>
        mesmoId(item.produto.id, produto.id)

    );

    const total = arredondar(

      q + Number(existente?.quantidade ?? 0)

    );

    if (

      !validarQuantidade(produto, q) ||

      !validarQuantidade(produto, total)

    ) {

      return false;
    }

    const produtoAtualizado = {

      ...produto,

      id: existente?.produto.id ?? produto.id,

    };

    const novosItens = existente

      ? atual.itens.map((item) =>

          mesmoId(item.produto.id, produto.id)

            ? {

                ...item,

                produto: produtoAtualizado,

                quantidade: total,

              }

            : item

        )

      : [

          ...atual.itens,

          {

            produto: produtoAtualizado,

            quantidade: q,

          },

        ];

    aplicarAcao({

      type: "SINCRONIZAR_ITENS",

      payload: novosItens,

    });

    return true;
  }

  /* ========================================
     09. ALTERAR QUANTIDADE
     ======================================== */

  function alterarQuantidade(id, quantidade) {

    const item = estadoRef.current.itens.find(

      (item) =>
        mesmoId(item.produto.id, id)

    );

    const q = Number(quantidade);

    if (

      !item ||

      !validarQuantidade(item.produto, q)

    ) {

      return false;
    }

    aplicarAcao({

      type: "ALTERAR_QUANTIDADE",

      payload: {

        id: item.produto.id,

        quantidade: q,

      },

    });

    return true;
  }

  /* ========================================
     10. REMOVER PRODUTO
     ======================================== */

  function remover(id) {

    const item = estadoRef.current.itens.find(

      (item) =>
        mesmoId(item.produto.id, id)

    );

    if (!item) return;

    aplicarAcao({

      type: "REMOVER",

      payload: item.produto.id,

    });

    setPendencias((anteriores) =>

      anteriores.filter(

        (pendencia) =>
          !mesmoId(pendencia.produtoId, id)

      )

    );
  }

  /* ========================================
     11. LIMPAR CARRINHO
     ======================================== */

  function limpar() {

    controladorRef.current?.abort();

    controladorRef.current = null;

    aplicarAcao({ type: "LIMPAR" });

    setAvisos([]);

    setPendencias([]);

    setErroSincronizacao(null);

    setSincronizando(false);
  }

  /* ========================================
     12. SINCRONIZAR PRECO E ESTOQUE
     ======================================== */

  const sincronizarCarrinho = useCallback(
    async () => {

      controladorRef.current?.abort();

      const itensAtuais =
        estadoRef.current.itens;

      if (itensAtuais.length === 0) {

        controladorRef.current = null;

        setAvisos([]);

        setPendencias([]);

        setErroSincronizacao(null);

        setSincronizando(false);

        return {

          sucesso: true,

          itens: [],

          avisos: [],

          pendencias: [],

        };
      }

      const controlador =
        new AbortController();

      controladorRef.current = controlador;

      const versaoInicial = versaoRef.current;

      setSincronizando(true);

      setErroSincronizacao(null);

      try {

        const resultados = await Promise.all(

          itensAtuais.map(async (item) => {

            const id = item.produto.id;

            const nome =
              item.produto.nome || "Produto";

            try {

              const resposta = await consultarApi(

                `${API_BASE}/produtos/${encodeURIComponent(id)}.json`,

                {

                  signal: controlador.signal,

                  cache: "no-store",

                }

              );

              /* PRODUTO REMOVIDO OU INATIVO */

              if (resposta.status === 404) {

                return {

                  item: {

                    ...item,

                    produto: {

                      ...item.produto,

                      ativo: false,

                      disponivel: false,

                    },

                  },

                  avisos: [],

                  pendencia: {

                    produtoId: id,

                    tipo: "indisponivel",

                    mensagem:
                      `${nome} não está mais disponível no catálogo.`,

                  },

                };
              }

              if (!resposta.ok) {

                throw new Error(
                  `Erro HTTP: ${resposta.status}`
                );
              }

              const dados = await resposta.json();

              if (

                !dados ||

                !mesmoId(dados.id, id)

              ) {

                throw new Error(
                  "Identificação do produto inválida."
                );
              }

              const produto = {

                ...item.produto,

                ...dados,

                id: item.produto.id,

              };

              const avisosItem = [];

              let pendencia = null;

              /* ALTERACAO DE PRECO */

              if (

                Number(item.produto.precoCentavos) !==

                Number(produto.precoCentavos) &&

                Number.isSafeInteger(
                  Number(produto.precoCentavos)
                ) &&

                Number(produto.precoCentavos) > 0

              ) {

                avisosItem.push({

                  produtoId: id,

                  tipo: "preco",

                  mensagem:

                    `${nome}: preço alterado de ` +

                    `${formatarPreco(item.produto.precoCentavos)} ` +

                    `para ${formatarPreco(produto.precoCentavos)}.`,

                });
              }

              /* ALTERACAO DE ESTOQUE */

              if (

                Number(item.produto.estoque) !==

                Number(produto.estoque)

              ) {

                avisosItem.push({

                  produtoId: id,

                  tipo: "estoque",

                  mensagem:

                    `${nome}: estoque atualizado para ` +

                    `${produto.estoque} ${produto.unidadeNome || ""}.`,

                });
              }

              /* PRODUTO INDISPONIVEL */

              if (!produtoDisponivel(produto)) {

                pendencia = {

                  produtoId: id,

                  tipo: "indisponivel",

                  mensagem:

                    `${nome} está indisponível para compra.`,

                };

              } else if (

                !validarQuantidade(

                  produto,

                  item.quantidade

                )

              ) {

                /* QUANTIDADE INCOMPATIVEL */

                pendencia = {

                  produtoId: id,

                  tipo: "quantidade",

                  mensagem:

                    `${nome}: revise a quantidade. ` +

                    `Estoque atual: ${produto.estoque} ` +

                    `${produto.unidadeNome || ""}.`,

                };
              }

              return {

                item: {

                  ...item,

                  produto,

                },

                avisos: avisosItem,

                pendencia,

              };

            } catch (erro) {

              if (controlador.signal.aborted) {

                throw erro;
              }

              /* PRESERVAR ITEM EM CASO DE FALHA */

              return {

                item,

                avisos: [],

                pendencia: {

                  produtoId: id,

                  tipo: "consulta",

                  mensagem:

                    `Não foi possível conferir ${nome}. ` +

                    "Tente atualizar o carrinho.",

                },

              };
            }
          })

        );

        /* IMPEDIR RESULTADOS DESATUALIZADOS */

        if (

          controlador.signal.aborted ||

          versaoInicial !== versaoRef.current

        ) {

          return {

            sucesso: false,

            cancelado: true,

            mensagem:
              "O carrinho foi alterado durante a consulta.",

          };
        }

        const novosItens = resultados.map(

          (resultado) => resultado.item

        );

        const novosAvisos = resultados.flatMap(

          (resultado) => resultado.avisos

        );

        const novasPendencias = resultados

          .map((resultado) => resultado.pendencia)

          .filter(Boolean);

        /* ATUALIZAR CARRINHO */

        aplicarAcao({

          type: "SINCRONIZAR_ITENS",

          payload: novosItens,

        });

        /* MANTER AVISOS ATE O CLIENTE REVISA-LOS */

        setAvisos((anteriores) => {

          const mapa = new Map();

          for (const aviso of [

            ...anteriores,

            ...novosAvisos,

          ]) {

            mapa.set(

              `${aviso.produtoId}-${aviso.tipo}`,

              aviso

            );
          }

          return Array.from(mapa.values());
        });

        setPendencias(novasPendencias);

        setUltimaSincronizacao(
          new Date().toISOString()
        );

        return {

          sucesso: novasPendencias.length === 0,

          itens: novosItens,

          avisos: novosAvisos,

          pendencias: novasPendencias,

        };

      } catch (erro) {

        if (!controlador.signal.aborted) {

          setErroSincronizacao(

            erro?.message ||

            "Não foi possível sincronizar o carrinho."

          );
        }

        return {

          sucesso: false,

          cancelado: controlador.signal.aborted,

          mensagem: erro?.message,

        };

      } finally {

        if (

          controladorRef.current === controlador

        ) {

          controladorRef.current = null;

          setSincronizando(false);
        }
      }

    }, [aplicarAcao]
  );

  /* ========================================
     13. SINCRONIZACAO AUTOMATICA
     ======================================== */

  useEffect(() => {

    function aoAtualizarDados(evento) {

      const chave = evento.detail?.chave;

      if (

        chave == null ||

        chave === CHAVES_STORAGE.PRODUTOS ||

        chave === CHAVES_STORAGE.PRODUTORES

      ) {

        sincronizarCarrinho();
      }
    }

    function aoAlterarStorage(evento) {

      if (

        evento.storageArea === localStorage &&

        (

          evento.key == null ||

          evento.key === CHAVES_STORAGE.PRODUTOS ||

          evento.key === CHAVES_STORAGE.PRODUTORES

        )

      ) {

        sincronizarCarrinho();
      }
    }

    function aoRetornar() {

      sincronizarCarrinho();
    }

    window.addEventListener(

      EVENTO_DADOS,

      aoAtualizarDados

    );

    window.addEventListener(

      "storage",

      aoAlterarStorage

    );

    window.addEventListener(

      "focus",

      aoRetornar

    );

    /* CONFERIR ITENS RECUPERADOS DO STORAGE */

    sincronizarCarrinho();

    return () => {

      controladorRef.current?.abort();

      window.removeEventListener(

        EVENTO_DADOS,

        aoAtualizarDados

      );

      window.removeEventListener(

        "storage",

        aoAlterarStorage

      );

      window.removeEventListener(

        "focus",

        aoRetornar

      );
    };

  }, [sincronizarCarrinho]);

  /* ========================================
     14. CALCULAR TOTAL DO CARRINHO
     ======================================== */

  const totalCentavos = estado.itens.reduce(

    (total, item) => {

      const preco = Number(
        item.produto.precoCentavos
      );

      const quantidade = Number(
        item.quantidade
      );

      if (

        !Number.isSafeInteger(preco) ||

        preco < 0 ||

        !Number.isFinite(quantidade) ||

        quantidade <= 0

      ) {

        return total;
      }

      return total + Math.round(

        preco * quantidade

      );
    },

    0

  );

  /* ========================================
     15. VALIDAR SITUACAO DO CARRINHO
     ======================================== */

  const itensInvalidos = estado.itens.filter(

    (item) =>

      !validarQuantidade(

        item.produto,

        item.quantidade

      )

  );

  const carrinhoValido =

    estado.itens.length > 0 &&

    itensInvalidos.length === 0 &&

    pendencias.length === 0 &&

    !erroSincronizacao &&

    !sincronizando;

  /* ========================================
     16. LIMPAR AVISOS
     ======================================== */

  function limparAvisos() {

    setAvisos([]);
  }

  /* ========================================
     17. INTERFACE PUBLICA DO CONTEXTO
     ======================================== */

  const valorContexto = {

    /* FUNCIONALIDADES ORIGINAIS */

    itens: estado.itens,

    contador: estado.itens.length,

    totalCentavos,

    adicionar,

    alterarQuantidade,

    remover,

    limpar,

    /* NOVAS FUNCIONALIDADES */

    sincronizarCarrinho,

    sincronizando,

    avisos,

    pendencias,

    itensInvalidos,

    carrinhoValido,

    erroSincronizacao,

    ultimaSincronizacao,

    limparAvisos,

  };

  return (

    <CarrinhoContext.Provider
      value={valorContexto}
    >

      {children}

    </CarrinhoContext.Provider>

  );
}

/* ==========================================
   FIM DO CARRINHO INTEGRADO
   AGROFEIRA REACT - ETAPA 12.15.6
   ========================================== */
