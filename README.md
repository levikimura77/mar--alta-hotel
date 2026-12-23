# Maré Alta Hotel

Site responsivo de um hotel fictício na Praia de Piedade, em Jaboatão dos Guararapes (PE). Em uma única página, o visitante pode comparar acomodações, simular o custo de uma estadia ou evento e explorar um roteiro pela Grande Recife.

![Piscina do Maré Alta Hotel de frente para o Atlântico](assets/hotel.webp)

## Como executar

Abra [index.html](index.html) em um navegador atualizado com JavaScript habilitado. As imagens, fontes e bibliotecas estão incluídas em [assets/](assets/). O projeto dispensa instalação de pacotes e compilação.

Se preferir usar um servidor local, execute o comando abaixo na pasta do projeto com Python 3 instalado.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Acesse [http://127.0.0.1:8000](http://127.0.0.1:8000). Para encerrar o servidor, pressione `Ctrl+C` no terminal.

## Funcionalidades

- Menu fixo com indicação da seção atual e barra de progresso da leitura.
- Consulta de diárias por período, quantidade de hóspedes e categoria de quarto.
- Pacotes promocionais e estimativa de orçamento para eventos de até 120 pessoas.
- Galeria com pausa, ampliação e navegação por setas ou gestos de deslizar.
- Guia local com sugestões para manhã, tarde e noite e links para o Google Maps.
- Animações de entrada, rolagem e interação que respeitam a preferência de movimento reduzido do sistema.

## Como funcionam as simulações

Os valores são ilustrativos. Os cálculos acontecem no navegador, sem consulta a um sistema de disponibilidade, registro de reservas ou processamento de pagamentos.

| Acomodação | Capacidade | Área | Diária |
| --- | ---: | ---: | ---: |
| Quarto Areia | 2 hóspedes | 22 m² | R$ 289 |
| Quarto Horizonte | 2 hóspedes | 30 m² | R$ 379 |
| Suíte Brisa | 4 hóspedes | 42 m² | R$ 489 |

Para aplicar um desconto, escolha **Simular este pacote** na seção **Ofertas**. O site preenche as datas e verifica as condições ao consultar as diárias.

- **Fim de semana a dois** concede 15% de desconto para duas noites, de sexta a domingo, nos quartos Areia e Horizonte.
- **Estadia prolongada** concede 20% de desconto a partir de quatro noites em qualquer categoria.

Para eventos, a estimativa inclui uma diária de sala e coffee break de R$ 48 por participante. A sala custa R$ 950 para até 50 pessoas ou R$ 1.600 para grupos de 51 a 120 pessoas.

## Estrutura e personalização

| Arquivo | O que editar |
| --- | --- |
| [index.html](index.html) | Estrutura da página, conteúdo, cartões dos quartos, ofertas e roteiro local |
| [style.css](style.css) | Paleta em `:root`, tipografia, espaçamentos e layout responsivo |
| [site.js](site.js) | Dados dos quartos em `rooms`, regras de desconto, cálculo de eventos e janelas de consulta |
| [motion.css](motion.css) | Transições, galeria, menu fixo e estilos de movimento reduzido |
| [motion.js](motion.js) | Sequências de animação, efeitos de rolagem, controles da galeria e seleção do período do roteiro |
| [assets/](assets/) | Fotografias ilustrativas, símbolo da marca, fontes e bibliotecas JavaScript |

Ao alterar preços ou capacidades, atualize os cartões em `index.html` e a lista `rooms` em `site.js`. O atributo `data-room` de cada botão corresponde à posição do quarto nessa lista, começando em zero.

## Verificação manual

Comece com a página recém-carregada para testar a consulta sem um pacote selecionado.

| Ação | Resultado esperado |
| --- | --- |
| Consultar uma noite para quatro hóspedes | Apenas a Suíte Brisa aparece, por R$ 489,00 |
| Escolher **Fim de semana a dois** e consultar as datas sugeridas | O total do Quarto Areia é R$ 491,30 |
| Simular um evento para 30 participantes | A estimativa é R$ 2.390,00 |
| Abrir uma foto, usar as setas do teclado e pressionar `Esc` | A foto muda e a galeria ampliada fecha |
| Ativar a preferência de movimento reduzido no sistema | A galeria passa a usar rolagem manual e o conteúdo permanece acessível |

## Recursos visuais

O projeto usa HTML, CSS e JavaScript com GSAP 3.13.0 e ScrollTrigger. A identidade combina verde-petróleo, areia e dourado. Manrope aparece nos títulos e na marca, e Source Sans 3 nos textos e controles. As imagens do hotel foram geradas com IA para ilustrar a marca fictícia.

As licenças das fontes acompanham o projeto em [Manrope](assets/manrope-LICENSE.txt) e [Source Sans 3](assets/source-sans-3-LICENSE.txt).
