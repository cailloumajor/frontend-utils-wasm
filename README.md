# WASM utilities for using in frontend

[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-yellow.svg)](https://conventionalcommits.org)
[![JSR](https://jsr.io/badges/@cailloumajor/frontend-utils-wasm)](https://jsr.io/@cailloumajor/frontend-utils-wasm)

## Exposed components

### Timeline

Draws a timeline on an existing `<canvas>` element, given slots data in [MessagePack][msgpack] format.
Slots data is expected to be an array of arrays, inner arrays having the following components:

1. Slot start date and time in seconds since epoch (integer);
2. Index of the color in an abstract palette (integer).

[msgpack]: https://msgpack.org/

#### Example

```Javascript
const canvas = document.getElementById("target-canvas");

const timeline = new Timeline(canvas, {
  palette: ["#00ff00", "#ffff00", "#ff0000", "#ff00ff"],
  fontFamily: "Roboto",
  opacity: 0.7,
  xIntervalMinutes: 60,
  xOffsetMinutes: 53,
  emphasisLabels: ["07:53", "15:53", "23:53"],
});

```

## Samsung QM55B compatibility

Run `mise run compat:qm55b` on Linux x86_64 with curl, sha256sum and unzip installed.
The task builds the package and downloads Chromium 85.0.4182.0 (revision 782078) into
`target/qm55b`. It verifies the archive checksum before extraction.

The generated ES module must import directly without polyfills or transpilation. The test
constructs a Timeline, loads the integration MessagePack fixture with `setData`, calls `draw`
and checks for at least one non-transparent canvas pixel. Failures report the stage reached.
This checks the browser engine. Layout fidelity and Samsung firmware require separate tests.

Run this opt-in check only with trusted code in an isolated environment. The browser is obsolete
and the task disables its seccomp filter for compatibility with recent Linux kernels.
The fixture server listens only on loopback.
