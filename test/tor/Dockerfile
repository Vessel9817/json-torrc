# Using current stable version of Python
# EOL: Oct 2031
# https://devguide.python.org/versions/
ARG PYTHON_VERSION=python:3.15-slim

FROM ${PYTHON_VERSION}

RUN apt-get update -qq \
    && apt-get install -yqq --no-install-recommends \
        tor=0.4.9.15-0+deb13u1 \
    && apt-get clean -qq \
    && rm -rf /var/lib/apt/lists/* \
    && chmod 700 -R "/var/lib/tor" \
    && chown -R debian-tor:debian-tor "/var/lib/tor" \
    && chown -R debian-tor:debian-tor "/etc/tor"

ENTRYPOINT [ "tor", "--verify-config", "-f", "/etc/tor/torrc" ]
