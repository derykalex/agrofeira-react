import useApi from "./useApi.js";

export default function useCep(valor) {
  const cep = String(valor ?? "").replace(/\D/g, "");
  const consulta = useApi(cep.length === 8 ? `https://viacep.com.br/ws/${cep}/json/` : null);
  const dados = consulta.dados;
  const erro = consulta.erro ? "Não foi possível consultar o CEP." :
    dados?.erro ? "CEP não encontrado." :
    dados && (dados.localidade !== "Paragominas" || dados.uf !== "PA") ? "Entregamos só em Paragominas." : "";
  const confirmado = Boolean(dados && !erro && !consulta.carregando);
  return { ...consulta, erro, confirmado };
}
