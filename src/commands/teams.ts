import { Command, Option } from '@commander-js/extra-typings';
import { CliError } from '../lib/errors';
import { parseJsonObject, splitList } from '../lib/json';
import { idempotencyKeyOption } from '../lib/options';
import { printData } from '../lib/output';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient } from '../lib/run';

export const teamsCommand = new Command('teams').description(
	'Manage workspace teams, membership and visibility',
);

teamsCommand.addCommand(
	new Command('list').description('List workspace teams by name').action(async (_, command) => {
		await runWithClient(command, async ({ client, config }) =>
			printData(await client.teams.list(), config),
		);
	}),
);

const visibility = () =>
	new Option('--visibility <scope>', 'Who can see team documents besides owners').choices([
		'team',
		'sender',
	] as const);
teamsCommand.addCommand(
	new Command('create')
		.description('Create a team')
		.requiredOption('--name <name>', 'Team name (up to 64 characters)')
		.addOption(visibility())
		.addOption(idempotencyKeyOption())
		.action(async (opts, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(
					await client.teams.create({ name: opts.name, visibility: opts.visibility }, undefined, {
						idempotencyKey: opts.idempotencyKey,
					}),
					config,
				),
			);
		}),
);

teamsCommand.addCommand(
	new Command('update')
		.description('Rename a team or change its visibility')
		.argument('<teamId>')
		.option('--name <name>', 'New team name')
		.addOption(visibility())
		.action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(
					await client.teams.update(id, { name: opts.name, visibility: opts.visibility }),
					config,
				),
			);
		}),
);

function destinationOptions(name: string, description: string) {
	return new Command(name)
		.description(description)
		.argument('<id>')
		.addOption(new Option('--team-id <id>', 'Destination team').conflicts('unfile'))
		.addOption(
			new Option('--unfile', 'Make items visible to the entire workspace').conflicts('teamId'),
		)
		.option('-y, --yes', 'Skip confirmation');
}

function destination(opts: { teamId?: string; unfile?: boolean }) {
	if (opts.unfile) return null;
	if (!opts.teamId) throw new CliError('Provide --team-id or --unfile.');
	return opts.teamId;
}

export function setTeamCommand(resource: 'documents' | 'envelopes' | 'templates') {
	return destinationOptions(
		'set-team',
		'Move to a team or make visible to the entire workspace',
	).action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const team = destination(opts);
			if (
				!(await confirmDestructive(
					`Change visibility of ${resource} item ${id}?`,
					Boolean(opts.yes),
				))
			)
				return;
			printData(await client[resource].setTeam(id, team), config);
		});
	});
}

teamsCommand.addCommand(
	destinationOptions('move', 'Move all documents, envelopes and templates out of a team').action(
		async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				const team = destination(opts);
				if (!(await confirmDestructive(`Move all contents of team ${id}?`, Boolean(opts.yes))))
					return;
				printData(await client.teams.move(id, team), config);
			});
		},
	),
);

teamsCommand.addCommand(
	destinationOptions('delete', 'Delete an empty team or explicitly move its contents first').action(
		async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				if (!(await confirmDestructive(`Delete team ${id}?`, Boolean(opts.yes)))) return;
				printData(
					await client.teams.delete(id, { teamId: opts.unfile ? null : opts.teamId }),
					config,
				);
			});
		},
	),
);

teamsCommand.addCommand(
	new Command('add-members')
		.description('Add workspace members to a team')
		.argument('<teamId>')
		.requiredOption('--user-ids <csv>', 'Workspace member IDs')
		.action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(await client.teams.addMembers(id, splitList(opts.userIds) ?? []), config),
			);
		}),
);

teamsCommand.addCommand(
	new Command('remove-member')
		.description('Remove a team member')
		.argument('<teamId>')
		.argument('<userId>')
		.option('-y, --yes', 'Skip confirmation')
		.action(async (id, user, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				if (
					!(await confirmDestructive(`Remove member ${user} from team ${id}?`, Boolean(opts.yes)))
				)
					return;
				printData(await client.teams.removeMember(id, user), config);
			});
		}),
);

teamsCommand.addCommand(
	new Command('credentials')
		.description('Show which member credentials can see every team')
		.argument('<userId>')
		.action(async (user, _, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(await client.teams.getMemberCredentials(user), config),
			);
		}),
);

teamsCommand.addCommand(
	new Command('set-credentials')
		.description('Set workspace-wide visibility for member credentials')
		.argument('<userId>')
		.requiredOption(
			'--data <json>',
			'Boolean api_key and/or oauth_grants map of grant IDs to booleans',
		)
		.option('-y, --yes', 'Skip confirmation')
		.action(async (user, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				const payload = parseJsonObject(opts.data, '--data')!;
				if (
					!(await confirmDestructive(
						`Change credential visibility for member ${user}?`,
						Boolean(opts.yes),
					))
				)
					return;
				printData(await client.teams.updateMemberCredentials(user, payload), config);
			});
		}),
);
