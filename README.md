# Example plugin of level native

Template for a plugin without server code that starts an own program. `ui.js` runs inside the client like at level
ui and talks to the program `bin/helper.sh` with one JSON value per line. Every file is commented. The
documentation explains the level in the chapter "Plugins", page "Levels ui and native".

Level native is loaded when it is signed by a trusted key or confirmed by the admin. Every user confirms each version and can switch the plugin off at any time.

## Contents

| File | Shows |
|---|---|
| `fream-plugin.properties` | Manifest of a plugin without server code |
| `fream-client/plugin.json` | Level `native` and one program per platform |
| `fream-client/ui.js` | Start, messages and stop of the program from a box in the settings |
| `fream-client/bin/helper.sh` | The program, answers `{"type":"ping"}` with `{"type":"pong", ...}` |

The program is a shell script, so the example runs on every Linux. A real plugin ships a compiled program for each
platform it supports (`linux-x86_64`, `linux-aarch64`, `windows-x86_64`, `windows-aarch64`, `macos-x86_64`,
`macos-aarch64`).

## Use as a template

1. Copy or fork this repository. `fream.version` in `pom.xml` is the server version the plugin is built for.
2. Change `artifactId` in `pom.xml`.
3. Set a new id in `fream-plugin.properties`.
4. Replace `bin/helper.sh` with the own program and list it in `fream-client/plugin.json`.

## Build and sign

Needs `fream-plugin-api` in the version `fream.version` of `pom.xml`: until it is in the package registry, run
`./mvnw install -DskipTests` once in `fream-backend` (cloned next to this repository). Signing is optional, without a
signature the admin confirms the jar in the plugin menu.

```bash
./mvnw package
java -cp ../fream-backend/fream-plugin-api/target/fream-plugin-api-<version>.jar org.fream.plugin.tools.PluginSigner \
  sign target/fream-example-native-plugin-<version>.jar <key>.key <key>.pub
```
