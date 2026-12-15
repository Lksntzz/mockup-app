# Teste manual no Windows (passo a passo)

Objetivo: confirmar, num Windows "limpo" (sem Node, sem Photoshop obrigatório, sem nada de programação instalado), que o app instala, abre o PDF, troca as cores e exporta os PNGs corretos.

> **Importante:** o instalador `.exe` é gerado pelo GitHub (servidor Windows), mas **ainda não foi aberto num Windows de verdade**. No ambiente de desenvolvimento (Linux) foi verificado: o app empacotado abre, acha o pacote do mockup, lê o PDF, troca cores e exporta 5 PNGs 1200×1200. O que **só você consegue verificar** é a instalação no Windows em si. Por isso este teste existe.

---

## Parte A — Baixar o instalador (não precisa instalar Node nem digitar comandos)

O GitHub gera o instalador sozinho num servidor Windows a cada envio de código.

1. Abra https://github.com/Lksntzz/mockup-app/actions (entre com sua conta do GitHub se pedir).
2. Clique na execução **mais recente com ✅ verde**.
   - **Se estiver com ❌ vermelho:** me mande um print.
3. Role até **Artifacts** e clique em **Mockup-da-Agenda-Setup**.
   - **Resultado esperado:** baixa um `.zip` de uns 120 MB. Extraia (botão direito → Extrair tudo) e dentro está **`Mockup-da-Agenda-Setup-0.1.0.exe`**.
   - Os arquivos ficam disponíveis por alguns dias; se sumirem, me peça para gerar de novo.

---

## Parte B — Teste no Windows limpo

Use, se possível, um computador (ou usuário) que **nunca teve** o app, o Node nem as pastas do projeto. Tenha à mão o `CAPAS.pdf` e uma pasta vazia chamada `Teste` na Área de Trabalho.

### 1. Instalar
1. Dê dois cliques em `Mockup-da-Agenda-Setup-0.1.0.exe`.
2. **Provável aviso azul "O Windows protegeu o computador" (SmartScreen).** Isso acontece porque o instalador não tem assinatura digital paga (é normal para um app interno). Clique em **"Mais informações"** → **"Executar assim mesmo"**.
3. Siga o instalador (Avançar → Instalar → Concluir).
   - **Resultado esperado:** um atalho **"Mockup da Agenda"** aparece na Área de Trabalho e no menu Iniciar.

### 2. Abrir o app
1. Dê dois cliques no atalho.
   - **Resultado esperado:** abre uma janela com título "Mockup da Agenda" e uma área vazia pedindo para abrir um PDF. Nenhuma tela de erro.

### 3. Abrir o `CAPAS.pdf`
1. Na abertura, confira o mockup de exemplo no centro. Sem abrir nenhum arquivo, abra uma paleta em **Acabamento** e confira que só uma fica aberta. Mova a arte arrastando, use **−/+** ou a roda para ajustar o zoom e use **Centralizar** para alinhar sem mudar o zoom. Clique em **Salvar ajustes como padrão** se quiser usar esses ajustes nas novas artes. **Salvar** e **Finalizar** ficam desativados até carregar uma arte. Clique em **Carregar arte** no topo (ou arraste o `CAPAS.pdf` para a janela). Depois da importação, o botão vira **Trocar arte**. Cancele a escolha e confirme que a arte aberta não se alterou; escolha outro arquivo e confirme que pode voltar ao rascunho anterior pela lista **Em andamento** ou escolhendo-o novamente.
   - **Resultado esperado:** uma barra de progresso rápida e a mensagem **"5 capas carregadas."** A lista à esquerda mostra **5 capas** (as páginas 1, 3, 5, 7 e 9 do PDF — as páginas pares, que são o verso, não aparecem) e a prévia grande mostra a agenda com a arte da capa 1.

### 4. Cores diferentes em 2 capas
1. Com a **capa 1** selecionada, escolha: Wire-o **Rose-gold**, Elástico **Rosa**, Tassel **Rosa**.
   - **Resultado esperado:** a prévia muda na hora (em menos de 1 segundo); com rose-gold, os anéis ficam cor de cobre.
2. Clique na **capa 2** na lista.
   - **Resultado esperado:** ela está com as cores iniciais (Wire-o Preto, Elástico Preto, Tassel Branco), **não** as da capa 1.
3. Na capa 2 escolha: Wire-o **Branco**, Elástico **Azul**, Tassel **Verde**.
   - **Resultado esperado:** só a capa 2 muda; ao voltar na capa 1 ela continua rosa.
