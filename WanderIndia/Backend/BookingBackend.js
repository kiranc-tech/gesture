// Deprecated legacy entrypoint. Use `node index.js` for the supported API.
// The former implementation contained hard-coded credentials and a separate
// booking/payment stack, so it is intentionally disabled.
console.error('BookingBackend.js is deprecated. Start WanderIndia with `node index.js`.');
process.exitCode = 1;
