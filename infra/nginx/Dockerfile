# fintech-platform/infra/nginx/Dockerfile
FROM nginx:1.27-alpine AS production

# Eliminar configuración default de nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copiar configuración personalizada
COPY nginx.conf /etc/nginx/nginx.conf
COPY conf.d/ /etc/nginx/conf.d/

# NOTE: nginx -t no funciona en build time (DNS de docker-compose no existe aún)
# La validación se hace al arrancar: docker compose up --build

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]