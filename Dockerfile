FROM nginx:stable-alpine

# 使用自定义 Nginx 配置：gzip 压缩、静态资源长缓存、安全响应头、自定义 404
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制 Docusaurus 构建产物
COPY build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
