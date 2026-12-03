import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

app.listen(config.port, '0.0.0.0', () => {
  console.log(`[Cyberzi API] Listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  if (config.usingDefaultPasscode) {
    console.warn(
      '[Cyberzi Security Notice] Using default demo FACILITATOR_PASSCODE. Set FACILITATOR_PASSCODE in .env before public exhibition.'
    );
  }
  if (config.usingEphemeralSecret) {
    console.warn(
      '[Cyberzi Security Notice] SESSION_SECRET not set; using ephemeral key (tokens reset on restart).'
    );
  }
});
