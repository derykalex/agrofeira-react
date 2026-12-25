
export const estadoInicial = {
  itens: [],
};

export function quantidadeValida(produto, quantidade) {
  const passo = Number(
    produto.unidadeDetalhe?.passo ?? 1
  );

  const q = Number(quantidade);

  return (
    Number.isFinite(q) &&
    passo > 0 &&
    q >= passo &&
    q <= Number(produto.estoque) &&
    (produto.unidadeDetalhe?.fracionavel ||
      Number.isInteger(q)) &&
    Math.abs(q / passo - Math.round(q / passo)) < 0.000001
  );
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
        ).toFixed(6)
      );

      if (!quantidadeValida(produto, novaQuantidade)) {
        return estado;
      }

      if (existente) {
        return {
          ...estado,
          itens: estado.itens.map((item) =>
            item.produto.id === produto.id
              ? {
                  produto,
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
