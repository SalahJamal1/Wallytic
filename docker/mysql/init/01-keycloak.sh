#!/bin/bash
# Creates a separate database + user for Keycloak on first MySQL startup.
set -e
mysql -uroot -p"$MYSQL_ROOT_PASSWORD" <<SQL
CREATE DATABASE IF NOT EXISTS \`${KEYCLOAK_DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${KEYCLOAK_DB_USER}'@'%' IDENTIFIED BY '${KEYCLOAK_DB_PASSWORD}';
GRANT ALL PRIVILEGES ON \`${KEYCLOAK_DB}\`.* TO '${KEYCLOAK_DB_USER}'@'%';
FLUSH PRIVILEGES;
SQL
