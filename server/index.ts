import { createApp } from './app.ts';

const port = Number(process.env.PORT) || 8787;
createApp({ trustProxy: process.env.TRUST_PROXY === '1' }).listen(port, () => console.log(`NudgeLab on http://localhost:${port}`));
