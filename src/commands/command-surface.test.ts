import { describe, expect, it } from 'vitest';
import { assignmentsCommand } from './assignments';
import { authCommand } from './auth';
import { documentsCommand } from './documents';
import { fieldsCommand } from './fields';
import { sendCommand } from './send';
import { signerCommand } from './signer';
import { signersCommand } from './signers';
import { tagsCommand } from './tags';
import { teamsCommand } from './teams';
import { templatesCommand } from './templates';
import { usersCommand } from './users';
import { workspacesCommand } from './workspaces';

interface CommandTree {
	readonly commands: readonly {
		name(): string;
		readonly options: readonly { long?: string }[];
	}[];
}

function hasOption(parent: CommandTree, commandName: string, longFlag: string): boolean {
	return Boolean(
		parent.commands
			.find((command) => command.name() === commandName)
			?.options.some((option) => option.long === longFlag),
	);
}

function optionConflicts(parent: CommandTree, commandName: string, longFlag: string): string[] {
	const option = parent.commands
		.find((command) => command.name() === commandName)
		?.options.find((candidate) => candidate.long === longFlag) as
		| { conflictsWith?: string[] }
		| undefined;
	return option?.conflictsWith ?? [];
}

describe('download command safety', () => {
	it('exposes --force only as an explicit overwrite opt-in', () => {
		expect(hasOption(documentsCommand, 'download', '--force')).toBe(true);
		expect(hasOption(documentsCommand, 'thumbnail', '--force')).toBe(true);
		expect(hasOption(documentsCommand, 'download-page', '--force')).toBe(true);
		expect(hasOption(signerCommand, 'download', '--force')).toBe(true);
		expect(hasOption(signerCommand, 'download-signature', '--force')).toBe(true);
		expect(hasOption(templatesCommand, 'download-page', '--force')).toBe(true);
	});
});

describe('signer command coverage', () => {
	it('exposes signer document search', () => {
		expect(signerCommand.commands.some((command) => command.name() === 'search')).toBe(true);
	});

	it('can explicitly enable or disable signature reuse', () => {
		expect(hasOption(signerCommand, 'upload-signature', '--reuse')).toBe(true);
		expect(hasOption(signerCommand, 'upload-signature', '--no-reuse')).toBe(true);
	});

	it('exposes automatic reminder opt-out', () => {
		expect(signerCommand.commands.some((command) => command.name() === 'stop-reminders')).toBe(
			true,
		);
	});
});

describe('current API command coverage', () => {
	it('supports the current and live-compatible public token payload flags', () => {
		expect(hasOption(documentsCommand, 'send-token', '--email')).toBe(true);
		expect(hasOption(documentsCommand, 'send-token', '--recipient')).toBe(true);
	});

	it('exposes account theme, stats, and logo operations', () => {
		expect(workspacesCommand.commands.some((command) => command.name() === 'theme')).toBe(true);
		expect(workspacesCommand.commands.some((command) => command.name() === 'stats')).toBe(true);
		const logo = workspacesCommand.commands.find((command) => command.name() === 'logo');
		expect(logo?.commands.map((command) => command.name())).toEqual([
			'download',
			'upload',
			'delete',
		]);
	});

	it('exposes user self, stats, preferences, and social-link operations', () => {
		expect(usersCommand.commands.map((command) => command.name())).toEqual([
			'self',
			'stats',
			'notification-preferences',
			'push-preferences',
		]);
		expect(authCommand.commands.some((command) => command.name() === 'link-social-login')).toBe(
			true,
		);
	});

	it('exposes document cancellation', () => {
		expect(documentsCommand.commands.some((command) => command.name() === 'cancel')).toBe(true);
	});

	it('exposes current reminder and atomic deletion controls', () => {
		expect(hasOption(documentsCommand, 'delete', '--unassigned-only')).toBe(true);
		expect(hasOption(assignmentsCommand, 'create', '--reminder')).toBe(true);
		expect(hasOption({ commands: [sendCommand] }, 'send', '--reminder')).toBe(true);
	});

	it('does not expose API-key creation', () => {
		const apiKeys = authCommand.commands.find((command) => command.name() === 'api-keys');
		expect(apiKeys?.commands.map((command) => command.name())).toEqual(['get', 'delete']);
	});
});

describe('creation and privacy options', () => {
	it.each([
		['documents upload', documentsCommand, 'upload'],
		['documents create-from-template', documentsCommand, 'create-from-template'],
		['assignments create', assignmentsCommand, 'create'],
		['fields create', fieldsCommand, 'create'],
		['signers create', signersCommand, 'create'],
		['tags create', tagsCommand, 'create'],
		['teams create', teamsCommand, 'create'],
		['workspaces create', workspacesCommand, 'create'],
	] as [string, CommandTree, string][])('%s accepts a creation key', (_, parent, name) => {
		expect(hasOption(parent, name, '--idempotency-key')).toBe(true);
	});

	it.each([
		['send', { commands: [sendCommand] }, 'send'],
		['assignments create', assignmentsCommand, 'create'],
		['assignments estimate-cost', assignmentsCommand, 'estimate-cost'],
		['documents create-from-template', documentsCommand, 'create-from-template'],
		['documents estimate-template-cost', documentsCommand, 'estimate-template-cost'],
	] as [string, CommandTree, string][])('%s can hide the signers', (_, parent, name) => {
		expect(hasOption(parent, name, '--hide-signers')).toBe(true);
		expect(hasOption(parent, name, '--hide-signer-count')).toBe(true);
	});
});

describe('mutating option safety', () => {
	it('rejects ambiguous expiration and token-recipient options', () => {
		expect(optionConflicts({ commands: [sendCommand] }, 'send', '--signer')).toContain('signers');
		expect(optionConflicts({ commands: [sendCommand] }, 'send', '--signers')).toContain('signer');
		for (const command of ['create', 'estimate-cost']) {
			expect(optionConflicts(assignmentsCommand, command, '--signer-ids')).toContain('signers');
			expect(optionConflicts(assignmentsCommand, command, '--signers')).toContain('signerIds');
		}
		expect(optionConflicts(assignmentsCommand, 'reset-expiration', '--expires-at')).toContain(
			'clear',
		);
		expect(optionConflicts(assignmentsCommand, 'reset-expiration', '--clear')).toContain(
			'expiresAt',
		);
		expect(optionConflicts(documentsCommand, 'send-token', '--email')).toEqual(['recipient']);
		expect(optionConflicts(documentsCommand, 'send-token', '--recipient')).toContain('email');
	});

	it('rejects contradictory field and tag updates', () => {
		expect(optionConflicts(fieldsCommand, 'update', '--required')).toContain('optional');
		expect(optionConflicts(fieldsCommand, 'update', '--active')).toContain('inactive');
		expect(optionConflicts(fieldsCommand, 'update', '--regex')).toContain('clearRegex');
		expect(optionConflicts(tagsCommand, 'update', '--color')).toContain('clearColor');
	});
});
