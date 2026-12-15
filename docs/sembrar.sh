#!/bin/bash
# Carga datos de ejemplo en la API (usuario, 10 probetas y 7 ensayos)
B=${1:-http://localhost:8000}/api; J='Content-Type: application/json'
curl -s -X POST $B/auth/registro -H "$J" -d '{"correo":"jesus@unipamplona.edu.co","nombre":"Jesús Rojas","clave":"Concreto2026"}' >/dev/null
T=$(curl -s -X POST $B/auth/login -H "$J" -d '{"correo":"jesus@unipamplona.edu.co","clave":"Concreto2026"}' | php -r 'echo json_decode(stream_get_contents(STDIN),true)["token"];'); A="Authorization: Bearer $T"
for x in "0 28 01 2026-11-01" "0 28 02 2026-11-01" "5 28 01 2026-11-02" "5 28 02 2026-11-02" "10 28 01 2026-11-05" "10 28 02 2026-11-05" "15 28 01 2026-11-06" "15 28 02 2026-11-06" "10 7 01 2026-12-09" "15 14 01 2026-12-05"; do set -- $x; curl -s -X POST $B/probetas -H "$J" -H "$A" -d "{\"codigo_qr\":\"P-$1-$2-$3\",\"porcentaje_vidrio\":$1,\"edad_ensayo_dias\":$2,\"fecha_colado\":\"$4\",\"diametro_mm\":150}" >/dev/null; done
for x in "P-0-28-01 2026-11-29 402900" "P-0-28-02 2026-11-29 396500" "P-5-28-01 2026-11-30 409800" "P-5-28-02 2026-11-30 404300" "P-10-28-01 2026-12-03 388700" "P-10-28-02 2026-12-03 381200" "P-15-28-01 2026-12-04 357400"; do set -- $x; curl -s -X POST $B/ensayos -H "$J" -H "$A" -d "{\"codigo_qr\":\"$1\",\"fecha_ensayo\":\"$2\",\"fuerza_n\":$3}" >/dev/null; done
echo "Datos de ejemplo cargados."
