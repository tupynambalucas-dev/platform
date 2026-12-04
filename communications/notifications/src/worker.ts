// eslint-disable-next-line import-x/no-unresolved
import { WorkerEntrypoint } from 'cloudflare:workers';
import type {
  AppDriftPointerAlertInput,
  PlatformAlertInput,
} from '@tupynambalucas-dev/communications-core';
import { handleRequest } from './router.js';
import { executeAppDriftAlert } from './routes/app-changes.js';
import { executePlatformAlert } from './routes/dispatch.js';
import type { DispatchSummary, NotificationsEnv } from './types.js';

/**
 * Sovereign Edge Notifications WorkerEntrypoint.
 * Exposes HTTP endpoints and zero-latency Cloudflare Service Binding RPC methods
 * (dispatchAlert / dispatchAppChange) for cross-Worker consumers like tupynambalucas-identity-portal.
 */
export default class NotificationsWorker extends WorkerEntrypoint<NotificationsEnv> {
  async fetch(request: Request): Promise<Response> {
    return handleRequest(request, this.env);
  }

  async dispatchAlert(alert: PlatformAlertInput): Promise<DispatchSummary> {
    return executePlatformAlert(this.env, alert);
  }

  async dispatchAppChange(alert: AppDriftPointerAlertInput): Promise<DispatchSummary> {
    return executeAppDriftAlert(this.env, alert);
  }
}
