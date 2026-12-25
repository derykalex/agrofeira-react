
/* ==========================================
   AGROFEIRA REACT
   INTEGRACAO DA API E ARMAZENAMENTO LOCAL
   ETAPA 12.15.1
   Arquivo: src/api.js
   ========================================== */

/* ==========================================
   01. CONFIGURACOES
   ========================================== */

export const API_BASE =
  "https://fab-araujo.github.io/2026.2-LPS-BSI-PGM/api";

export const CHAVES_STORAGE = {

  PRODUTORES: "agrofeira-produtores",

  PRODUTOS: "agrofeira-produtos-locais",

  PEDIDOS: "agrofeira-pedidos",

  CLIENTES: "agrofeira-clientes",

  CARRINHO: "agrofeira-carrinho",

};

export const EVENTO_DADOS =
  "agrofeira-dados-atualizados";

/* ==========================================
   02. FORMATACAO MONETARIA
   ========================================== */

export function formatarPreco(centavos) {

  const valor = Number(centavos);

  return (
    Number.isFinite(valor) ? valor / 100 : 0
  ).toLocaleString("pt-BR", {

    style: "currency",

    currency: "BRL",

  });
}

/* ==========================================
   03. CONTROLE DE SAFRA
   ========================================== */

export function estaNaSafra(safra) {

  const mes = new Date().getMonth() + 1;

  if (!safra) return false;

  // Formato dos novos produtos:
  // [1, 2, 3, 4, 5]

  if (Array.isArray(safra)) {

    return safra.some(
      (item) => Number(item) === mes
    );
  }

  // Formato da API original:
  // { inicio: 1, fim: 6 }

  if (typeof safra === "object") {

    const inicio = Number(safra.inicio);
    const fim = Number(safra.fim);

    if (
      !Number.isInteger(inicio) ||
      !Number.isInteger(fim) ||
      inicio < 1 ||
      inicio > 12 ||
      fim < 1 ||
      fim > 12
    ) {

      return false;
    }

    if (inicio <= fim) {

      return mes >= inicio && mes <= fim;
    }

    // Safras que atravessam o final do ano.

    return mes >= inicio || mes <= fim;
  }

  return false;
}

/* ==========================================
   04. LEITURA DO ARMAZENAMENTO LOCAL
   ========================================== */

export function lerDadosLocais(chave) {

  const conteudo = localStorage.getItem(chave);

  if (conteudo === null) {

    return [];
  }

  let dados;

  try {

    dados = JSON.parse(conteudo);

  } catch {

    throw new Error(
      `Os dados locais de "${chave}" estão inválidos.`
    );
  }

  if (!Array.isArray(dados)) {

    throw new Error(
      `Formato inválido no armazenamento "${chave}".`
    );
  }

  return dados;
}

/* ==========================================
   05. NOTIFICAR ATUALIZACOES
   ========================================== */

export function notificarAtualizacao(chave) {

  window.dispatchEvent(

    new CustomEvent(EVENTO_DADOS, {

      detail: {

        chave,

        data: new Date().toISOString(),

      },

    })

  );
}

/* ==========================================
   06. SALVAR DADOS LOCAIS
   ========================================== */

export function salvarDadosLocais(chave, dados) {

  if (!Array.isArray(dados)) {

    throw new Error(
      "Os dados devem ser armazenados em uma lista."
    );
  }

  localStorage.setItem(

    chave,

    JSON.stringify(dados)

  );

  notificarAtualizacao(chave);

  return dados;
}

/* ==========================================
   07. PRODUTORES LOCAIS
   ========================================== */

export function obterProdutoresLocais() {

  return lerDadosLocais(
    CHAVES_STORAGE.PRODUTORES
  );
}

export function obterProdutorLocal(id) {

  return obterProdutoresLocais().find(

    (produtor) =>
      String(produtor.id) === String(id)

  ) || null;
}

/* ==========================================
   08. PRODUTOS LOCAIS
   ========================================== */

export function obterProdutosLocais() {

  return lerDadosLocais(
    CHAVES_STORAGE.PRODUTOS
  );
}

export function obterProdutoLocal(id) {

  return obterProdutosLocais().find(

    (produto) =>
      String(produto.id) === String(id)

  ) || null;
}

export function obterProdutosPorProdutor(id) {

  return obterProdutosLocais().filter(

    (produto) =>
      String(produto.produtorId) === String(id)

  );
}

/* ==========================================
   09. PERFIL PUBLICO DO PRODUTOR

   Nao expoe e-mail, telefone ou informacoes
   privadas da conta demonstrativa.
   ========================================== */

