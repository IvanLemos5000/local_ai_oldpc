FROM nginx:alpine

RUN apk add --no-cache openssl bash

COPY webapp/index.html /usr/share/nginx/html/index.html
COPY webapp/settings.html /usr/share/nginx/html/settings.html
COPY webapp/manifest.json /usr/share/nginx/html/manifest.json
COPY webapp/service-worker.js /usr/share/nginx/html/service-worker.js
COPY webapp/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY webapp/entrypoint.sh /entrypoint.sh
COPY ollama/entrypoint.sh /tmp/ollama-entrypoint.sh
RUN chmod +x /entrypoint.sh \
    && awk '/ollama pull / { print $3 }' /tmp/ollama-entrypoint.sh | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' > /usr/share/nginx/html/entrypoint-models.txt

EXPOSE 80 443

ENTRYPOINT ["/entrypoint.sh"]
