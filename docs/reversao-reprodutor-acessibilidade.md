# Reversão dos ajustes de acessibilidade do reprodutor

Versão anterior preservada: `786967b4b01d9113077a02b21fece59473e26a49`.
Branch de segurança: `backup/reprodutor-antes-acessibilidade-20261204`.

Os ajustes afetam o botão do reprodutor público em `roteiro.html` e a apresentação do tempo em `data/audire-audio-tempo.js`. O texto compacto fica oculto apenas para a tecnologia assistiva, que recebe minutos, segundos e, quando necessárias, horas por extenso. O temporizador mantém `aria-live="off"`, sem foco automático ou anúncios periódicos programados.

Para reverter, preferir `git revert <commit-do-ajuste>` na branch atual, revisar os arquivos e executar `npm test` antes de publicar. Isso preserva alterações posteriores e registra a reversão no histórico. Não redefinir a branch main para a branch de segurança.

Como alternativa, comparar e restaurar somente os trechos deste ajuste a partir da versão anterior, incluindo os testes correspondentes. Se não houver mudanças posteriores nesses arquivos, usar:

```sh
git restore --source=786967b4b01d9113077a02b21fece59473e26a49 -- roteiro.html data/audire-audio-tempo.js test-audire-audio-tempo.cjs
git rm test-audire-reprodutor-ui.cjs
npm test
```

Após conferir a alteração, criar um commit e publicar normalmente no GitHub Pages.

## Verificação manual com leitores de tela

1. Abrir um roteiro com áudio no NVDA com Firefox/Chrome e no VoiceOver com Safari.
2. Confirmar “Reproduzir” antes do início efetivo do áudio, “Pausar” durante a reprodução e “Reproduzir” após pausa ou término.
3. Consultar o temporizador pela navegação de leitura. Exemplo: “Tempo decorrido: 4 minutos e 15 segundos. Duração total: 5 minutos.”
4. Retirar o cursor do temporizador e confirmar que a atualização do tempo não interrompe a leitura ou a reprodução.
5. Confirmar que os áudios com menos de uma hora continuam mostrando minutos:segundos, sem `00` de horas.

Os testes automatizados cobrem estados e conteúdo do DOM. A pronúncia e o comportamento real do cursor virtual precisam de confirmação nos leitores de tela; não são certificados pelos testes automatizados.
