# Mina Rubra — abertura e auditoria móvel

Base auditada `70e141082352c302b4950eabc463918e2636d74f`. Linhas de index.html referentes ao PR, salvo indicação de base. Perfis de teste descartáveis. Sem publicação, mudança de balanceamento ou migração de personagens.

## Abertura medida

|Visita até o título desenhado|Tempo|Respostas do servidor|Corpos transferidos em bytes|Bytes antes de gzip|
|---|---:|---:|---:|---:|
|Base, primeira|61,27 s|93|10.930.268|11.494.903|
|PR, primeira|3,06 s|7|514.514|1.076.750|
|Base, segunda|11,49 s|0|0|0|
|PR, segunda|2,19 s|0|0|0|

Uma amostra por condição. Chromium 156.0.8078.79 via Chrome DevTools Protocol, 393 × 852, DPR 2, toque, CPU 4× mais lenta, 4G lenta de 1,6 Mbit/s de descida, 750 kbit/s de subida e latência configurada de 150 ms. Servidor local na rota /mina-rubra/, gzip em HTML/JS/JSON, max-age de 600 s. Medição desde a navegação até cena title com imagem decodificada mais duas chamadas de requestAnimationFrame. Segunda página no mesmo contexto após 1,5 s. Contagem no servidor até a amostra, incluindo PWA, excluindo cabeçalhos e acertos em cache. Zero bytes ainda exige processamento local. A simulação atingiu a meta de 10 s. Não reproduzi dez minutos, nem medi o GitHub Pages, um Android físico ou o tempo até toda região estar desenhada.

- A base já usava 87 folhas e a capa com índice embutido em ASSETS. Maiores arquivos em bytes sem gzip em ordem decrescente — folhas/titulo.png 1.358.557, index.html 823.047, folhas/sk.webp 467.224, fm.png 334.262, mc.png 312.843, mt.png 281.698 e v.png 231.818.
- Agora o caminho crítico soma 481.013 bytes transferidos — index.html 819.380 (258.425 gzip), título 145.808 e criação 76.780. Os demais são icon-512.png 17.341, icon-192.png 14.730, sw.js 1.104 gzip e manifest.webmanifest 326. Maiores atlas adiados por prefixo — regioes 1.004.652, historia 724.602, feiticos 694.452 e eventos 668.948.
- Abertura fria 95,3% menor. **Pacote jogável completo** em disco com PWA, sem ferramentas ou documentação, de 11.494.903 para 10.938.186 bytes (93 para 30 arquivos). Arte de 10.638.547 para 10.084.024 bytes. O ganho principal veio de adiar trabalho.

## Diagnóstico por gravidade

### Crítica — risco de perda de progresso · corrigido

Na base, index.html:2841 apagava dados na mudança de versão. Removida a limpeza automática. Mantidos formato e rotinas de leitura e gravação (1282–1286, 2943–2961). sw.js:1–53 restringe a expiração aos caches de arquivos da Mina Rubra. Nenhuma limpeza de armazenamento do jogador é necessária. Em reload comparei byte a byte mr_chars, mr_cur, mr_mundos, mr_best e mr_mundo. Não há como restaurar dados já excluídos por versões anteriores sem backup.

### Alta — abertura bloqueada por toda a arte · corrigido

Na base, index.html:2844–2850 esperava todas as folhas e recortava 2.846 canvases, mesmo no retorno. A porcentagem por contagem ignorava o peso das folhas. Agora index.html:2866–2931 e 3060 pedem capa e criação em paralelo, antecipam mundo nas escolhas e carregam outros grupos conforme a cena e os sprites pedidos. Há grupos compartilhados entre regiões, classes e sexos. O primeiro acesso em rede ruim pode mostrar fundos simples ou sprites ausentes temporariamente. Recomendo medir essa transição no aparelho antes de subdividir mais.

- 24 folhas WebP e capa na resolução de desenho 432 × 243. Recorte direto no Canvas 2D sem suavização. Conversão sem perdas dos sprites PNG, preservando a folha WebP existente. tools/atlas.cjs conferiu pixels visíveis, alfa, dimensões e origem dos 2.830 IDs mantidos. São 2.812 recortes únicos e 18 aliases. Saíram 16 entradas sem uso dos grupos mini_, sala_ e frame_. Revalidar se surgirem chaves dinâmicas novas.
- Indicador estimado por tempo e etapas após o HTML. Duas tentativas com intervalo de 180 ms, limite de 3,2 s por tentativa inicial e 18 s nas demais. Falha libera o menu, sem loop de pedidos por quadro. Reconexão permite nova tentativa. Teste com HTTP 503 persistente na capa e conteúdo inválido seguido de sucesso na criação, duas tentativas por arquivo.
- sw.js guarda HTML com atualização em segundo plano e atlas por hash sob demanda. Título offline confirmado após aquecimento. Regiões ainda não visitadas dependem de conexão. Incrementar VERSION em nova publicação do shell. Testar também a passagem da PWA instalada para a versão nova em aparelho real.