export function normalizarProdutor(produtor) {

  return {

    id: produtor.id,

    nome: produtor.nome || "",

    propriedade: produtor.propriedade || "",

    comunidade: produtor.comunidade || "",

    cidade: produtor.cidade || "Paragominas",

    uf: produtor.uf || "PA",

    descricao: produtor.descricao || "",

    foto: produtor.foto || "",

    fotoAlt:
      produtor.propriedade || produtor.nome || "",

    pedidoMinimoCentavos:
      Number(produtor.pedidoMinimoCentavos || 0),

    entregaDisponivel:
      produtor.entregaDisponivel !== false,

    pontosRetirada:
      Array.isArray(produtor.pontosRetirada)

        ? produtor.pontosRetirada.filter(
            (ponto) => ponto.disponivel !== false
          )

        : [],

    ativo: produtor.ativo !== false,

    origem: "local",

  };
}

/* ==========================================
   10. NORMALIZACAO DOS PRODUTOS LOCAIS
   ========================================== */

export function normalizarProduto(

  produto,

  produtor = null

) {

  const estoque = Number(produto.estoque);

  const preco = Number(produto.precoCentavos);

  return {

    ...produto,

    id: produto.id,

    nome: produto.nome || "",

    variedade: produto.variedade || "",

    produtorId: produto.produtorId,

    produtorNome:
      produtor?.nome ||
      produto.produtorNome ||
      "Produtor rural",

    comunidade:
      produtor?.comunidade ||
      produto.comunidade ||
      "",

    categoria:
      produto.categoria ||
      produto.categoriaId ||
      "",

    categoriaId:
      produto.categoriaId ||
      produto.categoria ||
      "",

    categoriaNome:
      produto.categoriaNome ||
      produto.categoria ||
      "",

    descricao: produto.descricao || "",

    conservacao: produto.conservacao || "",

    precoCentavos: preco,

    estoque,

    estoqueMinimo:
      Number(produto.estoqueMinimo ?? 5),

    unidadeNome:
      produto.unidadeNome || "unidade",

    unidadeDetalhe: {

      ...produto.unidadeDetalhe,

      passo:
        Number(produto.unidadeDetalhe?.passo ?? 1),

      fracionavel:
        Boolean(
          produto.unidadeDetalhe?.fracionavel
        ),

    },

    foto: produto.foto || "",

    fotoAlt:
      produto.fotoAlt ||
      produto.nome ||
      "Produto rural",

    safra: produto.safra || [],

    ativo: produto.ativo !== false,

    disponivel:

      produto.ativo !== false &&

      produto.disponivel !== false &&

      produtor?.ativo !== false &&

      Number.isFinite(estoque) &&

      estoque > 0 &&

      Number.isSafeInteger(preco) &&

      preco > 0,

    origem: "local",

  };
}

/* ==========================================
   11. PRODUTOS PUBLICOS LOCAIS
   ========================================== */

export function obterProdutosPublicosLocais() {

  const produtores = obterProdutoresLocais();

  const mapaProdutores = new Map(

    produtores.map((produtor) => [

      String(produtor.id),

      produtor,

    ])

  );

  return obterProdutosLocais()

    .filter((produto) => {

      const produtor = mapaProdutores.get(
        String(produto.produtorId)
      );

      return (

        produto.ativo !== false &&

        Boolean(produtor) &&

        produtor.ativo !== false

      );

    })

    .map((produto) =>

      normalizarProduto(

        produto,

        mapaProdutores.get(
          String(produto.produtorId)
        )

      )

    );
}

/* ==========================================
   12. PRODUTORES PUBLICOS LOCAIS
   ========================================== */

export function obterProdutoresPublicosLocais() {

  return obterProdutoresLocais()

    .filter(
      (produtor) => produtor.ativo !== false
    )

    .map(normalizarProdutor);
}

/* ==========================================
   13. INTEGRAR LISTAS REMOTAS E LOCAIS
   ========================================== */

export function integrarListas(

  dadosRemotos = [],

  dadosLocais = []

) {

  const mapa = new Map();

  for (const item of dadosRemotos) {

    if (item?.id != null) {

      mapa.set(String(item.id), item);

    }
  }

  for (const item of dadosLocais) {

    if (item?.id != null) {

      mapa.set(String(item.id), item);

    }
  }

  return Array.from(mapa.values());
}

/* ==========================================
   14. PRESERVAR FORMATO DA API ORIGINAL
   ========================================== */

