
/* ==========================================
   AGROFEIRA REACT
   CALCULO DE FRETE E ENTREGA
   ETAPA 9.5 - REQUISITO R6
   Arquivo: src/utils/calcularFrete.js
   ========================================== */

/* ==========================================
   1. CONFIGURACOES DE ENTREGA
   ========================================== */

export const CONFIG_FRETE = {

  cidadeAtendida: "Paragominas",

  estadoAtendido: "PA",

  valorEntrega: 10.00,

  valorFreteGratis: 200.00,

};

/* ==========================================
   2. FORMATAR VALORES MONETARIOS
   ========================================== */

export function formatarMoeda(valor = 0) {

  const numero = Number(valor);

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(
    Number.isFinite(numero) ? numero : 0
  );

}

/* ==========================================
   3. NORMALIZAR TEXTOS
   ========================================== */

export function normalizarTexto(texto = "") {

  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

}

/* ==========================================
   4. VALIDAR ENDERECO
   ========================================== */

export function validarEndereco(endereco = {}) {

  const erros = [];

  const cep = String(
    endereco.cep ?? ""
  ).replace(/\D/g, "");

  if (cep.length !== 8) {

    erros.push("Informe um CEP válido.");

  }

  const camposObrigatorios = [
    {
      campo: "logradouro",
      nome: "Rua ou logradouro",
    },
    {
      campo: "numero",
      nome: "Número",
    },
    {
      campo: "bairro",
      nome: "Bairro",
    },
    {
      campo: "cidade",
      nome: "Cidade",
    },
    {
      campo: "uf",
      nome: "Estado",
    },
  ];

  for (const item of camposObrigatorios) {

    const valor = String(
      endereco[item.campo] ?? ""
    ).trim();

    if (!valor) {

      erros.push(
        `${item.nome} é obrigatório.`
      );

    }

  }

  return {
    valido: erros.length === 0,
    erros,
  };

}

/* ==========================================
   5. VERIFICAR AREA DE ENTREGA
   ========================================== */

export function verificarAreaEntrega(
  endereco = {}
) {

  const cidade = normalizarTexto(
    endereco.cidade
  );

  const estado = normalizarTexto(
    endereco.uf
  );

  const cidadeAtendida = normalizarTexto(
    CONFIG_FRETE.cidadeAtendida
  );

  const estadoAtendido = normalizarTexto(
    CONFIG_FRETE.estadoAtendido
  );

  const disponivel =
    cidade === cidadeAtendida &&
    estado === estadoAtendido;

  return {

    disponivel,

    mensagem: disponivel
      ? "Endereço dentro da área de entrega."
      : "No momento, realizamos entregas somente em Paragominas - PA.",

  };

}

/* ==========================================
   6. CALCULAR FRETE
   ========================================== */

export function calcularFrete({

  modalidade = "",
  endereco = {},
  subtotal = 0,

} = {}) {

  const valorSubtotal = Number(subtotal);

  /* VALIDAR SUBTOTAL */

  if (
    !Number.isFinite(valorSubtotal) ||
    valorSubtotal < 0
  ) {

    return {

      disponivel: false,

      valor: null,

      gratuito: false,

      mensagem: "Subtotal inválido.",

      faltaParaFreteGratis: null,

    };

  }

  /* RETIRADA PRESENCIAL */

  if (modalidade === "retirada") {

    return {

      disponivel: true,

      valor: 0,

      gratuito: true,

      mensagem:
        "Retirada presencial sem custo de frete.",

      faltaParaFreteGratis: 0,

    };

  }

  /* MODALIDADE INVALIDA */

  if (modalidade !== "entrega") {

    return {

      disponivel: false,

      valor: null,

      gratuito: false,

      mensagem:
        "Selecione uma modalidade de recebimento.",

      faltaParaFreteGratis: null,

    };

  }

  /* VALIDAR ENDERECO */

  const validacao = validarEndereco(endereco);

  if (!validacao.valido) {

    return {

      disponivel: false,

      valor: null,

      gratuito: false,

      mensagem:
        "Preencha o endereço para calcular o frete.",

      faltaParaFreteGratis: null,

    };

  }

  /* VERIFICAR AREA ATENDIDA */

  const area = verificarAreaEntrega(endereco);

  if (!area.disponivel) {

    return {

      disponivel: false,

      valor: null,

      gratuito: false,

      mensagem: area.mensagem,

      faltaParaFreteGratis: null,

    };

  }

  /* FRETE GRATIS */

  if (
    valorSubtotal >= CONFIG_FRETE.valorFreteGratis
  ) {

    return {

      disponivel: true,

      valor: 0,

      gratuito: true,

      mensagem:
        "Parabéns! Seu pedido possui frete grátis.",

      faltaParaFreteGratis: 0,

    };

  }

  /* FRETE PADRAO */

  const faltaParaFreteGratis = Math.max(
    0,
    Math.round(
      (
        CONFIG_FRETE.valorFreteGratis -
        valorSubtotal
      ) * 100
    ) / 100
  );

  return {

    disponivel: true,

    valor: CONFIG_FRETE.valorEntrega,

    gratuito: false,

    mensagem:
      `Adicione mais ${formatarMoeda(
        faltaParaFreteGratis
      )} para receber frete grátis.`,

    faltaParaFreteGratis,

  };

}

/* ==========================================
   7. CALCULAR TOTAL DO PEDIDO
   ========================================== */

export function calcularTotalPedido(
  subtotal = 0,
  frete = 0
) {

  if (
    subtotal == null ||
    frete == null
  ) {
    return null;
  }

  const valorSubtotal = Number(subtotal);

  const valorFrete = Number(frete);

  if (
    !Number.isFinite(valorSubtotal) ||
    !Number.isFinite(valorFrete) ||
    valorSubtotal < 0 ||
    valorFrete < 0
  ) {

    return null;

  }

  return Math.round(
    (valorSubtotal + valorFrete) * 100
  ) / 100;

}

/* EXPORTACAO PADRAO */

export default calcularFrete;

/* ==========================================
   FIM DO ARQUIVO CALCULARFRETE.JS
   ========================================== */
