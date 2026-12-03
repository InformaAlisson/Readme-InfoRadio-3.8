# InfoRadio 3.8.154: Reforma Tributária na NFCom modelo 62

Este README resume a documentação desta pasta. Ele explica o que muda com a Reforma Tributária, como atualizar o InfoRadio e como configurar a NFCom 62 de acordo com o regime tributário da emissora.

O passo a passo completo, com as telas do sistema, está em [index.html](index.html). Abra o arquivo no navegador.

| Item | Versão |
| --- | --- |
| InfoRadio | 3.8.154 |
| YMNFCOM | 1.3.3.0 |
| Documento fiscal | NFCom modelo 62 |

> **Importante:** o regime tributário, as alíquotas, os CST e a Classificação Tributária são definidos pela **contabilidade da emissora**. Todos os valores deste documento são exemplos de preenchimento.

---

## 1. A reforma em poucas palavras

A Reforma Tributária troca aos poucos os impostos sobre o consumo por um modelo novo. **O processo de emissão da NFCom 62 continua o mesmo.** O que muda são os impostos informados em cada nota e os parâmetros que o InfoRadio usa para preenchê-los.

| Hoje (impostos legados) | Com a reforma | Esfera |
| --- | --- | --- |
| PIS e COFINS | **CBS**: Contribuição sobre Bens e Serviços | Federal |
| ICMS e ISSQN | **IBS**: Imposto sobre Bens e Serviços | Estadual e municipal |
| — | **IS**: Imposto Seletivo (não se aplica a emissoras de radiodifusão) | Federal |

### Calendário da transição

A troca é gradual. Durante a transição, a NFCom traz os impostos legados e os impostos da reforma ao mesmo tempo.

| Período | O que acontece | Na NFCom 62 |
| --- | --- | --- |
| **2026** | Ano de teste: CBS (0,9%) e IBS (0,1%) são informados na nota, sem aumento da carga. PIS, COFINS e ICMS continuam valendo. | Impostos legados e campos da reforma |
| **2027 e 2028** | A CBS passa a ser cobrada e substitui PIS e COFINS, que são zerados. O IBS continua com alíquota de teste. | PIS e COFINS zerados; CBS, IBS e ICMS preenchidos |
| **2029 a 2032** | ICMS e ISSQN diminuem a cada ano e o IBS aumenta na mesma proporção. | ICMS e IBS convivem na nota |
| **A partir de 2033** | ICMS e ISSQN deixam de existir. Ficam apenas CBS, IBS e IS. | Somente os impostos da reforma |

---

## 2. Roteiro de implantação

| # | Etapa | Onde | O que conferir |
| --- | --- | --- | --- |
| 1 | **Atualizar o sistema** (obrigatório) | [Instrução da atualização](paginas/instrucao-da-atualizacao.html) | Versões instaladas e Schemas atualizados |
| 2 | **Definir o regime da empresa** | Parâmetros específicos da NFCom | Regime igual ao informado pela contabilidade |
| 3 | **Ativar a reforma e ajustar a emissão** | Parâmetros específicos da NFCom | Ambiente, série, forma, faturamento e finalidade |
| 4 | **Preencher a tributação do serviço** | Parâmetros dos itens: blocos *Reforma tributária* e *Legada* | CST, Classificação Tributária, alíquotas e CFOP |
| 5 | **Emitir e conferir a NFCom** (recomendado) | Emissão da NFCom no InfoRadio | Nota emitida em Produção com todos os dados corretos |

### 2.1 Atualização do sistema

Detalhes em [paginas/instrucao-da-atualizacao.html](paginas/instrucao-da-atualizacao.html). Siga os passos na ordem.

1. **Backup (obrigatório):** copie o banco de dados do InfoRadio e a pasta YMNFCOM antes de qualquer outro passo.
2. **InfoRadio 3.8.154:** use o instalador do pacote, `InfoRadio 2017 - 3.8.154.exe`.
3. **YMNFCOM 1.3.3.0:** substitua pelo arquivo do pacote, `YMNFCom\YMNFCom.exe`.
4. **Schemas:** atualize todos os arquivos XSD da pasta `Schemas\NFCOM` com os do pacote, `YMNFCom\Schemas\NFCOM`. Sem os Schemas novos, a NFCom com os campos da reforma não passa na validação.
5. **Midas.dll:** copie `YMNFCom\midas.dll` para a raiz da pasta YMNFCOM.

### 2.2 Parâmetros específicos da NFCom

Detalhes e telas em [paginas/configuracao-de-parametros.html](paginas/configuracao-de-parametros.html).

| Parâmetro | Valores aceitos |
| --- | --- |
| Tipo de Ambiente | `1` Produção · `2` Homologação |
| Número de Série | `0` a `99` |
| Forma de Emissão do Documento | `1` Normal |
| Código do Regime Tributário | `1` Simples Nacional · `2` Simples Nacional Excesso de Sublimite · `3` Regime Normal |
| Tipo de Regime IBS/CBS | `0` ou `1`, conforme o regime (veja a seção 3) |
| Tipo de Faturamento | `0` Faturamento Normal |
| Finalidade de Emissão da NFCom | `0` NFCom Normal |
| Reforma Tributária | **Ativa** |

---

## 3. Configuração por regime tributário

A combinação do **Código do Regime Tributário** com o **Tipo de Regime IBS/CBS** define como os impostos aparecem na NFCom.

