# Webapp IA Local

Este diretório contém a interface web para o Assistente IA Local.
O aplicativo é uma PWA simples que se conecta a um servidor local de IA via API compatível com OpenAI.

## Estrutura do projeto

- `index.html` — interface principal do chat, estilo e lógica do cliente.
- `manifest.json` — metadados para instalação em dispositivos móveis e navegadores.
- `service-worker.js` — cache básico para funcionamento offline/instalação como PWA.
- `nginx/default.conf` — configuração TLS/HTTPS e proxy para ollama/router.
- `entrypoint.sh` — gera o certificado self-signed e inicia o nginx.

## Funcionalidades

- Chat conversacional com assistente local
- Seleção de modelo e configuração de servidor
- Busca automática de modelos disponíveis no Ollama, baseada no entrypoint do Ollama e no endpoint de tags do Ollama
- Verificação de status do servidor local
- Indicador de digitação e mensagens de erro
- Streaming mais resiliente para respostas longas
- PWA com service worker para cache simples
- HTTPS local com certificado self-signed

## Como usar

1. Abra `index.html` em um navegador moderno ou acesse o webapp via URL:

   - Localmente: `https://localhost` (aceite o aviso de certificado self-signed)
   - Em outro dispositivo da mesma rede: `https://<IP_DO_SERVIDOR>`

2. No campo `Servidor`, insira a URL do seu backend local, por exemplo:

   `https://localhost`

   ou, se estiver em outro dispositivo na rede:

   `https://192.168.1.100`

3. Selecione o modelo desejado ou mantenha em `Auto (recomendado)`.
4. Clique em `Verificar` para testar o status do servidor.
5. Digite uma mensagem e envie usando o botão de envio ou `Enter`.

## API esperada pelo servidor

O webapp faz requisições para as seguintes rotas do servidor configurado:

- `GET /health` — verifica se o servidor está online
- `POST /v1/chat/completions` — envia mensagens para gerar respostas em streaming

O corpo enviado para `/v1/chat/completions` é compatível com a API de Chat Completions:

```json
{
  "model": "auto",
  "messages": [
    { "role": "system", "content": "Você é um assistente útil." },
    { "role": "user", "content": "..." }
  ],
  "stream": true,
  "max_tokens": 1024,
  "temperature": 0.7
}
```

## PWA

O webapp suporta registro de `serviceWorker` em navegadores que aceitam PWA.
Isso permite cachear os arquivos:

- `/`
- `/index.html`
- `/manifest.json`
- `/service-worker.js`

### Instalação do webapp

#### Android

1. Abra o webapp no Chrome ou outro navegador compatível.
2. Toque no menu do navegador (três pontos).
3. Selecione "Instalar aplicativo" ou "Adicionar à tela inicial".
4. O webapp será instalado e pode ser aberto diretamente como um app.

#### iOS

1. Abra o webapp no Safari.
2. Toque no botão Compartilhar.
3. Selecione "Adicionar à Tela de Início".
4. Confirme o nome e toque em "Adicionar".

#### Windows

1. Abra o webapp no Edge ou Chrome.
2. Clique no ícone de instalação na barra de endereços (ou no menu do navegador).
3. Escolha "Instalar" ou "Instalar aplicativo".
4. O webapp será instalado como um aplicativo de desktop.

### Observação sobre ícones

O projeto atualmente não inclui arquivos de ícone (`icon-192.png`, `icon-512.png`).
Se você quiser adicionar suporte completo de PWA com ícones, crie esses arquivos na pasta `webapp`
e atualize `manifest.json` com os caminhos corretos.

## Ajustes possíveis

- Alterar o URL padrão do servidor em `index.html`.
- Ajustar os timeouts de geração e proxy no compose/nginx, caso seja necessário para respostas mais longas.
- Melhorar o cache do service worker para incluir outros recursos estáticos.
- Adicionar validação visual para o campo de servidor.

## Execução local

Para testar localmente, basta abrir `index.html` em qualquer navegador moderno.
Para um comportamento PWA completo, sirva o diretório via HTTP (por exemplo, com `http-server`, `python -m http.server`, ou outro servidor estático).

Exemplo usando Python:

```bash
cd webapp
python -m http.server 8000
```

Depois acesse:

```text
http://localhost:8000
```

## Execução via Docker

O `webapp` também pode ser executado como container Docker usando o `Dockerfile` existente.
No diretório raiz do projeto, inicie o Compose normalmente:

```bash
docker-compose up -d
```

Em seguida, abra o webapp no navegador:

```text
https://localhost
```

O serviço webapp serve os arquivos estáticos e faz proxy para o SmarterRouter e o Ollama. O backend de IA local continua acessível em `http://localhost:8080` para integrações diretas.

Se você quiser testar apenas o webapp sozinho, use:

```bash
docker build -t ai-local-webapp ./webapp
docker run -d -p 80:80 -p 443:443 ai-local-webapp
```
---

`webapp` é a interface frontend leve do projeto e requer um backend de IA local para funcionar corretamente.
