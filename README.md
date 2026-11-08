# json-torrc

[![MIT license][license-badge]](LICENSE.md)
[![CI][ci-badge]][ci-workflow]

[license-badge]: https://raw.githubusercontent.com/Vessel9817/json-torrc/refs/heads/main/badge.svg
[ci-badge]: https://github.com/Vessel9817/json-torrc/actions/workflows/ci.yml/badge.svg
[ci-workflow]: https://github.com/Vessel9817/json-torrc/actions/workflows/ci.yml

This project wraps the [`torrc` file format][torrc] in a JSON file, allowing you
to generate `torrc` files. Combined with our [schema][torrc-schema], this adds
validation and IDE hint potential, integrating the torrc format with greater
ease.

[torrc]: https://manpages.debian.org/stable/tor/torrc.5.en.html
[torrc-schema]: https://raw.githubusercontent.com/Vessel9817/json-torrc/refs/heads/main/src/schema.json
