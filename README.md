# Revoix

Estudio local de IA para producao de voz e video. O Revoix transforma links ou arquivos em dublagens, cortes, transcricoes, narracoes, clones de voz e conversoes de midia com uma interface web simples e fila de processamento.

**Versao atual:** 1.14.5

## O que ele faz

| Fluxo | Entrega | Ideal para |
| --- | --- | --- |
| Dublar video | MP4 dublado, legendas originais e traduzidas | Cursos, videos institucionais, canais e conteudo internacional |
| Criar cortes | Clips individuais e ZIP | Reels, Shorts, TikTok, podcasts e lives |
| Transcrever | SRT, TXT e JSON | Legendas, SEO, roteiros e edicao |
| Gerar audio | Audio narrado a partir de texto | Anuncios, VSL, aulas e videos curtos |
| Clonar voz | Audio sintetizado com voz de referencia autorizada | Voz de marca, creators e treinamentos |
| Converter midia | Video baixado, MP3 ou arquivo convertido | Entrada de producao e organizacao de assets |

## Interface

O app web roda em `http://localhost:3010` e usa a API em `http://localhost:8010`.

Principais telas:

- `/` - inicio com atalhos simples, status do sistema e historico.
- `/new` - dublagem de videos.
- `/cut` - cortes manuais, virais ou por assunto.
- `/transcribe` - transcricao e legendas.
- `/tts` - texto para voz.
- `/voice-clone` - clonagem de voz com referencia.
- `/download` - download, conversao e extracao de audio.
- `/jobs` - fila, progresso, logs e resultados.

## Arquitetura

```text
Frontend Next.js (:3010)
  -> API FastAPI (:8010)
    -> Job Manager
    -> Pipelines Python
    -> FFmpeg / yt-dlp / Whisper / Parakeet / TTS / Ollama
```

O Ollama roda separadamente em `http://localhost:11434` quando usado para traducao ou analise por LLM local.

## Inicio rapido

```bash
./start.sh
```

Manual:

```bash
docker start ollama-open
./venv/bin/uvicorn api.server:app --host 0.0.0.0 --port 8010 --reload
cd web && npm install && npm run dev -- -p 3010 -H 0.0.0.0
```

Docker completo:

```bash
./start.sh --docker
```

## API principal

| Metodo | Endpoint | Uso |
| --- | --- | --- |
| `GET` | `/api/health` | Health check e versao |
| `GET` | `/api/system/status` | GPU, CPU, RAM, disco e Ollama |
| `POST` | `/api/jobs` | Criar dublagem |
| `POST` | `/api/jobs/cut` | Criar corte |
| `POST` | `/api/jobs/transcribe` | Criar transcricao |
| `POST` | `/api/jobs/tts` | Gerar audio |
| `POST` | `/api/jobs/voice-clone` | Clonar voz por upload |
| `POST` | `/api/jobs/download` | Baixar/converter midia |
| `GET` | `/api/jobs` | Listar jobs |
| `GET` | `/api/jobs/{id}` | Status e progresso |
| `WS` | `/ws/jobs/{id}` | Progresso em tempo real |

## Modelos e motores

- ASR: Whisper e NVIDIA Parakeet.
- Traducao: M2M100 offline ou Ollama.
- TTS: Edge TTS, Chatterbox, Bark, Piper e XTTS.
- Analise de cortes: Ollama, OpenAI, Anthropic, Groq, DeepSeek, Together, OpenRouter ou API compativel.
- Voice clone: Chatterbox MTL ou Chatterbox-VC.

## Observacoes comerciais e de uso

- Use apenas videos que voce tem direito de processar.
- Clone de voz deve ser usado somente com autorizacao da pessoa dona da voz.
- Para uso SaaS publico, ainda faltam autenticacao, multiusuario, billing, cotas e isolamento de armazenamento.
- Para agencias e times internos, o formato mais direto e operar como ferramenta local ou licenca assistida.

## Estrutura

```text
api/                      Backend FastAPI
web/                      Frontend Next.js
dublar_pro_v5.py          Pipeline de dublagem
clipar_v1.py              Pipeline de cortes
transcrever_v1.py         Pipeline de transcricao
baixar_v1.py              Download/conversao
tts_direct.py             Geracao de audio e clone
docs/                     Documentacao por fluxo
```
