#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
port="${1:-8000}"

if [[ ! "$port" =~ ^[0-9]{1,5}$ ]] || (( 10#$port < 1024 || 10#$port > 65535 )); then
  printf 'Informe uma porta de 1024 a 65535. Exemplo: bash iniciar.sh 8001\n' >&2
  exit 2
fi

if ! command -v python3 >/dev/null; then
  printf 'Este comando precisa do Python 3.\n' >&2
  exit 1
fi

port="$((10#$port))"
printf 'Abra http://127.0.0.1:%s no navegador. Use Ctrl+C para encerrar.\n' "$port"
exec python3 -m http.server "$port" --bind 127.0.0.1 --directory "$project_dir/site"
