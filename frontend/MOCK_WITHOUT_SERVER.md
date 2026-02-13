# Usando Mock sem Servidor

O projeto já tem um sistema de mock integrado que funciona **sem precisar rodar o mock server**!

## Como Funciona

Quando `VITE_USE_MOCK=true`, o sistema:
1. **Intercepta todas as requisições HTTP** no cliente Axios
2. **Usa o `mockService` diretamente** para retornar dados mockados
3. **Não faz requisições reais** para nenhum servidor

## Configuração

### Para usar mock (sem servidor):

1. **Defina a variável de ambiente:**
   ```bash
   VITE_USE_MOCK=true
   ```

2. **No Vercel:**
   - Vá em Settings → Environment Variables
   - Adicione: `VITE_USE_MOCK` = `true`
   - Não precisa definir `VITE_MOCK_API_URL` (não será usado)

3. **Localmente (.env):**
   ```env
   VITE_USE_MOCK=true
   VITE_API_URL=http://localhost:3000
   ```

### Para usar API real:

```env
VITE_USE_MOCK=false
VITE_API_URL=https://sua-api-real.com
```

## Vantagens

✅ **Não precisa rodar servidor separado**  
✅ **Funciona em produção no Vercel** sem deploy adicional  
✅ **Mais rápido** - sem latência de rede  
✅ **Funciona offline**  
✅ **Fácil de testar** - dados consistentes  

## Como Funciona Internamente

O arquivo `src/api/client.ts` intercepta todas as requisições quando `USE_MOCK=true`:

```typescript
if (USE_MOCK) {
  // Intercepta requisições e usa mockService diretamente
  apiClient.interceptors.request.use(async (config) => {
    const result = await mockService.request(config);
    // Retorna resposta mockada sem fazer requisição HTTP real
  });
}
```

## Dados Mockados

Os dados mockados estão em:
- `src/api/mockData.ts` - Dados estáticos
- `src/api/mockService.ts` - Lógica de roteamento e simulação

## Quando Usar Mock Server?

O mock server (`mock-server/`) só é necessário se você quiser:
- **Editar dados em tempo real** via API REST
- **Persistir dados** entre sessões
- **Compartilhar dados** entre múltiplos clientes

Para apresentações e desenvolvimento, **use o mock integrado** (sem servidor)!

