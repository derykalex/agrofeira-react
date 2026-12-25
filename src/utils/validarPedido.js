
/* ==========================================
   AGROFEIRA REACT
   VALIDACAO COMPLETA DE PEDIDOS
   ETAPA 9.6 - REQUISITO R6
   Arquivo: src/utils/validarPedido.js
   ========================================== */

import {
  calcularFrete,
  validarEndereco,
  formatarMoeda,
} from "./calcularFrete.js";

/* ==========================================
   1. AGRUPAR PRODUTOS POR PRODUTOR
   ========================================== */

export function agruparPorProdutor(itens = []) {

  const grupos = new Map();

  for (const item of itens) {

    const produto = item.produto;

    if (!produto || produto.produtorId == null) {
      continue;
    }

    const id = String(produto.produtorId);

    if (!grupos.has(id)) {

      grupos.set(id, {

        id,

        nome: produto.produtorNome || "Produtor",

        itens: [],

        subtotalCentavos: 0,

      });

    }

    const grupo = grupos.get(id);

    grupo.itens.push(item);

    const subtotal = Math.round(
      Number(produto.precoCentavos) *
      Number(item.quantidade)
    );

    if (Number.isFinite(subtotal)) {

      grupo.subtotalCentavos += subtotal;

    }

  }

  return Array.from(grupos.values());

}

/* ==========================================
   2. VALIDAR PRODUTOS E ESTOQUE
   ========================================== */

export function validarProdutos(itens = []) {

  const erros = [];

  if (itens.length === 0) {

    erros.push("O carrinho está vazio.");

  }

  for (const item of itens) {

    const produto = item.produto;

    if (!produto) {

      erros.push("Produto inválido no carrinho.");

      continue;

    }

    const nome = produto.nome || "Produto";

    const quantidade = Number(item.quantidade);

    const estoque = Number(produto.estoque);

    const preco = Number(produto.precoCentavos);

    const passo = Number(
      produto.unidadeDetalhe?.passo ?? 1
    );

    /* VALIDAR PRODUTOR */

    if (produto.produtorId == null) {

      erros.push(
        `${nome}: produtor não identificado.`
      );

    }

    /* VALIDAR QUANTIDADE */

    if (
      !Number.isFinite(quantidade) ||
      quantidade <= 0
    ) {

      erros.push(
        `${nome}: quantidade inválida.`
      );

    }

    /* VALIDAR ESTOQUE */

    if (
      produto.estoque == null ||
      !Number.isFinite(estoque) ||
      estoque < 0
    ) {

      erros.push(
        `${nome}: estoque não informado ou inválido.`
      );

    } else if (
      quantidade > estoque + 0.000001
    ) {

      erros.push(
        `${nome}: quantidade superior ao estoque disponível.`
      );

    }

    /* VALIDAR DISPONIBILIDADE */

    if (produto.disponivel === false) {

      erros.push(
        `${nome}: produto indisponível.`
      );

    }

    /* VALIDAR PRECO */

    if (
      produto.precoCentavos == null ||
      !Number.isFinite(preco) ||
      preco < 0
    ) {

      erros.push(
        `${nome}: preço inválido.`
      );

    }

    /* VALIDAR UNIDADE DE VENDA */

    if (
      !Number.isFinite(passo) ||
      passo <= 0
    ) {

      erros.push(
        `${nome}: unidade de venda inválida.`
      );

    } else if (
      Number.isFinite(quantidade) &&
      ((!produto.unidadeDetalhe?.fracionavel && !Number.isInteger(quantidade)) || Math.abs(
        quantidade * 10 -
        Math.round(quantidade * 10)
      ) > 0.000001)
    ) {

      erros.push(
        `${nome}: quantidade incompatível com a unidade de venda.`
      );

    }

  }

  return {

    valido: erros.length === 0,

    erros,

  };

}

/* ==========================================
   3. VALIDAR PEDIDO MINIMO POR PRODUTOR
   ========================================== */

export function validarPedidoMinimo(
  itens = [],
  produtores = []
) {

  const grupos = agruparPorProdutor(itens);

  return grupos.map((grupo) => {

    const produtor = produtores.find(
      (item) =>
        String(item.id) === grupo.id
    );

    const minimoOriginal =
      produtor?.pedidoMinimoCentavos;

    const minimo = Number(minimoOriginal);

    /* PEDIDO MINIMO NAO INFORMADO */

    if (
      !produtor ||
      minimoOriginal == null ||
      !Number.isFinite(minimo) ||
      minimo < 0
    ) {

      return {

        produtorId: grupo.id,

        nome: grupo.nome,

        valido: false,

        subtotalCentavos:
          grupo.subtotalCentavos,

        minimoCentavos: null,

        faltaCentavos: null,

        mensagem:
          "Não foi possível verificar o pedido mínimo.",

      };

    }

    /* CALCULAR VALOR RESTANTE */

    const falta = Math.max(
      0,
      minimo - grupo.subtotalCentavos
    );

    return {

      produtorId: grupo.id,

      nome: produtor.nome || grupo.nome,

      valido: falta === 0,

      subtotalCentavos:
        grupo.subtotalCentavos,

      minimoCentavos: minimo,

      faltaCentavos: falta,

      mensagem:
        falta > 0
          ? `Faltam ${formatarMoeda(
              falta / 100
            )} para atingir o pedido mínimo.`
          : "Pedido mínimo atingido.",

    };

  });

}

/* ==========================================
   4. VALIDAR PONTOS DE RETIRADA
   ========================================== */