function integrarResposta(

  dadosRemotos,

  dadosLocais,

  propriedade

) {

  if (Array.isArray(dadosRemotos)) {

    return integrarListas(
      dadosRemotos,
      dadosLocais
    );
  }

  if (
    dadosRemotos &&
    Array.isArray(dadosRemotos[propriedade])
  ) {

    return {

      ...dadosRemotos,

      [propriedade]: integrarListas(

        dadosRemotos[propriedade],

        dadosLocais

      ),

    };
  }

  throw new Error(
    `Formato inesperado na lista de ${propriedade}.`
  );
}

/* ==========================================
   15. CONSULTA REMOTA ORIGINAL
   ========================================== */

export async function consultarApiRemota(

  url,

  opcoes = {}

) {

  return fetch(url, opcoes);
}

/* ==========================================
   16. CRIAR RESPOSTA JSON
   ========================================== */

function respostaJson(dados, status = 200) {

  return new Response(

    JSON.stringify(dados),

    {

      status,

      headers: {

        "Content-Type":
          "application/json; charset=utf-8",

      },

    }

  );
}

/* ==========================================
   17. CONSULTA INTEGRADA
   ========================================== */

export async function consultarApi(

  url,

  opcoes = {}

) {

  const endereco = new URL(
    url,
    window.location.origin
  );

  const base = new URL(API_BASE + "/");

  // Preserva consultas a outras APIs,
  // incluindo servicos externos.

  if (

    endereco.origin !== base.origin ||

    !endereco.pathname.startsWith(
      base.pathname
    )

  ) {

    return consultarApiRemota(url, opcoes);
  }

  const caminho = endereco.pathname.slice(
    base.pathname.length
  );

  /* LISTA GERAL DE PRODUTOS */

  if (caminho === "produtos.json") {

    const resposta = await consultarApiRemota(
      url,
      opcoes
    );

    if (!resposta.ok) return resposta;

    const dadosRemotos = await resposta.json();

    const dadosLocais =
      obterProdutosPublicosLocais();

    return respostaJson(

      integrarResposta(

        dadosRemotos,

        dadosLocais,

        "produtos"

      )

    );
  }

  /* LISTA GERAL DE PRODUTORES */

  if (caminho === "produtores.json") {

    const resposta = await consultarApiRemota(
      url,
      opcoes
    );

    if (!resposta.ok) return resposta;

    const dadosRemotos = await resposta.json();

    const dadosLocais =
      obterProdutoresPublicosLocais();

    return respostaJson(

      integrarResposta(

        dadosRemotos,

        dadosLocais,

        "produtores"

      )

    );
  }

  /* DETALHES DE UM PRODUTO */

  const rotaProduto = caminho.match(

    /^produtos\/([^/]+)\.json$/

  );

  if (rotaProduto) {

    const id = decodeURIComponent(
      rotaProduto[1]
    );

    const produto = obterProdutoLocal(id);

    if (produto) {

      const produtor = obterProdutorLocal(
        produto.produtorId
      );

      if (

        produto.ativo === false ||

        !produtor ||

        produtor.ativo === false

      ) {

        return respostaJson(

          { mensagem: "Produto não encontrado." },

          404

        );
      }

      return respostaJson(

        normalizarProduto(
          produto,
          produtor
        )

      );
    }

    // Identificadores locais inexistentes
    // nao precisam consultar a API remota.

    if (id.startsWith("PRD-")) {

      return respostaJson(

        { mensagem: "Produto não encontrado." },

        404

      );
    }
  }

  /* DETALHES DE UM PRODUTOR */

  const rotaProdutor = caminho.match(

    /^produtores\/([^/]+)\.json$/

  );

  if (rotaProdutor) {

    const id = decodeURIComponent(
      rotaProdutor[1]
    );

    const produtor = obterProdutorLocal(id);

    if (produtor) {

      if (produtor.ativo === false) {

        return respostaJson(

          { mensagem: "Produtor indisponível." },

          404

        );
      }

      const produtos =
        obterProdutosPorProdutor(id)

          .filter(
            (produto) => produto.ativo !== false
          )

          .map(
            (produto) =>
              normalizarProduto(
                produto,
                produtor
              )
          );

      return respostaJson({

        ...normalizarProdutor(produtor),

        produtos,

      });
    }

    if (id.startsWith("PRO-")) {

      return respostaJson(

        { mensagem: "Produtor não encontrado." },

        404

      );
    }
  }

  /* DEMAIS CONSULTAS DA API ORIGINAL */

  return consultarApiRemota(
    url,
    opcoes
  );
}

/* ==========================================
   FIM DA INTEGRACAO DA API
   AGROFEIRA REACT - ETAPA 12.15.1
   ========================================== */
