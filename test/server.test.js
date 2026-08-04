const assert = require("node:assert/strict");
const test = require("node:test");

test("Node.js has a built-in fetch implementation", () => {
  assert.equal(typeof fetch, "function");
});

test("YesNo API endpoint uses HTTPS", () => {
  const endpoint = new URL("https://yesno.wtf/api");
  assert.equal(endpoint.protocol, "https:");
  assert.equal(endpoint.hostname, "yesno.wtf");
});
