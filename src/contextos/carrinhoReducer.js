
export const estadoInicial = {
  itens: [],
};

// O passo controla as setas; a regra de venda é inteiro ou uma casa decimal.
export function quantidadeValida(produto, quantidade) {
  const q = Number(quantidade);
  const estoque = Number(produto?.estoque);
  return Number.isFinite(q) && q > 0 && Number.isFinite(estoque) &&
    q <= estoque + 0.000001 &&
    (produto.unidadeDetalhe?.fracionavel
      ? Math.abs(q * 10 - Math.round(q * 10)) < 0.000001
      : Number.isInteger(q));
}

export default function carrinhoReducer(estado, acao) {
  switch (acao.type) {
    case "ADICIONAR": {
      const { produto, quantidade } = acao.payload;

      const existente = estado.itens.find(
        (item) => item.produto.id === produto.id
      );

      const novaQuantidade = Number(
        (
          Number(quantidade) +
          (existente?.quantidade ?? 0)
        ).toFixed(1)
      );

      if (!quantidadeValida(produto, quantidade) || !quantidadeValida(produto, novaQuantidade)) {
        return estado;
      }

      if (existente) {
        return {
          ...estado,
          itens: estado.itens.map((item) =>
            item.produto.id === produto.id
              ? {
                  produto: { ...produto, precoCentavos: item.produto.precoCentavos },
                  quantidade: novaQuantidade,
                }
              : item
          ),
        };
      }

      return {
        ...estado,
        itens: [
          ...estado.itens,
          {
            produto,
            quantidade: novaQuantidade,
          },
        ],
      };
    }

    case "ALTERAR_QUANTIDADE": {
      const { id, quantidade } = acao.payload;

      return {
        ...estado,
        itens: estado.itens.map((item) => {
          if (
            item.produto.id !== id ||
            !quantidadeValida(
              item.produto,
              quantidade
            )
          ) {
            return item;
          }

          return {
            ...item,
            quantidade: Number(quantidade),
          };
        }),
      };
    }

    case "REMOVER":
      return {
        ...estado,
        itens: estado.itens.filter(
          (item) => item.produto.id !== acao.payload
        ),
      };

    case "LIMPAR":
      return estadoInicial;

    default:
      return estado;
  }
}
