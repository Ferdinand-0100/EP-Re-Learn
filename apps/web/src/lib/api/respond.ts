import { NextResponse } from 'next/server';
import { apiError } from '@relearn/shared';

export function jsonError(status: number, code: string, message: string) {
  return NextResponse.json(apiError(code, message), { status });
}

export const unauthorized = () =>
  jsonError(401, 'UNAUTHORIZED', 'Missing or invalid credentials.');

export const badRequest = (message: string) =>
  jsonError(400, 'BAD_REQUEST', message);

export const invalidUrl = () =>
  jsonError(422, 'INVALID_URL', 'Only http(s) URLs can be saved.');

export const notFound = () =>
  jsonError(404, 'NOT_FOUND', 'Page not found.');
