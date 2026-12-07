import { createApiHandler } from '../server/app.mjs';

const handleApiRequest = createApiHandler(process.env);

export default async function handler(req, res) {
  return handleApiRequest(req, res);
}
