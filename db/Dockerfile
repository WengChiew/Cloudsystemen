FROM mongo:8

COPY init.js /docker-entrypoint-initdb.d/
COPY seed /seed

USER mongodb
EXPOSE 27017
CMD ["mongod", "--auth"]