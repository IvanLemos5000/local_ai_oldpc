#!/bin/sh
set -e

ollama serve &

sleep 5

echo "📦 Baixando modelos... (isso pode levar alguns minutos na primeira vez)"

echo "📦 Baixando modelo Qwen 2.5"
ollama pull qwen2.5:1.5b
echo "📦 Baixando modelo DeepSeek R1"
ollama pull deepseek-r1:1.5b
echo "📦 Baixando modelo Phi3"
ollama pull phi3:mini
echo "📦 Baixando modelo Qwen 2.5 Coder"
ollama pull qwen2.5-coder:1.5b

echo "✅ Todos os modelos disponíveis!"

wait