### Alta — ações do convidado e autoridade do host · parcial

index.html:1560–1578, 1677–1685, 1728–1749, 3116 e 648. A torre era construída, mas o convidado continuava no painel após a resposta e a atualização da vila aguardava play. O PR fecha apenas o painel da torre confirmada e evita reposicionar o host na construção remota. Em tools/sala.cjs, dois contextos com mensagens encaminhadas em memória executaram a lógica real de recepção. Torre de flecha no primeiro slot, nível 1, madeira 80 → 68, ouro do convidado 800 → 720 e host em 800. Confirmados retorno ao jogo, sprite e coleta de fruta (+2). O teste chama interações diretamente, sem validar caminhada, toque completo ou transporte.

Paridade total pendente. GRELAY limita comandos, HISTK não transmite todos os campos como dep e frutas, e gAct aceita recursos informados pelo convidado e pode ocultar exceções. Há risco de estado desatualizado e ação duplicada. Sincronizar mudanças por objeto, validar custo e proximidade no host, identificar cada pedido e confirmar ou recusar uma única vez. Testar toque duplo, dois jogadores no mesmo objeto, reconexão e permissões de história antes de ampliar comandos.

### Alta — queda perto de 30 s · causa aberta

index.html:3059, 3078, 3096, 3122, 3139–3140 e 3165–3175. Corrigida a expulsão prematura de pares com só 2 s de silêncio na admissão de outra conexão, usando NET_DROP de 12 s. Há keepalive de 1 s, NET_LOST de 14 s e espera de até 28 s antes de welcome, com tempo de simulação limitado por quadro. Essa proximidade não prova uma queda periódica após entrar. A sala simulada manteve presença por mais de 36 s. A tentativa RTC local não obteve par ICE. Não houve teste de operadora, PeerJS público ou TURN. Antes de alterar prazos, registrar tempo monotônico desde o último pacote, visibilitychange, estados ICE e conexão, par direto ou relay, RTT e bytes nos dois aparelhos. Comparar Wi-Fi, 4G e retorno do segundo plano.

### Alta — instabilidade de quadros na história · medida, causa a isolar

tools/quadros.cjs, 852 × 393, DPR 2, CPU 4×, 180 intervalos de animação por modo na vila, cavaleira parada, ataques básicos a cada 30 quadros, após estabilização da carga.

|Modo|Mediana|p95|Acima de 50 ms|Folhas solicitadas|
|---|---:|---:|---:|---:|
|Normal|33,4 ms|50,1 ms|11|8|
|História|50,0 ms|133,4 ms|71|11|

Sem erros de desenho registrados nos dois trechos ou exceções não tratadas no fluxo principal testado. A amostra não separa CPU, GPU e contenção da máquina. index.html:1967–1989, 2058–2084 e 2650 processam efeitos, camadas de mapa, ordenação, filtros e luzes. Capturar trace no celular e comparar camadas individualmente. Priorizar descarte fora da câmera e cache estático mantendo colisões intactas. Sem vazamento progressivo comprovado. TC (1899–1902) e folhas (2868–2917) retêm imagens e tinturas. Medir memória após ciclos repetidos de troca de regiões e equipamentos antes de instituir descarte.

### Média — aparência muda no mapa · corrigido o caso da casa

index.html:1578, 2001–2007, 2642–2646, 2708–2716 e 3162. roupaCasa usava um limite horizontal insuficiente e podia trocar a roupa fora da base. Ficou restrita aos limites da base, com variante do sexo escolhido durante a carga. A troca voluntária de roupa é distinta do campo sexo. Testada cavaleira salva e reaberta na história, inclusive fora da base e após rotação. A arte de classe normal pode ser compartilhada. Não houve prova de mudança espontânea no save nem cobertura de todas as classes e pares remotos.

### Média — sólidos sem indicação visual · parcial