4. Se alguma combinação não existir no mockup, o app deve avisar com uma mensagem clara e **não** quebrar.

### 5. "Copiar estas cores para todas as capas"
1. Selecione a capa 1 e clique em **Copiar estas cores para todas as capas**.
   - **Resultado esperado:** mensagem "Cores copiadas para todas as capas." Ao clicar nas capas 2, 3, 4 e 5, todas estão com Rose-gold / Rosa / Rosa.

### 6. Exportar
1. Deixe a capa 1 em Rose-gold/Rosa/Rosa e a capa 2 em Branco/Azul/Verde (refaça o passo 4.3 se precisar).
2. Clique em **Exportar** e escolha a pasta `Teste` da Área de Trabalho.
   - **Resultado esperado:** barra de progresso "Exportando 1 de 5… 5 de 5" e depois "5 mockups exportados em …".
3. Abra a pasta `Teste`.
   - **Resultado esperado:** 5 arquivos: `CAPAS_capa-01.png` até `CAPAS_capa-05.png`, nenhum arquivo terminando em `.parcial.png`.
4. Clique com o botão direito em um PNG → **Propriedades → Detalhes**.
   - **Resultado esperado:** dimensões **1200 x 1200**.
5. Clique em **Exportar** de novo e escolha a mesma pasta.
   - **Resultado esperado:** o Windows/app pergunta **"5 arquivos já existem nessa pasta. Substituir?"**. Clique em **Cancelar** → nada muda ("Exportação cancelada. Nada foi gravado.").

### 7. Comparar com o Photoshop (o teste mais importante)
1. Abra o `MKP_2025.psd` no Photoshop, coloque a arte da capa 1 no objeto inteligente e deixe as **mesmas cores** da capa 1 exportada (veja `docs/gabaritos.md` para o passo a passo e os nomes).
2. Exporte do Photoshop em 1200×1200 e coloque lado a lado com `CAPAS_capa-01.png`.
   - **Resultado esperado:** visualmente iguais. Diferenças aceitáveis: arestas ligeiramente mais suaves ou brilho levemente diferente no relevo da capa.
   - **Anote** qualquer diferença que você notar (sombra mais fraca, cor do elástico, anel de cobre, borda da arte). Me mande print dos dois lado a lado.

### 8. Arquivo que não é PDF
1. Clique em **Abrir PDF** e escolha um arquivo `.txt` ou uma imagem (ou arraste um para a janela).
   - **Resultado esperado:** mensagem em vermelho **"Esse arquivo não é um PDF."**. As 5 capas continuam na tela; o app não fecha.

### Atualizar a arte sem refazer a edição
1. Com uma arte carregada e já ajustada, clique em **Atualizar arte**. Escolha **Recarregar o mesmo arquivo** depois de salvar uma alteração na arte original. Confira a nova imagem com as cores, o zoom e a posição anteriores.
2. Use **Escolher outro arquivo**. Confira o arquivo novo com os mesmos ajustes e valide que o original segue em **Em andamento**. Se a nova arte tiver uma capa só, ela recebe os ajustes da capa selecionada. Cancelar, escolher arquivo inválido ou selecionar outro rascunho existente não altera a edição aberta.

### 9. Fechar e reabrir
1. Feche o app e abra de novo pelo atalho.
   - **Resultado esperado:** abre vazio normalmente, sem erro.

---

## O que me enviar

- ✅ / ❌ para cada passo de 1 a 9.
- Prints de qualquer mensagem de erro (da janela do app ou do instalador).
- Para o passo 7: os dois PNGs (do app e do Photoshop).

### Painel compacto dos clientes
1. Na aba **Cliente**, expanda um trabalho que precisa de MKP. A escolha da arte e **Fazer MKP** ficam em primeiro lugar; com várias artes, é preciso selecionar a certa.
2. Abra **Preparar arte no Corel** para ver Frente, Verso e os botões do Corel. Abra **Arquivos e prévias** para ver os mockups e abrir PDF/CDR. Os arquivos de backup ficam identificados.
3. Atualize a lista e confira que a seleção da arte e os blocos abertos continuam. Confira também **Enviar para Aprovar**, **Enviar para Impressão** e **Marcar como finalizado**, sem perder as confirmações.