export function validarRetirada(
  produtores = [],
  selecionados = {}
) {

  const erros = [];
  const escolhidos = new Set(produtores.map(p => selecionados[String(p.id)]).filter(v => v != null && v !== "").map(String));
  if (escolhidos.size > 1) erros.push("Escolha um único ponto para todo o pedido.");

  for (const produtor of produtores) {

    const id = String(produtor.id);

    const nome = produtor.nome || "Produtor";

    const pontos = Array.isArray(
      produtor.pontosRetirada
    )
      ? produtor.pontosRetirada
      : [];

    const pontosDisponiveis = pontos.filter(
      (ponto) =>
        ponto &&
        ponto.id != null &&
        ponto.disponivel !== false
    );

    /* VERIFICAR DISPONIBILIDADE */

    if (pontosDisponiveis.length === 0) {

      erros.push(
        `${nome}: nenhum ponto de retirada disponível.`
      );

      continue;

    }

    const pontoSelecionado = selecionados[id];

    /* VERIFICAR SELECAO */

    if (
      pontoSelecionado == null ||
      pontoSelecionado === ""
    ) {

      erros.push(
        `Selecione um ponto de retirada para ${nome}.`
      );

      continue;

    }

    /* VALIDAR PONTO SELECIONADO */

    const pontoValido = pontosDisponiveis.some(
      (ponto) =>
        String(ponto.id) ===
        String(pontoSelecionado)
    );

    if (!pontoValido) {

      erros.push(
        `${nome}: ponto de retirada inválido.`
      );

    }

  }

  return {

    valido: erros.length === 0,

    erros,

  };

}

/* ==========================================
   5. VALIDACAO COMPLETA DO PEDIDO
   ========================================== */

export function validarPedido({

  itens = [],

  produtores = [],

  modalidade = "",

  endereco = {},

  pontosSelecionados = {},

} = {}) {

  const erros = [];

  /* AGRUPAR PRODUTOS */

  const grupos = agruparPorProdutor(itens);

  const idsProdutores = new Set(
    grupos.map((grupo) => grupo.id)
  );

  const produtoresPedido = produtores.filter(
    (produtor) =>
      idsProdutores.has(String(produtor.id))
  );

  /* VALIDAR PRODUTOS */

  const validacaoProdutos =
    validarProdutos(itens);

  erros.push(...validacaoProdutos.erros);

  /* VALIDAR PEDIDOS MINIMOS */

  const pedidosMinimos = validarPedidoMinimo(
    itens,
    produtoresPedido
  );

  for (const pedido of pedidosMinimos) {

    if (!pedido.valido) {

      erros.push(
        `${pedido.nome}: ${pedido.mensagem}`
      );

    }

  }

  /* CALCULAR SUBTOTAL */

  const subtotalCentavos = grupos.reduce(
    (total, grupo) =>
      total + grupo.subtotalCentavos,
    0
  );

  /* VALIDAR MODALIDADE */

  if (
    modalidade !== "entrega" &&
    modalidade !== "retirada"
  ) {

    erros.push(
      "Selecione uma modalidade de recebimento."
    );

  }

  /* ========================================
     ENTREGA DOMICILIAR
     ======================================== */

  if (modalidade === "entrega") {

    const resultadoEndereco =
      validarEndereco(endereco);

    if (!resultadoEndereco.valido) {

      erros.push(
        ...resultadoEndereco.erros
      );

    }

    /* VERIFICAR ENTREGA POR PRODUTOR */

    for (const produtor of produtoresPedido) {

      if (produtor.entregaDisponivel === false) {

        erros.push(
          `${produtor.nome || "Produtor"}: entrega domiciliar indisponível.`
        );

      }

    }

  }

  /* ========================================
     RETIRADA PRESENCIAL
     ======================================== */

  if (modalidade === "retirada") {

    const validacaoRetirada = validarRetirada(

      produtoresPedido,

      pontosSelecionados

    );

    erros.push(
      ...validacaoRetirada.erros
    );

  }

  /* ========================================
     CALCULAR FRETE
     ======================================== */

  const frete = calcularFrete({

    modalidade,

    endereco,

    subtotal: subtotalCentavos / 100,

  });

  if (
    frete.disponivel === false &&
    modalidade === "entrega"
  ) {

    erros.push(
      frete.mensagem ||
      "Entrega indisponível para este endereço."
    );

  }

  /* VALIDAR VALOR DO FRETE */

  const freteValido =

    frete.disponivel === true &&

    frete.valor != null &&

    Number.isFinite(Number(frete.valor)) &&

    Number(frete.valor) >= 0;

  if (!freteValido) {

    erros.push(
      "Não foi possível concluir o cálculo do frete."
    );

  }

  const freteCentavos = freteValido
    ? Math.round(
        Number(frete.valor) * 100
      )
    : null;

  /* ========================================
     CALCULAR TOTAL DO PEDIDO
     ======================================== */

  const totalCentavos =
    freteCentavos === null
      ? null
      : subtotalCentavos + freteCentavos;

  /* ========================================
     RESULTADO FINAL DA VALIDACAO
     ======================================== */

  return {

    valido: erros.length === 0,

    erros: [...new Set(erros)],

    grupos,

    pedidosMinimos,

    subtotalCentavos,

    freteCentavos,

    totalCentavos,

    frete,

    modalidade,

    quantidadeProdutos: itens.length,

    quantidadeProdutores: grupos.length,

  };

}

/* EXPORTACAO PADRAO */

export default validarPedido;

/* ==========================================
   FIM DO ARQUIVO VALIDARPEDIDO.JS
   ========================================== */
