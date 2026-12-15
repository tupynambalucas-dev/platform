import {
  META_ERROR_CODES,
  META_GRAPH_API_VERSION,
} from '@tupynambalucas-dev/communications-core/meta';
import { redactSecrets } from '@tupynambalucas-dev/shared-core/security';

export type MetaErrorCategory = 'rate_limit' | 'permanent_policy' | 'transient';

export interface MetaGraphApiErrorBody {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
}

export function classifyMetaGraphError(
  httpStatus: number,
  code?: number,
  subcode?: number,
): MetaErrorCategory {
  if (
    httpStatus === 429 ||
    code === META_ERROR_CODES.WA_RATE_LIMIT_THROUGHPUT ||
    code === META_ERROR_CODES.WA_RATE_LIMIT_PAIR
  ) {
    return 'rate_limit';
  }
  if (
    code === META_ERROR_CODES.WA_UNDELIVERABLE ||
    code === META_ERROR_CODES.WA_RE_ENGAGEMENT_WINDOW_CLOSED ||
    (code === META_ERROR_CODES.IG_POLICY_WINDOW_CODE &&
      subcode === META_ERROR_CODES.IG_POLICY_WINDOW_SUBCODE)
  ) {
    return 'permanent_policy';
  }
  return 'transient';
}

export class MetaGraphError extends Error {
  readonly httpStatus: number;
  readonly graphCode?: number;
  readonly graphSubcode?: number;
  readonly category: MetaErrorCategory;

  constructor(message: string, httpStatus: number, graphCode?: number, graphSubcode?: number) {
    super(redactSecrets(message));
    this.name = 'MetaGraphError';
    this.httpStatus = httpStatus;
    this.graphCode = graphCode;
    this.graphSubcode = graphSubcode;
    this.category = classifyMetaGraphError(httpStatus, graphCode, graphSubcode);
  }
}

export interface MetaGraphClientConfig {
  accessToken: string;
  apiVersion?: string;
  fetchImpl?: typeof fetch;
}

export class MetaGraphClient {
  private readonly baseUrl: string;
  private readonly accessToken: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: MetaGraphClientConfig) {
    const version = config.apiVersion ?? META_GRAPH_API_VERSION;
    this.baseUrl = `https://graph.facebook.com/${version}`;
    this.accessToken = config.accessToken;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async postJson<TResponse>(path: string, body: Record<string, unknown>): Promise<TResponse> {
    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const res = await this.fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'tupynambalucas-communications-meta/1.0',
      },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    let parsed: unknown = null;
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }
    }

    if (!res.ok) {
      const errObj = (parsed as MetaGraphApiErrorBody | null)?.error;
      throw new MetaGraphError(
        errObj?.message ?? `Meta Graph API HTTP ${res.status}`,
        res.status,
        errObj?.code,
        errObj?.error_subcode,
      );
    }

    return parsed as TResponse;
  }
}
