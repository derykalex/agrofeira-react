
/* ==========================================
   AGROFEIRA REACT
   HOOK DE CONSULTA INTEGRADA
   ETAPA 12.15.2
   Arquivo: src/hooks/useApi.js
   ========================================== */

import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  API_BASE,
  consultarApi,
  EVENTO_DADOS,
  CHAVES_STORAGE,
} from "../api.js";

/* ==========================================
   01. IDENTIFICAR CONSULTAS INTEGRADAS
   ========================================== */

function consultaIntegrada(url) {

  if (!url) return false;

  try {

    const endereco = new URL(
      url,
      window.location.origin
    );

    const base = new URL(API_BASE + "/");

    if (
      endereco.origin !== base.origin ||
      !endereco.pathname.startsWith(base.pathname)
    ) {

      return false;
    }

    const caminho = endereco.pathname.slice(
      base.pathname.length
    );

    return (

      caminho === "produtos.json" ||

      caminho === "produtores.json" ||

      /^produtos\/[^/]+\.json$/.test(caminho) ||

      /^produtores\/[^/]+\.json$/.test(caminho)

    );

  } catch {

    return false;
  }
}

/* ==========================================
   02. IDENTIFICAR ALTERACOES RELEVANTES
   ========================================== */

function alteracaoRelevante(chave) {

  return (

    chave == null ||

    chave === CHAVES_STORAGE.PRODUTOS ||

    chave === CHAVES_STORAGE.PRODUTORES

  );
}

/* ==========================================
   03. HOOK PRINCIPAL
   ========================================== */

export default function useApi(url) {

  const [resultado, setResultado] =
    useState(null);

  const [tentativa, setTentativa] =
    useState(0);

  /* ========================================
     04. ATUALIZACAO MANUAL
     ======================================== */

  const tentarNovamente = useCallback(() => {

    setTentativa(
      (anterior) => anterior + 1
    );

  }, []);

  /* ========================================
     05. SINCRONIZACAO DOS DADOS
     ======================================== */

  // Sincroniza consultas integradas com eventos de armazenamento, dados locais e foco da janela.
  useEffect(() => {

    if (!consultaIntegrada(url)) {

      return;
    }

    /* Alteracoes realizadas na mesma aba */

    function atualizarDadosLocais(evento) {

      const chave = evento.detail?.chave;

      if (alteracaoRelevante(chave)) {

        tentarNovamente();
      }
    }

    /* Alteracoes realizadas em outras abas */

    function atualizarOutraAba(evento) {

      if (
        evento.storageArea === localStorage &&
        alteracaoRelevante(evento.key)
      ) {

        tentarNovamente();
      }
    }

    /* Atualizacao ao retornar para a janela */

    function atualizarAoRetornar() {

      tentarNovamente();
    }

    window.addEventListener(

      EVENTO_DADOS,

      atualizarDadosLocais

    );

    window.addEventListener(

      "storage",

      atualizarOutraAba

    );

    window.addEventListener(

      "focus",

      atualizarAoRetornar

    );

    /* Remover eventos ao desmontar */

    return () => {

      window.removeEventListener(

        EVENTO_DADOS,

        atualizarDadosLocais

      );

      window.removeEventListener(

        "storage",

        atualizarOutraAba

      );

      window.removeEventListener(

        "focus",

        atualizarAoRetornar

      );
    };

  }, [url, tentarNovamente]);

  /* ========================================
     06. CONSULTA DA API INTEGRADA
     ======================================== */

  // Sincroniza os dados da tela com a API HTTP, cancelando requisições antigas.
  useEffect(() => {

    if (!url) return;

    const controlador =
      new AbortController();

    async function buscar() {

      let status = null;

      try {

        /* ==================================
           Consulta a API original e os
           registros locais dos produtores.
           ================================== */

        const resposta = await consultarApi(

          url,

          {

            signal: controlador.signal,

          }

        );

        status = resposta.status;

        /* ==================================
           TRATAMENTO DE ERROS HTTP
           ================================== */

        if (!resposta.ok) {

          throw new Error(
            `Erro HTTP: ${status}`
          );
        }

        /* ==================================
           CONVERSAO DOS DADOS JSON
           ================================== */

        const dados = await resposta.json();

        /* ==================================
           ATUALIZACAO DO RESULTADO
           ================================== */

        if (!controlador.signal.aborted) {

          setResultado({

            url,

            tentativa,

            dados,

            erro: null,

            status,

          });
        }

      } catch (erro) {

        /* ==================================
           TRATAMENTO DE FALHAS
           ================================== */

        if (!controlador.signal.aborted) {

          setResultado({

            url,

            tentativa,

            dados: null,

            erro:
              erro?.message ||
              "Não foi possível consultar os dados.",

            status,

          });
        }
      }
    }

    buscar();

    /* ======================================
       CANCELAR REQUISICOES ANTERIORES
       ====================================== */

    return () => {

      controlador.abort();
    };

  }, [url, tentativa]);

  /* ========================================
     07. VALIDAR RESULTADO ATUAL
     ======================================== */

  const atual =

    url &&

    resultado?.url === url &&

    resultado?.tentativa === tentativa

      ? resultado

      : null;

  /* ========================================
     08. INTERFACE PUBLICA DO HOOK
     ======================================== */

  return {

    dados: atual?.dados ?? null,

    carregando: Boolean(url && !atual),

    erro: atual?.erro ?? null,

    status: atual?.status ?? null,

    tentarNovamente,

    atualizar: tentarNovamente,

  };
}

/* ==========================================
   FIM DO HOOK DE CONSULTA INTEGRADA
   AGROFEIRA REACT - ETAPA 12.15.2
   ========================================== */
