export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export interface PageRequest {
  page: number;
  pageSize: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export async function paginate<T>(
  request: PageRequest,
  countRows: () => PromiseLike<number>,
  fetchRows: (limit: number, offset: number) => PromiseLike<T[]>,
): Promise<Page<T>> {
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(request.pageSize)));
  const total = await countRows();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageCount, Math.max(1, Math.trunc(request.page)));
  const items = total === 0 ? [] : await fetchRows(pageSize, (page - 1) * pageSize);
  return { items, total, page, pageSize, pageCount };
}
