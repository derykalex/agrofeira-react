import test from "node:test";
import assert from "node:assert/strict";
import reducer, { estadoInicial, quantidadeValida } from "../src/contextos/carrinhoReducer.js";
import { pontosComuns } from "../src/utils/pontosComuns.js";
import { validarPedido } from "../src/utils/validarPedido.js";
import { calcularFrete } from "../src/utils/calcularFrete.js";
import { estaNaSafra, formatarPreco } from "../src/api.js";

const litro = { id: 1, nome: "Leite", precoCentavos: 2200, estoque: 10, produtorId: 1, produtorNome: "A", unidadeDetalhe: { fracionavel: true, passo: .5 } };
const inteiro = { ...litro, id: 2, produtorId: 2, produtorNome: "B", unidadeDetalhe: { fracionavel: false, passo: 1 } };
const pontos = [{id: 1, tipo: "retirada", produtores: [1]}, {id: 2,tipo: "entrega",produtores:[1,2]}];
const produtores = [{id:1,nome:"A",pedidoMinimoCentavos:2000,pontosRetirada:[pontos[0]]},{id:2,nome:"B",pedidoMinimoCentavos:3000,pontosRetirada:[pontos[0]]}];
const add = (estado, produto, quantidade) => reducer(estado,{type:"ADICIONAR",payload:{produto,quantidade}});
test("litro aceita 1,2 e 0,1, mesmo com passo 0,5",()=>{
  assert.equal(quantidadeValida(litro,1.2),true);
  assert.equal(quantidadeValida(litro,.1),true);
  assert.equal(quantidadeValida(litro,1.23),false);
});
test("unidade inteira, zero, negativos e limite",()=>{
  for(const q of [0,-1,1.5,11,NaN]) assert.equal(quantidadeValida(inteiro,q),false);
  assert.equal(quantidadeValida(inteiro,10),true);
});
test("somar produto preserva preço unitário original",()=>{
  const primeiro=add(estadoInicial,litro,1.2);
  const segundo=add(primeiro,{...litro,precoCentavos:3000},.1);
  assert.equal(segundo.itens.length,1);
  assert.equal(segundo.itens[0].quantidade,1.3);
  assert.equal(segundo.itens[0].produto.precoCentavos,2200);
  assert.equal(add(segundo,litro,10),segundo);
  assert.equal(add(segundo,litro,-.1),segundo);
});
test("alterar quantidade inválida, remover e limpar",()=>{
  const e=add(estadoInicial,inteiro,1);
  const alterado=reducer(e,{type:"ALTERAR_QUANTIDADE",payload:{id:2,quantidade:1.5}});
  assert.equal(alterado.itens[0].quantidade,1);
  assert.equal(reducer(e,{type:"REMOVER",payload:2}).itens.length,0);
  assert.equal(reducer(e,{type:"LIMPAR"}).itens.length,0);
});
test("ponto oficial precisa atender todos os produtores",()=>{
  assert.deepEqual(pontosComuns(pontos,produtores).map(p=>p.id),[2]);
  assert.equal(pontosComuns(pontos,[]).length,0);
});
test("logística local não inventa retirada comum",()=>{
  const local={id:"PRO-TESTE",entregaDisponivel:true,pontosRetirada:[{id:"RET-X",nome:"Local específico"}]};
  assert.deepEqual(pontosComuns(pontos,[produtores[0],local]).map(p=>p.id),[2]);
  assert.equal(pontosComuns(pontos,[produtores[0],{...local,entregaDisponivel:false}]).length,0);
});
test("validação informa pedido mínimo e arredonda subtotal",()=>{
  const v=validarPedido({itens:[{produto:litro,quantidade:1.1},{produto:inteiro,quantidade:1}],produtores,modalidade:"retirada",pontosSelecionados:{1:1,2:1}});
  assert.equal(v.subtotalCentavos,4620);
  assert.equal(v.valido,false);
  assert.equal(v.pedidosMinimos.find(p=>String(p.produtorId)==="2").valido,false);
});
test("entrega de outra cidade recusada e retirada sem frete",()=>{
  assert.equal(calcularFrete({modalidade:"retirada",subtotal:50}).valor,0);
  const endereco={cep:"66010-000",logradouro:"Rua teste",numero:"1",bairro:"Centro",cidade:"Belém",uf:"PA"};
  assert.equal(calcularFrete({modalidade:"entrega",endereco,subtotal:50}).disponivel,false);
});
test("safra que cruza o ano e moeda em centavos",()=>{
  const mes=new Date().getMonth()+1;
  assert.equal(estaNaSafra({inicio:12,fim:4}),mes===12||mes<=4);
  assert.match(formatarPreco(3500),/35,00/);
});
