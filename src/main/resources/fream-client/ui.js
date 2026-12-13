// Example of a client part of level "native".
//
// Level native includes level ui, this module runs inside the client like ui.js of the ui example and may use all
// of its calls, in addition it talks to the own program of the plugin, bin/helper.sh, see "native" in plugin.json
//
// How the program runs
// * It is started only when the plugin asks for it with fream.native.start(), never by the client on its own
// * The client starts exactly the file the server announced, checked by its SHA-256 sum
// * The protocol is one JSON value per line, stdin to the program and stdout back, at most 1 MB per line
// * Working directory is the data folder of the plugin, environment FREAM_PLUGIN_DATA, plus FREAM_PLUGIN_ID, output on
//   stderr ends up in stderr.log in that folder
// * The client kills it when the plugin or the client stops, without a warning. Only the main window reaches it
// * Users may decline or switch off native plugins at any time, even required ones. Plan for that

/**
 * Starts the plugin UI
 * @param fream: object plugin SDK
 */
export async function activate(fream) {
    // false in every window except the main window
    if (!fream.native.available) return;

    const de = fream.info.locale.startsWith('de');
    /**
     * Helper Method: English or German text
     * @param en: string English
     * @param deText: string German
     * @return string
     */
    const text = (en, deText) => (de ? deText : en);

    // Every line the program writes arrives here as a parsed JSON value
    fream.native.on((message) => {
        const out = document.querySelector('[data-native-example-out]');
        if (out) out.textContent = JSON.stringify(message);
        if (message.type === 'pong') {
            fream.toast(text('Example Native', 'Beispiel Native'),
                text(`The helper answered ping no. ${message.count} at ${message.time}`,
                    `Der Helfer hat Ping Nr. ${message.count} um ${message.time} beantwortet`));
        }
    });
    // The program ended, stop, crash or its own exit
    fream.native.onExit(() => {
        const out = document.querySelector('[data-native-example-out]');
        if (out) out.textContent = text('helper stopped', 'Helfer beendet');
    });

    // A box in the settings with three buttons, every call returns a promise that fails with a reason, for example
    // when the user declined the program
    fream.areas.add('settings.top', (el) => {
        el.innerHTML = `<div style="margin:0 0 12px;padding:10px 14px;border-radius:6px;background:var(--fream-bg-raised, #2a3f5a);color:var(--fream-text, #c6d4df)">
            <b style="color:var(--fream-text-strong, #fff)">${text('Example Native', 'Beispiel Native')}</b>
            <button data-start style="margin-left:12px">${text('Start helper', 'Helfer starten')}</button>
            <button data-ping>${text('Ping', 'Ping')}</button>
            <button data-stop>${text('Stop', 'Stoppen')}</button>
            <div data-native-example-out style="margin-top:6px;font-family:monospace;font-size:12px">-</div></div>`;
        const out = el.querySelector('[data-native-example-out]');
        const run = (fn) => fn().catch((e) => (out.textContent = String(e && e.message ? e.message : e)));
        el.querySelector('[data-start]').onclick = () => run(() => fream.native.start());
        // send() writes one line with this value as JSON to the program
        el.querySelector('[data-ping]').onclick = () => run(() => fream.native.send({ type: 'ping' }));
        el.querySelector('[data-stop]').onclick = () => run(() => fream.native.stop());
    });
}