| Regime | Código do Regime | Tipo IBS/CBS | Como os impostos aparecem na nota | Página |
| --- | :---: | :---: | --- | --- |
| Simples Nacional Puro | 1 | 0 | Impostos legados e da reforma são **apenas demonstrativos**, sem destaque. CBS e IBS são recolhidos dentro do DAS. | [3.2](paginas/simples-nacional-puro.html) |
| Simples Nacional Híbrido | 1 | 1 | Impostos legados são demonstrativos. Os impostos da reforma são **somados ao total do DFe**. A CBS começa a ser tributada em 2027. | [3.3](paginas/simples-nacional-hibrido.html) |
| Simples Nacional Excesso de Sublimite | 2 | 1 | Impostos legados são demonstrativos. Os impostos da reforma são **somados ao total do DFe**. | [3.4](paginas/simples-nacional-excesso-de-sublimite.html) |
| Regime Normal | 3 | 0 | Impostos legados são demonstrativos. Os impostos da reforma são **somados ao total do DFe**. | [3.5](paginas/regime-normal.html) |

> Na tela de parâmetros, o Tipo IBS/CBS `0` aparece com o campo em branco.

### 3.1 Campos da reforma (bloco "Tributação - Reforma tributária")

Há três situações de exemplo para cada regime:

| Campo | Opção 1: Tributado integralmente | Opção 2: Tributado com redução | Opção 3: Isento de tributação |
| --- | --- | --- | --- |
| CST IBS/CBS | `000` | `200` | `410` |
| Classificação Tributária | `000001` | `200039` ou `200040` | `410010` |
| CBS (Federal) | 0,90% | ver abaixo | 0,00% |
| IBS (Estadual) | 0,10% | ver abaixo | 0,00% |
| IBS (Municipal) | 0,00% (ainda sem alíquota definida) | 0,00% | 0,00% |
| IS (Federal) | 0,00% (não se aplica à radiodifusão) | 0,00% | 0,00% |
| CFOP | `5303` dentro do estado · `6303` fora do estado | igual | igual |

**Onde informar as alíquotas:**

- **Simples Nacional Puro:** use os campos **CBS (SN)** e **IBS (SN)**. Deixe CBS (Federal) e IBS (Estadual/Municipal) zerados. No exemplo da Opção 2, a tela usa CBS (SN) 0,40% e IBS (SN) 0,00%.
- **Híbrido, Excesso de Sublimite e Regime Normal:** use os campos **CBS (Federal)**, **IBS (Estadual)** e **IBS (Municipal)**. Na Opção 2, a alíquota cheia continua nesses campos e o percentual de redução vai nos campos **Redução Alíquota**. Ainda não há percentual de redução definido; a tela de exemplo usa 1,00%.

### 3.2 Impostos legados (bloco "Tributação - Legada")

Detalhes em [paginas/impostos-legados.html](paginas/impostos-legados.html).

| Campo | Tributado integralmente | Isento de tributação | Quando sai da nota |
| --- | --- | --- | --- |
| CST ICMS | `00` | `40` ou `41` | — |
| ICMS | 18,00% (exemplo) | 0,00% | Substituído pelo IBS de 2029 a 2032 |
| FCP (Fundo de Combate à Pobreza), interno e externo | 2,00% | 2,00% | — |
| CST PIS / CST COFINS | `01` (até 2026) | `06` ou `07` | — |
| PIS | 0,65% (até 2026) | 0,00% | Substituído pela CBS em 2027 |
| COFINS | 3,00% (até 2026) | 0,00% | Substituído pela CBS em 2027 |
| ISSQN | 0,00% (não se aplica à radiodifusão) | 0,00% | — |

A partir de 2027, PIS e COFINS ficam zerados (CST `06`, como nas telas de exemplo). O ICMS continua destacado até o fim da transição, em 2032, quando a emissora não for isenta.

---

## 4. Pontos de atenção

- **Contabilidade primeiro.** Confirme com a contabilidade da emissora o regime, os CST, a Classificação Tributária e as alíquotas antes de configurar.
- **Schemas e Midas.dll.** Sem eles, a NFCom com os campos da reforma é rejeitada na validação.
- **IBS municipal.** Ainda não há alíquota definida.
- **Redução de CBS e IBS.** Ainda não há percentual de redução definido.
- **IS e ISSQN.** Não se aplicam a emissoras de radiodifusão. Mantenha 0,00%.
- **Conferir a primeira nota.** Depois de configurar, emita uma NFCom em Produção e confira se todos os campos saíram como esperado.

---

## 5. Estrutura desta pasta

```text
index.html                                       Introdução, calendário da transição e mapa da configuração
paginas/
  instrucao-da-atualizacao.html                  1. Atualização do InfoRadio, YMNFCOM, Schemas e Midas.dll
  configuracao-de-parametros.html                2. Parâmetros específicos da NFCom
  impostos-legados.html                          3.1 PIS, COFINS, ICMS, FCP e ISSQN
  simples-nacional-puro.html                     3.2 Simples Nacional Puro
  simples-nacional-hibrido.html                  3.3 Simples Nacional Híbrido
  simples-nacional-excesso-de-sublimite.html     3.4 Simples Nacional Excesso de Sublimite
  regime-normal.html                             3.5 Regime Normal
assets/
  css/, js/                                      Estilo e busca da documentação
  img/                                           Telas de exemplo de cada configuração
```

Para consultar, abra o `index.html` no navegador. A busca da documentação abre com **Ctrl + K**.
