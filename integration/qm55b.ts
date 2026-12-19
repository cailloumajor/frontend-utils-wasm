const browser = "target/qm55b/chrome-linux/chrome"
const result = Promise.withResolvers<string>()
const server = Deno.serve({ hostname: "127.0.0.1", port: 0 }, async (request) => {
  const path = new URL(request.url).pathname
  switch (path) {
    case "/result":
      if (request.method === "POST") result.resolve(await request.text())
      return new Response(null)
    case "/":
      return new Response(await Deno.readFile("integration/qm55b.html"), {
        headers: { "content-type": "text/html" },
      })
    case "/timeline_data.bin":
      return new Response(await Deno.readFile("integration/www/timeline_data.bin"))
    case "/pkg/frontend_utils_wasm.js":
    case "/pkg/frontend_utils_wasm_bg.js":
      return new Response(await Deno.readFile(path.slice(1)), {
        headers: { "content-type": "text/javascript" },
      })
    default:
      return new Response(null, { status: 404 })
  }
})

const child = new Deno.Command(browser, {
  args: [
    "--headless",
    "--disable-gpu",
    // Chromium 85 GPU processes crash with the old seccomp filter on recent Linux.
    "--disable-seccomp-filter-sandbox",
    "--disable-background-networking",
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
    `http://127.0.0.1:${server.addr.port}/`,
  ],
  stdout: "null",
  stderr: "inherit",
}).spawn()
const timeout = setTimeout(() => result.reject(new Error("Chromium timed out")), 30000)
try {
  const status = await Promise.race([
    result.promise,
    child.status.then(({ code }) => {
      throw new Error(`Chromium exited with code ${code}`)
    }),
  ])
  if (status !== "passed") throw new Error(`QM55B: ${status}`)
  console.log("QM55B timeline passed")
} finally {
  clearTimeout(timeout)
  if (child.pid) {
    try {
      child.kill()
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) console.warn(error)
    }
    await child.status
  }
  await server.shutdown()
}
