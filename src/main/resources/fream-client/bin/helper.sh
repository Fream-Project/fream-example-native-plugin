#!/bin/sh
# The own program of the native example plugin.
#
# A native plugin ships one program per platform (see "native" in plugin.json). Real plugins usually ship compiled
# programs. This one is a shell script, so it runs on every Linux without a compiler.
#
# Protocol. The client writes one JSON value per line to stdin, the program answers with one JSON value per line on
# stdout. Each line must be complete JSON on its own and at most 1 MB long. Write logs to stderr, never to stdout,
# the client stores stderr in stderr.log.
#
# Environment. FREAM_PLUGIN_DATA is the data folder of the plugin and also the working directory, FREAM_PLUGIN_ID is
# the plugin id. When the plugin or the client stops, the client kills the program without a warning, so write
# anything worth keeping to the data folder right away.
n=0
# A first line right after the start tells the plugin that the program is ready.
echo "{\"type\":\"ready\",\"pid\":$$}"
while IFS= read -r line; do
    n=$((n + 1))
    # A real program parses the JSON. Matching the text is enough for this demo.
    case "$line" in
        *'"ping"'*) echo "{\"type\":\"pong\",\"count\":$n,\"time\":\"$(date +%H:%M:%S)\",\"data\":\"$FREAM_PLUGIN_DATA\"}" ;;
        *'"quit"'*) echo "{\"type\":\"bye\"}"; exit 0 ;;
        *) echo "{\"type\":\"unknown\",\"count\":$n}" ;;
    esac
    echo "handled message $n" >&2
done
