# Site statique servi par nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY data /usr/share/nginx/html/data
# Numéro de version affiché en bas de page : version.json + commit et date de construction
ARG GIT_SHA=local
ARG BUILD_DATE=
COPY version.json /tmp/version.json
RUN V=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' /tmp/version.json) && \
    printf '{ "version": "%s", "commit": "%s", "date": "%s" }\n' "$V" "$(echo $GIT_SHA | cut -c1-7)" "$BUILD_DATE" > /usr/share/nginx/html/version.json && \
    sed -i "s/__BUILD__/$(echo $GIT_SHA | cut -c1-7)/g" /usr/share/nginx/html/index.html
EXPOSE 80
HEALTHCHECK --interval=60s --timeout=5s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
