import type {
	ITemplateDetailsResponse,
	ITemplateListItem,
	ITemplateListParams,
	ITemplateListResponse,
} from '../types.js';
import { cleanParams, requireSort } from '../utils.js';
import { BaseResource } from './base.js';

export class TemplateResource extends BaseResource {
	/** List templates for the workspace. */
	async list(params: ITemplateListParams = {}, accountId?: string): Promise<ITemplateListResponse> {
		const id = this.accountId(accountId);
		requireSort(params.sort, ['name', '-name', 'updated_at', '-updated_at']);
		return this.callList<ITemplateListItem>('Failed to list templates', () =>
			this.http.get(`/accounts/${id}/templates`, {
				params: cleanParams({ ...params }),
			}),
		);
	}

	async setTeam(
		templateId: string,
		teamId: string | null,
		accountId?: string,
	): Promise<ITemplateListItem> {
		const id = this.accountId(accountId);
		const tid = this.requireId(templateId, 'Template ID');
		const team_id = teamId === null ? null : this.requireId(teamId, 'Team ID');
		return this.call('Failed to move template', () =>
			this.http.put(`/accounts/${id}/templates/${tid}/team`, { team_id }),
		);
	}

	/** Get a template by ID. */
	async get(templateId: string, accountId?: string): Promise<ITemplateDetailsResponse> {
		const id = this.accountId(accountId);
		const tmplId = this.requireId(templateId, 'Template ID');
		return this.call('Failed to fetch template', () =>
			this.http.get(`/accounts/${id}/templates/${tmplId}`),
		);
	}

	/**
	 * `GET /accounts/{id}/templates/{template_id}/pages/{page_id}/download` —
	 * download a template page as a JPEG (used by template editors to render
	 * thumbnails on the client).
	 */
	async downloadPage(templateId: string, pageId: string, accountId?: string): Promise<Buffer> {
		const id = this.accountId(accountId);
		const tmplId = this.requireId(templateId, 'Template ID');
		const pid = this.requireId(pageId, 'Page ID');
		return this.callBinary('Failed to download template page', () =>
			this.http.get<ArrayBuffer>(`/accounts/${id}/templates/${tmplId}/pages/${pid}/download`, {
				responseType: 'arraybuffer',
			}),
		);
	}
}
