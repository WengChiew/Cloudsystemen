FROM mongo:8
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get purge -y mongodb-database-tools \
    && rm -rf /var/lib/apt/lists/* /usr/local/bin/gosu /opt/js-yaml


COPY init.js /docker-entrypoint-initdb.d/
COPY seed /seed

USER mongodb
EXPOSE 27017
CMD ["mongod", "--auth"]