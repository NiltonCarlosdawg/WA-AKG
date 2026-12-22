# Problemas conhecidos — a tratar no futuro

## OOM no dev server durante sync de histórico do WhatsApp

**Registado:** 2026-12-22
**Estado:** por resolver

**Sintoma:** o servidor dev (`npm run dev`, porta 3010) morre com
`FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`
(exit code 134).

**Causa-raiz aparente:** o sync de histórico do WhatsApp (`[Store] History sync`) carrega lotes de
5.000 mensagens (chegou a 55.000 no total, 10 chats) e acumula-as em memória no processo Node
(heap default ~2GB esgotado ao fim de ~50 min de sync).

**Impacto:** em produção o processo cai e o serviço cai com ele — não é só incómodo de dev.

**Correcções possíveis (para avaliar quando se atacar):**
- Stream/processar mensagens por lote em vez de acumular tudo em memória (o mais provável de resolver).
- Aumentar o heap (`NODE_OPTIONS=--max-old-space-size=4096`) — trata o sintoma, não a causa.
- Limitar/paginar o `getMessagingHistory` ao arranque (só sync incremental recente).

**Reproduzir:** arrancar o dev server com a sessão WhatsApp ligada e aguardar o sync inicial
de histórico (ou `pkill -f tsx` e reiniciar para repetir).
