# Roteiro da entrega — Aula 12 (5,0 pontos)

Leia o enunciado oficial. A atividade é individual, e o professor pode solicitar explicações. As capturas devem corresponder exatamente à versão entregue; não reutilizar imagens de outro projeto ou de outra versão.

## Teste local e publicação

1. Abra a pasta agrofeira-react no VS Code. Execute npm ci, npm test, npm run lint e npm run dev. Verifique os fluxos abaixo no navegador. Pare o servidor com Ctrl+C.
2. npm run build; npm run preview. Em outra aba, abra /agrofeira-react/produto/7. Confira a navegação, o tema e o carrinho.
3. git status; git log --oneline; git push origin main. Não execute git init novamente nem use force push. O histórico deve registrar alterações reais.
4. Configure Settings > Pages > Deploy from a branch > main > /docs > Save. Aguarde e teste https://derykalex.github.io/agrofeira-react/produto/7.
5. No SIGAA, anexe SEPARADAMENTE projeto_Alex_da_Silva_Oliveira.pdf e agrofeira-react_Alex_da_Silva_Oliveira.zip, com a pasta do código sem node_modules e com docs.

## Capturas obrigatórias

Use a barra de endereço em todas as capturas do navegador, e mantenha dados de demonstração fictícios. Cada imagem terá legenda. Os números abaixo são grupos da atividade; alguns exigem duas imagens.

1. Catálogo, selos, cabeçalho e contador com itens.
2. Catálogo filtrado e busca sem resultado.
3. Em início, F12 > Network > Disable cache > Offline; abra catálogo, mostre erro, volte Online e clique Tentar de novo.
4. Em Network, filtro Fetch/XHR, mostre produtos.json cancelada e outra 200 (Modo Estrito).
5. /produto/7 colado em aba nova.
6. /produto/999: página de não encontrado acompanhada de Network com 404.
7. /produtor/3.
8. Carrinho com tapioca e chocolate, dois produtores, quantidade fracionada, pedido mínimo pendente e pontos em comum.
9. Entrega: 68625-440 (rua e bairro) e 66010-000 (recusa).
10. Início com previsão real do sábado.
11. Tema escuro.
12. F12 > Application > Local storage com agrofeira-carrinho, agrofeira-tema e agrofeira-pedidos.
13. Lista de pendências com ao menos dois motivos.
14. Resumo de pedido finalizado /pedido/... com Carrinho (0).
15. Meus pedidos com dois pedidos.
16. Catálogo a 360 px e 1280 px no modo dispositivo, lado a lado.
17. Foco do teclado em cartão/botão no tema escuro.
18. VS Code: useApi.js e uma página que o usa, lado a lado.
19. Campo inválido após interação (digite e apague o nome, depois Tab).
20. Elements com .aplicacao[data-tema="escuro"] selecionado e os tokens aplicados.
21. Página de commits no GitHub.
22. Pages: /agrofeira-react/produto/7 colado em aba nova, mostrando a pupunha.

## Validação adicional dos módulos do aluno

Cadastrar cliente fictício, fazer login, gerenciar favoritos e endereço; cadastrar agricultor fictício, novo produto, preço, estoque, logística, abrir catálogo e perfil público; efetuar pedido de produto local e verificar estoque e pedidos recebidos. Não utilizar informações reais.

## Registro escrito

Responder as 7 perguntas da Parte 3 com suas palavras, utilizando a listagem de efeitos e o código atualizado. A primeira página do PDF precisa portar ambos os links. A avaliação exige evidências reais: não envie um PDF com espaços reservados.
