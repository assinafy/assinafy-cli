import { ValidationError } from '../errors.js';
import type {
	ICreateTagPayload,
	ICreationOptions,
	IDeleteTagResponse,
	ITag,
	ITagListParams,
	IUpdateTagPayload,
} from '../types.js';
import {
	cleanParams,
	idempotencyHeaders,
	requireSort,
	stripEmpty,
	validateOptionalBoolean,
} from '../utils.js';
import { BaseResource } from './base.js';

export function validateTagName(name: string): void {
	const normalized = typeof name === 'string' ? name.trim().replace(/\s+/gu, ' ') : '';
	if (!normalized || [...normalized].length > 64)
		throw new ValidationError('Tag name must contain 1–64 characters');
}

/**
 * Workspace-scoped tags used to label documents and templates.
 *
 * Covers the full Tag section of the API docs:
 *  - `GET    /accounts/{id}/tags`            → {@link list}
 *  - `POST   /accounts/{id}/tags`            → {@link create}
 *  - `PUT    /accounts/{id}/tags/{tag_id}`   → {@link update}
 *  - `DELETE /accounts/{id}/tags/{tag_id}`   → {@link delete}
 *
 * Document-level attach/detach lives on {@link DocumentResource} (`listTags`,
 * `replaceTags`, `addTags`, `detachTag`).
 */
export class TagResource extends BaseResource {
	/** Fetch one page of the workspace's tags: 20 by default, at most 50, ordered by name. */
	async list(params: ITagListParams = {}, accountId?: string): Promise<ITag[]> {
		const id = this.accountId(accountId);
		requireSort(params.sort, [
			'name',
			'-name',
			'created_at',
			'-created_at',
			'updated_at',
			'-updated_at',
		]);
		return this.call('Failed to list tags', () =>
			this.http.get(`/accounts/${id}/tags`, {
				params: cleanParams({ ...params }),
			}),
		);
	}

	/** Create a tag. Throws `ApiError` (409) if the name already exists (case-insensitive). */
	async create(
		payload: ICreateTagPayload,
		accountId?: string,
		options: ICreationOptions = {},
	): Promise<ITag> {
		validateTagName(payload.name);
		const headers = idempotencyHeaders(options.idempotencyKey);
		const id = this.accountId(accountId);
		return this.call('Failed to create tag', () =>
			this.http.post(`/accounts/${id}/tags`, stripEmpty({ ...payload }), { headers }),
		);
	}

	/**
	 * Update a tag's name and/or color. Omit a field to leave it unchanged;
	 * pass `color: null` to clear the color. Throws `ApiError` (409) if another
	 * tag already uses the new name.
	 */
	async update(tagId: string, payload: IUpdateTagPayload, accountId?: string): Promise<ITag> {
		const id = this.accountId(accountId);
		const tid = this.requireId(tagId, 'Tag ID');
		// Don't strip `color: null` — null is the documented "clear color" signal.
		const body: Record<string, unknown> = {};
		if (payload.name !== undefined) {
			validateTagName(payload.name);
			body.name = payload.name;
		}
		if ('color' in payload) body.color = payload.color;
		return this.call('Failed to update tag', () =>
			this.http.put(`/accounts/${id}/tags/${tid}`, body),
		);
	}

	/**
	 * Delete a tag. By default fails with `ApiError` (409) if the tag is still
	 * attached to anything; pass `{ force: true }` to detach everywhere first.
	 */
	async delete(
		tagId: string,
		options: { force?: boolean; accountId?: string } = {},
	): Promise<IDeleteTagResponse> {
		const id = this.accountId(options.accountId);
		const tid = this.requireId(tagId, 'Tag ID');
		validateOptionalBoolean(options.force, 'force');
		const params = options.force ? { force: 'true' } : undefined;
		return this.call('Failed to delete tag', () =>
			this.http.delete(`/accounts/${id}/tags/${tid}`, { params }),
		);
	}
}
