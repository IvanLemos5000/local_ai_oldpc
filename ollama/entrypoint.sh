#!/bin/sh
set -e

ollama serve &

sleep 5

echo "📦 Baixando modelos... (isso pode levar alguns minutos na primeira vez)"

echo "📦 Baixando modelo Llama 3.2"
ollama pull llama3.2:3b
echo "📦 Baixando modelo Qwen 2.5 Coder"
ollama pull qwen2.5-coder:7b-instruct
echo "📦 Baixando modelo Phi 4"
ollama pull phi4:latest
echo "📦 Baixando modelo Translategemma"
ollama pull translategemma:4b

echo "✅ Todos os modelos disponíveis!"

wait