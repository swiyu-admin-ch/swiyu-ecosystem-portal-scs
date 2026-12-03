#!/bin/bash

# Add microservice CAs
echo "Adding public certificates to Java truststore:"
if ls /certs-app/*.crt &> /dev/null; then
    for f in $(ls /certs-app/*.crt); do 
        CERT=$f
        CERT_ALIAS=$(basename $CERT .crt)
        echo " => adding $CERT as $CERT_ALIAS to truststore"
        $JAVA_HOME/bin/keytool -importcert -file $CERT -alias $CERT_ALIAS -cacerts -storepass changeit -noprompt -trustcacerts
    done
else
    echo " => No certificates found, skipping"
fi

# Load Vault secrets as env variables (same as jeap-rhos-entrypoint 1.2.0)
# Full switch to jeap-rhos-entrypoint is out of scope: it changes how the app starts and would need extra testing
echo "INFO: Load environment from Vault secret files"
for envfile in /vault/secrets/*.env /vault/secrets-extra/*.env; do
  [ -f "$envfile" ] || continue
  echo "INFO: Load $envfile"
  set -a
  # shellcheck disable=SC1090
  if ! . "$envfile"; then
    echo "ERROR: Failed to load $envfile" >&2
    exit 1
  fi
  set +a
done

java -Duser.timezone=Europe/Zurich \
-Dspring.config.location=classpath:application.yml \
-Dfile.encoding=UTF-8 \
-Dspring.profiles.active=${STAGE},cloud \
-Djavax.net.ssl.trustStore=/usr/local/openjdk/lib/security/cacerts \
-Djavax.net.ssl.trustStorePassword=changeit \
-Dhttp.proxyHost=${HTTP_PROXY} \
-Dhttp.proxyPort=8080 \
-Dhttps.proxyHost=${HTTPS_PROXY} \
-Dhttps.proxyPort=8080 \
-Dhttp.nonProxyHosts="${NO_PROXY}" \
-jar $1
