import { entrega } from "../utils/pontosComuns.js";

export default function PontosRetirada({ pontos, escolhido, onChange, consulta }) {
  return <section className="pontos-retirada">
    <h2>Recebimento do pedido</h2>
    <p>Escolha um único ponto que atenda todos os produtores.</p>
    {consulta.carregando && <p role="status">Consultando pontos de recebimento...</p>}
    {consulta.erro && <div role="alert"><p>Não foi possível consultar os pontos.</p>
      <button type="button" className="botao" onClick={consulta.tentarNovamente}>Tentar de novo</button></div>}
    {!consulta.carregando && !consulta.erro && !pontos.length &&
      <p role="status">Nenhum ponto atende todos os produtores. Separe o pedido.</p>}
    <fieldset className="lista-pontos-retirada">
      <legend>Pontos em comum</legend>
      {pontos.map(ponto => <label className="opcao-retirada" key={ponto.id}>
        <input type="radio" name="ponto-comum" value={ponto.id}
          checked={String(escolhido?.id) === String(ponto.id)}
          onChange={() => onChange(String(ponto.id))} />
        <span>{entrega(ponto) ? "🚚" : "📍"} <strong>{ponto.nome}</strong>
          {ponto.quando && <small> — {ponto.quando}</small>}
        </span>
      </label>)}
    </fieldset>
  </section>;
}
