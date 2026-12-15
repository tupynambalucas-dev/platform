// eslint-disable-next-line import-x/no-unresolved
import { WorkerEntrypoint } from 'cloudflare:workers';
import { routeMetaRequest } from './router.js';
import type { MetaEnv } from './types.js';

export default class MetaPlatformWorker extends WorkerEntrypoint<MetaEnv> {
  override async fetch(request: Request): Promise<Response> {
    return routeMetaRequest(request, this.env);
  }
}
