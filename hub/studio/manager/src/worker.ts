import { handleStudioManagerRequest } from './router.js';
import type { StudioManagerEnv } from './types.js';

export default {
  async fetch(request: Request, env: StudioManagerEnv): Promise<Response> {
    return handleStudioManagerRequest(request, env);
  },
};
