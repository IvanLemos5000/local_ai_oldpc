# 🧠 Servidor Local de IA com Roteamento Inteligente

![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)
![Python](https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)

---

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [Arquitetura do Projeto](#arquitetura-do-projeto)
- [Requisitos Mínimos de Hardware](#requisitos-mínimos-de-hardware)
- [Pré‑requisitos de Software](#pré‑requisitos-de-software)
- [Instalação e Execução](#instalação-e-execução)
- [Open Notebook e Ollama](#open-notebook-e-ollama)
- [Como Usar o Servidor](#como-usar-o-servidor)
- [Webapp e HTTPS](#webapp-e-https)
- [Modelos Incluídos e Justificativa](#modelos-incluídos-e-justificativa)
- [Roteamento Inteligente (SmarterRouter)](#roteamento-inteligente-smarterrouter)
- [Atualização Automática dos Modelos](#atualização-automática-dos-modelos)
- [Personalização e Ajustes](#personalização-e-ajustes)
- [Limitações e Considerações](#limitações-e-considerações)
- [Contribuição e Licenciamento](#contribuição-e-licenciamento)
- [Referências](#referências)

---

## Visão Geral

Este projeto transforma um computador doméstico (ou servidor de baixo custo) em um assistente de IA local capaz de responder perguntas, revisar código e resolver problemas de lógica, utilizando modelos de linguagem de última geração em tamanhos reduzidos.

A solução emprega:

- Ollama – servidor local para execução de LLMs.
- SmarterRouter – roteador inteligente que analisa a pergunta e escolhe o modelo mais adequado (economizando recursos e melhorando a qualidade da resposta).
- Open Notebook – interface para notebooks, busca e análise local com integração ao Ollama.
- Prometheus, Node Exporter e cAdvisor – monitoramento de containers e métricas do sistema.
- Docker Compose – orquestração simples e reproduzível.
- Cron – atualização mensal automática dos modelos.

Tudo configurado para rodar em segundo plano, consumindo poucos recursos e permitindo acesso pela rede local.

### Funcionalidades recentes

- Interface web com página de configurações acessível diretamente em `/settings.html`.
- Fluxo de salvar e cancelar na tela de configurações, com mensagem de confirmação e retorno à página inicial.
- Botão "Open Notebook" na tela inicial para abrir a interface do notebook em uma nova aba.
- Webapp servido via nginx/HTTPS com roteamento correto também fora do localhost.

---

## Arquitetura do Projeto

```
┌─────────────────────────────────────────────────────┐
│                     Cliente                         │
│  (Navegador / cURL / App)                          │
└────────────────────┬────────────────────────────────┘
│ HTTP (porta 8080)
▼
┌─────────────────────────────────────────────────────┐
│              SmarterRouter (Container)              │
│  - Roteia requisições para o modelo ideal          │
│  - Perfilamento automático dos modelos             │
│  - Porta: 8080 (mapeada para 11436 interna)        │
└────────────────────┬────────────────────────────────┘
│ ROUTER_OLLAMA_URL=http://ollama:11434
▼
┌─────────────────────────────────────────────────────┐
│                  Ollama (Container)                 │
│  - Servidor de modelos                             │
│  - Modelos pré‑carregados no entrypoint            │
│  - Porta: 11434 (interna)                          │
└────────────────────┬────────────────────────────────┘
│ OLLAMA_API_BASE=http://ollama:11434
▼
┌─────────────────────────────────────────────────────┐
│             Open Notebook (Container)               │
│  - UI e API para notebooks e pesquisa local        │
│  - Porta: 8502 (web) / 5055 (api)                  │
└────────────────────┬────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────┐
│              Monitoramento e Métricas               │
│  - Prometheus: coleta e alerta de métricas         │
│  - Node Exporter: métricas do host                  │
│  - cAdvisor: métricas de containers Docker          │
└────────────────────┬────────────────────────────────┘
│
▼
┌─────────────────────────────────────────────────────┐
│                    Volumes Docker                   │
│  - ollama_data: modelos baixados                   │
│  - smarter_data: perfil de roteamento              │
│  - surreal_data: dados do banco Open Notebook     │
│  - open_notebook_data: arquivos do notebook        │
└─────────────────────────────────────────────────────┘
```
---

## Monitoramento

A stack também inclui serviços de monitoramento para inspecionar o desempenho do host e dos containers:

- Prometheus: disponível em http://localhost:9090
- Node Exporter: disponível em http://localhost:9100
- cAdvisor: disponível na porta configurada no docker-compose (ver `cadvisor` no arquivo `docker-compose.yml`)

Esses componentes coletam métricas de uso de CPU, memória, rede, disco e containers para ajudar na observação do ambiente Docker.

---

## Requisitos Mínimos de Hardware

Este projeto foi testado e validado em um notebook com:

| Componente | Especificação |
|------------|---------------|
| CPU    | Intel i5‑4200U (2 núcleos, 4 threads) |
| RAM    | 10 GB (sistema + containers) |
| GPU    | NVIDIA GeForce GT 720M (2 GB) – não utilizada (incompatível) |
| SSD    | 128 GB (recomenda‑se pelo menos 20 GB livres) |
| SO     | Linux (Q4OS / Debian) com KDE |

Requisitos recomendados para boa experiência:

- CPU com 4+ núcleos
- 16 GB de RAM
- SSD com 50 GB livres
- (Opcional) GPU NVIDIA com 6+ GB de VRAM (seria ativada, mas não é necessária)

---

## Pré‑requisitos de Software

- Docker (≥ 20.10) e Docker Compose (≥ 2.0)
- Git (para clonar o repositório)
- Cron (já presente na maioria dos Linux)

Instale o Docker no seu Linux com:
```
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```
---

Instalação e Execução
1. Clone o repositório:
  ```
   git clone https://github.com/seu-usuario/ai-server-local.git
   cd ai-server-local
   ```
2. Estrutura de arquivos (verifique se estão todos presentes):
  ```
   ai-server/
   ├── docker-compose.yml
   ├── ollama/
   │   ├── Dockerfile
   │   └── entrypoint.sh
   ├── smarter-router/
   │   └── Dockerfile         (opcional, se build local)
   └── webapp/
       ├── Dockerfile
       ├── index.html
       ├── manifest.json
       └── service-worker.js
   ```
3. Inicie os containers:
  ```
   docker-compose up -d
   ```
   Na primeira execução, o entrypoint do Ollama fará o download dos modelos (pode levar de 10 a 30 minutos, dependendo da sua internet).
4. Acompanhe os logs:
  ```
   docker-compose logs -f
   ```
   Aguarde até ver mensagens como ✅ Todos os modelos disponíveis! e o SmarterRouter iniciar.
5. Verifique o frontend webapp:
  ```
   https://localhost
   ```
   O webapp estará disponível em HTTPS com um certificado autoassinado local. O navegador pode mostrar um aviso de segurança, que é esperado em ambiente local.
6. Acesse o Open Notebook:
  ```
   http://localhost:8502
   ```
   A interface estará disponível logo após o container subir. O backend já está integrado ao Ollama da sua stack.
7. Teste a saúde do serviço:
  ```
   curl http://localhost:8080/health
   ```
   Deve retornar OK ou similar.

---

Open Notebook e Ollama

O Open Notebook agora faz parte da stack e se conecta automaticamente ao Ollama rodando no mesmo Compose. Para usar a interface:

1. Acesse http://localhost:8502
2. No painel de configuração, use o provedor Ollama com a URL `http://ollama:11434`
3. Selecione um modelo disponível no Ollama, como `llama3.2:3b`, `qwen2.5-coder:7b-instruct`, `phi4:latest` ou `translategemma:4b`, todos baixados automaticamente na primeira execução do entrypoint.
4. Crie um notebook e comece a importar documentos ou texto

Documentação oficial do Open Notebook:
- https://github.com/lfnovo/open_notebook

Se você quiser adicionar mais modelos ao Ollama:

```bash
docker exec ollama ollama pull <nome_do_modelo>
```

Como Usar o Servidor

O servidor expõe uma API compatível com o formato da OpenAI (Chat Completions). Você pode acessar de qualquer dispositivo na rede local.

## Webapp e HTTPS

O webapp agora é servido pelo nginx em HTTPS com certificado autoassinado local. Ele também faz proxy das rotas do router e do Ollama para o mesmo domínio, permitindo que a lista de modelos seja carregada diretamente na interface.

- Acesse: https://localhost
- A página de configurações está disponível diretamente em `/settings.html` e pode ser usada também fora do localhost.
- Na tela de configurações há botões para salvar e cancelar; ambos exibem uma mensagem de confirmação e retornam à página inicial.
- Na tela inicial existe um botão para abrir o Open Notebook em uma nova aba na porta 8502.
- O webapp usa o proxy `/api/ollama/` para consultar os modelos disponíveis no Ollama.
- A lista de modelos é derivada inicialmente do entrypoint do Ollama e, em seguida, complementada com a resposta de tags do Ollama quando disponível.
- A UI mostra o modelo ativo durante a resposta e usa um fluxo de streaming mais estável para respostas longas.
- Os timeouts de geração e proxy foram aumentados para permitir respostas mais longas sem interromper o fluxo.

Exemplo com curl

```
curl -X POST http://<IP_DO_SERVIDOR>:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "auto",
    "messages": [{"role": "user", "content": "Explique o que é automação industrial"}]
  }'
```

· "model": "auto" → o SmarterRouter escolherá o melhor modelo.
· Você também pode forçar um modelo específico: "model": "qwen2.5-coder:7b-instruct".

Integração com aplicações

Qualquer ferramenta que suporte a API da OpenAI pode apontar para http://<IP_DO_SERVIDOR>:8080 como base URL.

O webapp está disponível em:

```text
https://<IP_DO_SERVIDOR>
```

---

Modelos Incluídos e Justificativa

| Modelo | Finalidade | Documentação |
|------------|---------------|---------------|
| llama3.2:3b | Uso geral, conversação e raciocínio | [Ollama - llama3.2](https://ollama.com/library/llama3.2/3b) |
| qwen2.5-coder:7b-instruct | Especialista em revisão e geração de código | [Qwen 2.5 Coder](https://qwenlm.github.io/) |
| phi4:latest | Alta qualidade para tarefas de instrução | [Ollama - Phi 4](https://ollama.ai) |
| translategemma:4b | Versátil em tradução e compreensão de texto | [Ollama - Translategemma](https://ollama.ai) |

A escolha desses modelos permite cobrir um amplo espectro de tarefas mantendo o consumo de RAM dentro de limites moderados (apenas um modelo carregado por vez). Os modelos foram selecionados para garantir fluidez mesmo em hardware modesto.

---

Roteamento Inteligente (SmarterRouter)

O SmarterRouter faz um perfilamento automático dos modelos na primeira execução, enviando um conjunto de perguntas de teste e avaliando as respostas. Com base nisso, ele aprende qual modelo é melhor para cada tipo de tarefa (ex: código, matemática, conversação geral).

· Quando você envia uma requisição com "model": "auto", ele consulta seu perfil e roteia para o modelo mais adequado.
· Isso otimiza o uso de recursos, evitando carregar modelos pesados para perguntas simples.

---

Atualização Automática dos Modelos

Para manter os modelos atualizados mensalmente, adicione o seguinte cron job no host:
```
sudo crontab -e
# Adicione a linha (executa todo dia 1 às 3h)
0 3 1 * * /usr/bin/docker exec ollama ollama pull llama3.2:3b && /usr/bin/docker exec ollama ollama pull qwen2.5-coder:7b-instruct && /usr/bin/docker exec ollama ollama pull phi4:latest && /usr/bin/docker exec ollama ollama pull translategemma:4b
```

Isso garante que novos patches e melhorias sejam incorporados sem intervenção manual.

---

Personalização e Ajustes

Adicionar ou remover modelos

Edite o entrypoint.sh e o crontab para incluir/remover os comandos ollama pull <modelo>.

Ajustar limites de recursos

No docker-compose.yml, modifique os valores de cpus e memory no bloco deploy.resources.limits de cada serviço.

Ajustar timeouts de geração

Os timeouts do roteador e do proxy podem ser ajustados via variáveis de ambiente no compose, por exemplo:

```yaml
environment:
  - ROUTER_GENERATION_TIMEOUT=1800
  - ROUTER_REQUEST_TIMEOUT_SECONDS=1800
  - ROUTER_ROUTER_MAX_TOKENS=1024
```

Isso é útil para respostas longas ou modelos mais lentos.

Mudar a porta de acesso

Altere o mapeamento de portas: "8080:11436" para "<porta_externa>:11436".

Ativar GPU (se compatível)

Se você tiver uma GPU NVIDIA compatível, descomente as linhas referentes a runtime: nvidia e adicione deploy.resources.reservations.devices no compose. Mas lembre‑se: a GT 720M não é compatível.

---

Limitações e Considerações
```
· Hardware modesto – Modelos de 1.5B respondem em ~5‑15 segundos. Ajuste o tamanho do contexto (--ctx) para melhorar.
· Respostas longas – Com respostas extensas, o streaming pode demorar mais para começar, mas o fluxo foi otimizado para terminar com mais estabilidade.
· Aquecimento – Em uso contínuo, o processador pode atingir altas temperaturas. Monitore com ferramentas como sensors.
· Segurança – O servidor está exposto apenas na rede local. Para acesso externo, use VPN ou SSH tunnel.
· Perfilamento inicial – Pode consumir recursos por até 1 hora na primeira execução. Não interrompa.
```
---

Contribuição e Licenciamento

Este projeto é de código aberto sob a licença MIT. Sinta‑se à vontade para:
```
· Abrir issues para relatar problemas.
· Enviar pull requests com melhorias.
· Usar como base para seus próprios projetos acadêmicos.
```
---

Referências

| Referência | Descrição |
|------------|-----------|
| [Ollama](https://ollama.ai) | Servidor local de LLMs |
| SmarterRouter | Roteador inteligente de modelos |
| [Qwen 2.5 Coder](https://qwenlm.github.io/) | Documentação do modelo Qwen 2.5 Coder |
| [Ollama - llama3.2](https://ollama.com/library/llama3.2/3b) | Página do modelo llama3.2 no Ollama |
| [Ollama - Phi 4](https://ollama.ai) | Documentação do modelo Phi 4 |
| [Ollama - Translategemma](https://ollama.ai) | Documentação do modelo Translategemma |
| [Prometheus](https://prometheus.io/) | Monitoramento e coleta de métricas |
| [Node Exporter](https://github.com/prometheus/node_exporter) | Exportador de métricas do sistema host |
| [cAdvisor](https://github.com/google/cadvisor) | Monitoramento de containers Docker |
| [Open Notebook](https://github.com/lfnovo/open_notebook) | Documentação e repositório do Open Notebook |
| [Docker & Docker Compose](https://docker.com) | Orquestração de containers |
| [Nginx](https://nginx.org) | Servidor web e proxy reverso |
---

Última atualização: Agosto 2026