import { config } from '../config';
import { PaginationParams, PaginationMeta } from '../types';

export function getPaginationParams(
  page?: number,
  pageSize?: number
): PaginationParams {
  const validPage = Math.max(1, page || config.pagination.defaultPage);
  const validPageSize = Math.min(
    Math.max(1, pageSize || config.pagination.defaultPageSize),
    config.pagination.maxPageSize
  );

  return {
    page: validPage,
    pageSize: validPageSize,
    skip: (validPage - 1) * validPageSize,
    take: validPageSize,
  };
}

export function getPaginationMeta(
  total: number,
  page: number,
  pageSize: number
): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}
