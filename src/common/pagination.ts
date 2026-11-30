import { PageQuery } from './domain';
export function pagination(query: PageQuery) { const page = Math.max(1, Number(query.page) || 1); const limit = Math.min(100, Math.max(1, Number(query.limit) || 20)); return { page, limit, skip: (page - 1) * limit }; }
export function paged<T>(data: T[], total: number, page: number, limit: number) { return { data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }; }