### PDF no painel dos clientes e escolha de capa e contra capa
1. Expanda um cliente com arte e abra **Preparar arte no Corel**. Abaixo de Frente e Verso aparece uma frase: **verde-acinzentada** quando o app reconheceu pelo nome ("capa", "frente", "contra capa", "verso", "back"…) e **âmbar com "Confira"** quando não achou pista e escolheu pela ordem alfabética. Teste com arquivos chamados `Frente.png` e `Contra capa.png`: a contra capa deve cair em Verso. Mude um seletor: a frase some.
2. Clique em **Gerar PDF (Corel)**. No cabeçalho do cliente (mesmo recolhido) aparece **Gerando PDF 0:05**, e dentro do cartão a frase "Gerando PDF no Corel… 0:05" com o cronômetro andando. O botão fica desativado.
3. Quando o PDF aparecer na pasta (checagem a cada 3 s), a frase muda para "PDF … apareceu na pasta. Finalizando…". Ao terminar, vira **PDF pronto** (verde) e some sozinha em 90 s, ou ao clicar em **Fechar**.
4. Role a lista ou use **Atualizar lista** durante a geração: o cronômetro e o botão desativado continuam. Feche o Corel antes de gerar: deve aparecer o erro em vermelho no cartão, com **Fechar**.
5. Se passar de 2 minutos, o cartão avisa "Está demorando… O Corel pode ter travado".

### Linha do cliente (fechada) mais limpa
1. Na aba Cliente, cada linha mostra o **nome** em cima e, embaixo, uma linha pequena: ponto colorido com a situação (âmbar arte para fazer, azul em andamento, verde pronta, cinza nas outras etapas), a quantidade de artes e o grupo (ex.: SHOPEE).
2. Sem barra colorida na lateral e sem efeito de subir ao passar o mouse. Linha com alteração depois do envio ou que voltou de etapa tem a borda vermelha.
3. Só os botões da etapa 1 (**Fazer MKP**, **Continuar**, **Enviar para Aprovar**) são azuis. Nas outras etapas (ex.: **Enviar para Impressão**) o botão é branco com borda.

### Cartão do cliente em três etapas
1. Expanda um cliente que ainda não está "Pronta para aprovar". Embaixo do cabeçalho aparece uma faixa com **1 Arte e molde**, **2 MKP** e **3 Arquivos**. Só o conteúdo da etapa marcada aparece.
2. Sem arquivo `.cdr` na pasta, abre na etapa 1. Com `.cdr` (menos a cópia de segurança), a etapa 1 ganha **✓** verde e o cartão abre na 2.
3. Clique nas etapas: a escolhida fica sublinhada e lembrada ao atualizar a lista. A etapa 3 só carrega as prévias quando você clica nela.
4. O botão **Enviar para Aprovar** continua no cabeçalho do cartão. Cliente "Pronta para aprovar" mostra só os arquivos, sem a faixa.

### Miniaturas de frente e verso
1. Em **Preparar arte no Corel**, cada seletor (Frente do molde, Verso do molde) mostra uma **miniatura** da arte escolhida ao lado. Com PDF, a miniatura é da página selecionada.
2. Mude um seletor: a miniatura muda junto. Escolha "(sem arte)": a miniatura some.
3. Clique em **⇄ Trocar frente e verso**: as duas artes e as duas miniaturas se invertem, e a frase de reconhecimento some.
4. Se um arquivo não puder ser lido, só a miniatura fica de fora; o seletor continua funcionando.

### Contagem do "Recebendo arquivos"
1. Gere um PDF (ou copie um arquivo) na pasta de um cliente. No cartão, o aviso passa a mostrar **Recebendo arquivos… libera em 0:29**, descendo de 1 em 1 segundo, e o cabeçalho mostra **Recebendo 0:29**.
2. Ao chegar em zero a lista se atualiza sozinha: o aviso some e os botões (**Enviar para Aprovar**, **Fazer MKP**) voltam. Se mexerem na pasta de novo, a contagem recomeça.
3. Ao terminar o PDF, a mensagem verde diz quanto o Corel levou ("levou 0:27").

### Atualização do app: baixa sozinha, instala só no clique
1. Com uma versão nova publicada, abra o app. Ele verifica e baixa sozinho, em segundo plano.
2. Quando terminar, aparece a faixa **"A versão X está pronta."** com o botão **Reiniciar e atualizar**. O app **não** reinicia sozinho, nem com a janela escondida ou você parado, e **não** instala ao fechar.
3. Clique em **Reiniciar e atualizar**: o app mostra "Atualizando…", fecha e reabre já na versão nova. Se fechar o app sem clicar, a versão antiga continua a mesma na próxima abertura.