index.html:594–609, 659–662, 1582 e 2058–2064. Na vila só parte das células sólidas recebia árvores. Agora as bordas sólidas junto a chão transitável também têm sinalização, sem mudar a geometria. Blocos sem sprite individual podem pertencer a objetos maiores. Validar em sobreposição de diagnóstico os pés, a área 4 × 3, canteiros e passagens estreitas em cada mapa, inclusive com atlas pendente. Em 2759 e arredores, reforçar as cores de interação com contorno hostil, símbolo de ação e sombra de contato para sólidos.

### Média — passos e efeitos · pendente

- index.html:1315–1320, 2644, 2668 e 2708–2718. A direção visual usa o eixo dominante e quatro vistas mesmo no deslocamento diagonal. A fase de seis quadros avança por tempo antes de resolver colisões. Há quadros de costas repetidos em rc_elf_f_u e rc_elf_m_u. Isso favorece deslizamento. Vincular apenas a fase visual à distância real após colisão, parar contra paredes e prever pernas diagonais distintas sem alterar a direção de ataque.
- index.html:683, 836–837, 1967, 2085–2111 e 2708–2718. Golpe deslocado 30 px por 0,15 s e projétil com avanço de 16 px e ajuste vertical de −6 px usam referências fixas. A pose nem sempre varia junto com o efeito. Risco maior com quadros longos. Não foi medido desalinhamento universal. Marcar origem na mão por direção e instante de impacto na animação. Gravar quadro a quadro e medir partículas antes de reduzir efeitos.

### Média — HUD na horizontal · parcial

index.html:2137, 2152, 2166 e 2739. A 852 × 393 os cartões à esquerda não cobriram diretamente o objetivo à direita. O conflito observado foi com o aviso na mesma altura. Separados objetivo e aviso na história deitada (y 142 e 183), com fundo contrastante e espaço para o grupo em retrato. Conferir quatro jogadores, textos longos, recortes de tela e diferentes proporções.

### Baixa — ataque básico discreto e timbres repetitivos · parcial

index.html:126, 683, 718, 836, 1868, 1952 e 2575–2589. Corrigido o encaminhamento do evento de magia da história ao som existente. Mantido o áudio do Normal. tools/sons.cjs renderizou uma amostra por som com Web Audio offline mono a 48 kHz, janela de 0,5 s e volume 0,8. Pico e RMS em dBFS, sujeitos à variação do ruído e à duração do som.

|Som|Pico|RMS|Sugestão de síntese|
|---|---:|---:|---|
|Espada|−24,4|−45,5|Ruído filtrado e parcial metálica curta|
|Arco|−24,7|−43,0|Estalo de corda e sopro descendente|
|Cajado|−24,4|−40,4|Parciais harmônicas com decaimento|
|Adaga|−23,7|−46,2|Transiente seco com pequena variação de altura|
|Machado|−25,0|−44,0|Corpo de madeira e corte grave|
|Martelo|−24,9|−44,1|Seno descendente e impacto médio|
|Lança|−25,6|−44,4|Assobio estreito e toque de metal|
|Raio|−14,7|−30,8|Estalo e harmônicos audíveis em alto-falantes pequenos|
|Impacto|−21,0|−38,7|Envelope conforme material atingido|
|Magia|−23,9|−40,5|Modulação leve por escola|

O raio tem pico cerca de 10 dB acima dos ataques. A proximidade entre ataques sugere pouca diferenciação de intensidade. Fraqueza e repetição percebidas exigem escuta no aparelho. Testar variação limitada, controle de vozes simultâneas e compressão suave antes de aumentar ganho geral.

## Reprodução local

Usados Node 24, sharp 0.35.5, Playwright 1.62.1 e /usr/bin/chromium. Ferramentas externas ao jogo, sem dependências novas na página. Rodar na raiz com a base disponível no Git. O verificador de atlas usa os originais da base.

```sh
tmp=$(mktemp -d)
git archive 70e1410 | tar -x -C "$tmp"
node tools/atlas.cjs "$tmp" --check
node tools/tempo.cjs "$tmp" "$tmp/antes"
node tools/tempo.cjs . "$tmp/depois"
node tools/regressao.cjs
node tools/sala.cjs
node tools/quadros.cjs
node tools/sons.cjs
```

Para aprovação final, repetir em Android com perfil de teste já salvo, atualização da PWA, entrada rápida no mundo com sinal fraco e dois aparelhos reais. Não apagar dados de jogadores.
