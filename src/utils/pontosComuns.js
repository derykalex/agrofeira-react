// Pontos oficiais: um mesmo identificador deve atender todos os produtores.
// Produtores de demonstração só participam se sua logística local permitir.
const mesmoId = (a, b) => String(a) === String(b);
const local = p => String(p.id).startsWith("AGR-") || String(p.id).startsWith("PROD-") || !/^\d+$/.test(String(p.id));
const nomeNormalizado = v => String(v ?? "").trim().toLowerCase();
const disponivel = p => p && p.disponivel !== false;
export const entrega = ponto => nomeNormalizado(ponto?.tipo) === "entrega";
export function pontosComuns(pontos, produtores) {
  if (!Array.isArray(pontos) || !produtores.length) return [];
  const oficiais = pontos.filter(disponivel);
  const somenteLocais = produtores.every(local);
  const extras = somenteLocais ? (produtores[0].pontosRetirada ?? []).filter(disponivel)
    .filter(p => !entrega(p)).map(p => ({ ...p, tipo: "retirada", produtores: [] })) : [];
  return [...oficiais, ...extras].filter(ponto => produtores.every(produtor => {
    if (!local(produtor)) return (ponto.produtores ?? []).some(id => mesmoId(id, produtor.id));
    if (entrega(ponto)) return produtor.entregaDisponivel !== false;
    return (produtor.pontosRetirada ?? []).some(p => disponivel(p) &&
      (mesmoId(p.id, ponto.id) || nomeNormalizado(p.nome) === nomeNormalizado(ponto.nome)));
  })).filter((p, indice, lista) => lista.findIndex(x => mesmoId(x.id, p.id)) === indice);
}
