import { ValidationError } from '../errors.js';
import type {
	ICreateTeamPayload,
	ICreationOptions,
	ITeam,
	ITeamCredentialReach,
	IUpdateTeamCredentialsPayload,
} from '../types.js';
import { idempotencyHeaders } from '../utils.js';
import { BaseResource } from './base.js';

function validateTeam(payload: Partial<ICreateTeamPayload>, create = false) {
	if (!payload || (payload.name === undefined && payload.visibility === undefined))
		throw new ValidationError('Provide a team name or visibility');
	if (
		(create || payload.name !== undefined) &&
		(typeof payload.name !== 'string' || !payload.name.trim() || [...payload.name].length > 64)
	)
		throw new ValidationError('Team name must contain 1–64 characters');
	if (
		payload.visibility !== undefined &&
		!(create && payload.visibility === null) &&
		payload.visibility !== 'team' &&
		payload.visibility !== 'sender'
	)
		throw new ValidationError('Visibility must be team or sender');
}

export class TeamResource extends BaseResource {
	async list(accountId?: string): Promise<ITeam[]> {
		const id = this.accountId(accountId);
		return this.call('Failed to list teams', () => this.http.get(`/accounts/${id}/teams`));
	}

	async create(
		payload: ICreateTeamPayload,
		accountId?: string,
		options: ICreationOptions = {},
	): Promise<ITeam> {
		const id = this.accountId(accountId);
		const headers = idempotencyHeaders(options.idempotencyKey);
		validateTeam(payload, true);
		return this.call('Failed to create team', () =>
			this.http.post(`/accounts/${id}/teams`, payload, { headers }),
		);
	}

	async update(
		teamId: string,
		payload: Partial<ICreateTeamPayload>,
		accountId?: string,
	): Promise<ITeam> {
		const id = this.accountId(accountId);
		const team = this.requireId(teamId, 'Team ID');
		validateTeam(payload);
		return this.call('Failed to update team', () =>
			this.http.put(`/accounts/${id}/teams/${team}`, payload),
		);
	}

	/** Omit the destination to refuse nonempty teams. Null moves contents to the whole workspace. */
	async delete(
		teamId: string,
		options: { teamId?: string | null; accountId?: string } = {},
	): Promise<{ deleted: boolean }> {
		const id = this.accountId(options.accountId);
		const team = this.requireId(teamId, 'Team ID');
		const destination = options.teamId;
		const params =
			destination === undefined
				? undefined
				: {
						team_id: destination === null ? '' : this.requireId(destination, 'Destination team ID'),
					};
		return this.call('Failed to delete team', () =>
			this.http.delete(`/accounts/${id}/teams/${team}`, { params }),
		);
	}

	async move(
		teamId: string,
		destination: string | null,
		accountId?: string,
	): Promise<{ documents: number; envelopes: number; templates: number }> {
		const id = this.accountId(accountId);
		const team = this.requireId(teamId, 'Team ID');
		const team_id =
			destination === null ? null : this.requireId(destination, 'Destination team ID');
		return this.call('Failed to move team contents', () =>
			this.http.put(`/accounts/${id}/teams/${team}/move`, { team_id }),
		);
	}

	async addMembers(
		teamId: string,
		userIds: string[],
		accountId?: string,
	): Promise<{ team: ITeam; credentials: ITeamCredentialReach[] }> {
		const id = this.accountId(accountId);
		const team = this.requireId(teamId, 'Team ID');
		if (!Array.isArray(userIds) || !userIds.length)
			throw new ValidationError('Provide at least one member ID');
		for (const user of userIds) this.requireId(user, 'Member ID');
		return this.call('Failed to add team members', () =>
			this.http.post(`/accounts/${id}/teams/${team}/members`, { user_ids: userIds }),
		);
	}

	async removeMember(teamId: string, userId: string, accountId?: string): Promise<ITeam> {
		const id = this.accountId(accountId);
		const team = this.requireId(teamId, 'Team ID');
		const user = this.requireId(userId, 'Member ID');
		return this.call('Failed to remove team member', () =>
			this.http.delete(`/accounts/${id}/teams/${team}/members/${user}`),
		);
	}

	/** Visibility settings only. No secret values are returned. */
	async getMemberCredentials(userId: string, accountId?: string): Promise<ITeamCredentialReach> {
		const id = this.accountId(accountId);
		const user = this.requireId(userId, 'Member ID');
		return this.call('Failed to read member access', () =>
			this.http.get(`/accounts/${id}/members/${user}/credentials`),
		);
	}

	async updateMemberCredentials(
		userId: string,
		payload: IUpdateTeamCredentialsPayload,
		accountId?: string,
	): Promise<ITeamCredentialReach> {
		const id = this.accountId(accountId);
		const user = this.requireId(userId, 'Member ID');
		if (
			!payload ||
			typeof payload !== 'object' ||
			Array.isArray(payload) ||
			Object.keys(payload).some((k) => k !== 'api_key' && k !== 'oauth_grants')
		)
			throw new ValidationError('Provide api_key and/or oauth_grants');
		const { api_key, oauth_grants } = payload;
		if (api_key !== undefined && typeof api_key !== 'boolean')
			throw new ValidationError('api_key must be a boolean');
		if (
			oauth_grants !== undefined &&
			(!oauth_grants ||
				typeof oauth_grants !== 'object' ||
				Array.isArray(oauth_grants) ||
				Object.entries(oauth_grants).some(([grant, v]) => !grant.trim() || typeof v !== 'boolean'))
		)
			throw new ValidationError('oauth_grants must map grant IDs to booleans');
		if (api_key === undefined && !Object.keys(oauth_grants ?? {}).length)
			throw new ValidationError('Provide at least one access setting');
		return this.call('Failed to update member access', () =>
			this.http.put(`/accounts/${id}/members/${user}/credentials`, payload),
		);
	}
}
