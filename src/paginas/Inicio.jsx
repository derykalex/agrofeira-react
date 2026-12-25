import { Link } from "react-router";
import useApi from "../hooks/useApi.js";

const URL_TEMPO = "https://api.open-meteo.com/v1/forecast" +
  "?latitude=-2.99&longitude=-47.35" +
  "&daily=temperature_2m_max,precipitation_probability_max" +
  "&timezone=America%2FBelem&forecast_days=7";

export default function Inicio() {
  const { dados, carregando, erro, tentarNovamente } = useApi(URL_TEMPO);
  const dias = dados?.daily;
  const indice = dias?.time?.findIndex(data => new Date(data + "T12:00").getDay() === 6) ?? -1;
  const maxima = dias?.temperature_2m_max?.[indice];
  const chuva = dias?.precipitation_probability_max?.[indice];
  const disponivel = indice >= 0 && Number.isFinite(maxima) && Number.isFinite(chuva);
  return (
    <section>
      <div className="hero">
        <span className="etiqueta">🌿 Agricultura familiar</span>
        <h1>Da terra para a sua mesa.</h1>
        <p>Conheça os produtos dos agricultores de Paragominas e valorize a produção local.</p>
        <Link className="botao" to="/catalogo">Explorar catálogo →</Link>
      </div>
      <section className="hero previsao-feira" aria-labelledby="titulo-previsao">
        <h2 id="titulo-previsao">Previsão para o sábado de feira</h2>
        {carregando ? <p role="status">Consultando previsão do tempo...</p> :
          erro || !disponivel ? <div role="alert">
            <p>Não foi possível obter a previsão de sábado.</p>
            <button className="botao" type="button" onClick={tentarNovamente}>Tentar novamente</button>
          </div> : <div>
            <p>{new Date(dias.time[indice] + "T12:00").toLocaleDateString("pt-BR", { dateStyle: "long" })}</p>
            <p>Temperatura máxima: <strong>{maxima.toLocaleString("pt-BR")} °C</strong></p>
            <p>Chance de chuva: <strong>{chuva.toLocaleString("pt-BR")}%</strong></p>
          </div>}
        <small>Fonte: Open-Meteo • Paragominas, PA.</small>
      </section>
    </section>
  );
}
