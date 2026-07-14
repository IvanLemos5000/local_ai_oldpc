#!/bin/sh
set -e

ollama serve &

sleep 5

echo "📦 Baixando modelos... (isso pode levar alguns minutos na primeira vez)"

ollama pull qwen2.5:1.5b
ollama pull deepseek-r1:1.5b
ollama pull phi3:mini-4k-instruct
ollama pull qwen2.5-coder:1.5b

echo "✅ Todos os modelos disponíveis!"

wait
