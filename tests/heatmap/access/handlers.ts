import { onRequest as middlewareFn } from '../../../functions/_middleware';
import { onRequest as pageFn } from '../../../functions/insights/[[path]]';
import { onRequest as apiFn } from '../../../functions/api/insights/report';
import type { Handler } from './fixture';

export const middleware = middlewareFn as unknown as Handler;
export const page = pageFn as unknown as Handler;
export const api = apiFn as unknown as Handler;
