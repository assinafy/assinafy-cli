import path from 'node:path';
import { Command, Option } from '@commander-js/extra-typings';
import type { IDocumentStatsParams, IUpdateWorkspacePayload } from '../api';
import { DOCUMENT_RETENTION_PERIODS } from '../api';
import { readBinary, saveDownload } from '../lib/files';
import { parseJsonObject } from '../lib/json';
import { addDownloadOptions, addPaginationOptions, idempotencyKeyOption } from '../lib/options';
import { printData, printPaginatedData, printSuccess } from '../lib/output';
import { listParams } from '../lib/pagination';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { renderDocumentStats, renderKeyValue, renderTable } from '../lib/table';

const createCommand = new Command('create')
	.description('Create a workspace (account)')
	.requiredOption('--name <name>', 'Workspace name')
	.addOption(
		new Option('--notification-sender <type>', 'Notification sender: User or Account').choices([
			'User',
			'Account',
		] as const),
	)
	.option('--primary-color <hex>', 'Primary brand color')
	.option('--secondary-color <hex>', 'Secondary brand color')
	.addOption(idempotencyKeyOption())
	.action(async (opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const workspace = await withSpinner('Creating workspace', config, () =>
				client.workspaces.create(
					{
						name: opts.name,
						notification_sender_type: opts.notificationSender,
						primary_color: opts.primaryColor,
						secondary_color: opts.secondaryColor,
					},
					{ idempotencyKey: opts.idempotencyKey },
				),
			);
			printSuccess(`Created workspace ${workspace.id}`, config);
			printData(workspace, config, (w) => renderKeyValue({ id: w.id, name: w.name }));
		});
	});

const listCommand = new Command('list')
	.description('List workspaces you can access')
	.action(async (_opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const result = await withSpinner('Fetching workspaces', config, () =>
				client.workspaces.list(),
			);
			printPaginatedData(result, config, (rows) =>
				renderTable(rows, [
					{ header: 'ID', value: (r) => r.id },
					{ header: 'NAME', value: (r) => r.name },
					{ header: 'ROLES', value: (r) => r.roles },
					{ header: 'CREATED', value: (r) => r.created_at },
				]),
			);
		});
	});

const getCommand = new Command('get')
	.description('Show a workspace by ID')
	.argument('<id>', 'Account/workspace ID')
	.addOption(
		new Option('--expand <relation>', 'Include signing feature flags').choices([
			'signing_features',
		] as const),
	)
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const workspace = await withSpinner('Fetching workspace', config, () =>
				client.workspaces.get(id, { expand: opts.expand }),
			);
			printData(workspace, config, (w) => renderKeyValue(w as unknown as Record<string, unknown>));
		});
	});

const updateCommand = new Command('update')
	.description('Update a workspace')
	.addOption(
		new Option('--require-mfa <boolean>', 'Require two-factor login for workspace members').choices(
			['true', 'false'],
		),
	)
	.argument('<id>', 'Account/workspace ID')
	.option('--name <name>', 'New name')
	.addOption(
		new Option('--notification-sender <type>', 'Notification sender: User or Account').choices([
			'User',
			'Account',
		] as const),
	)
	.option('--primary-color <hex>', 'Primary brand color (pass empty to clear)')
	.option('--secondary-color <hex>', 'Secondary brand color (pass empty to clear)')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const payload: IUpdateWorkspacePayload = {};
			if (opts.requireMfa !== undefined) payload.require_mfa = opts.requireMfa === 'true';
			if (opts.name) payload.name = opts.name;
			if (opts.notificationSender) payload.notification_sender_type = opts.notificationSender;
			if (opts.primaryColor !== undefined) payload.primary_color = opts.primaryColor || null;
			if (opts.secondaryColor !== undefined) payload.secondary_color = opts.secondaryColor || null;
			const workspace = await withSpinner('Updating workspace', config, () =>
				client.workspaces.update(id, payload),
			);
			printSuccess(`Updated workspace ${workspace.id}`, config);
			printData(workspace, config, (w) => renderKeyValue({ id: w.id, name: w.name }));
		});
	});

const themeCommand = new Command('theme')
	.description('Show public branding for a workspace')
	.argument('<id>', 'Account/workspace ID')
	.action(async (id, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const theme = await withSpinner('Fetching workspace theme', config, () =>
				client.workspaces.getTheme(id),
			);
			printData(theme, config, (value) =>
				renderKeyValue(value as unknown as Record<string, unknown>),
			);
		});
	});

const statsCommand = new Command('stats')
	.description('Show document KPIs for a workspace')
	.argument('<id>', 'Account/workspace ID')
	.addOption(
		new Option('--granularity <value>', 'monthly or daily')
			.choices(['monthly', 'daily'] as const)
			.default('monthly'),
	)
	.option('--month <yyyy-mm>', 'Month required for daily granularity')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const params: IDocumentStatsParams = {
				granularity: opts.granularity,
				month: opts.month,
			};
			const rows = await withSpinner('Fetching workspace statistics', config, () =>
				client.workspaces.stats(id, params),
			);
			printData(rows, config, renderDocumentStats);
		});
	});

const logoDownloadCommand = addDownloadOptions(
	new Command('download')
		.description('Download the workspace logo')
		.argument('<id>', 'Account/workspace ID'),
).action(async (id, opts, command) => {
	await runWithClient(command, async ({ client, config }) => {
		await saveDownload(config, {
			message: 'Downloading workspace logo',
			download: () => client.workspaces.downloadLogo(id),
			output: opts.output,
			defaultName: `${id}-logo.png`,
			force: opts.force,
		});
	});
});

const logoUploadCommand = new Command('upload')
	.description('Upload or replace the workspace logo')
	.argument('<id>', 'Account/workspace ID')
	.argument('<file>', 'Logo image path')
	.option('--content-type <mime>', 'Image MIME type (inferred from extension)')
	.action(async (id, file, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			await withSpinner('Uploading workspace logo', config, () =>
				client.workspaces.uploadLogo(id, readBinary(file), {
					fileName: path.basename(file),
					contentType: opts.contentType ?? logoContentType(file),
				}),
			);
			printSuccess(`Uploaded workspace logo for ${id}`, config);
			printData({ uploaded: true, account_id: id }, config);
		});
	});

const logoDeleteCommand = new Command('delete')
	.alias('rm')
	.description('Delete the workspace logo')
	.argument('<id>', 'Account/workspace ID')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			if (!(await confirmDestructive(`Delete the logo for workspace ${id}?`, Boolean(opts.yes)))) {
				return;
			}
			await withSpinner('Deleting workspace logo', config, () => client.workspaces.deleteLogo(id));
			printSuccess(`Deleted workspace logo for ${id}`, config);
			printData({ deleted: true, account_id: id }, config);
		});
	});

const logoCommand = new Command('logo')
	.description('Manage a workspace logo')
	.addCommand(logoDownloadCommand)
	.addCommand(logoUploadCommand)
	.addCommand(logoDeleteCommand);

const deleteCommand = new Command('delete')
	.alias('rm')
	.description('Delete a workspace')
	.argument('<id>', 'Account/workspace ID')
	.option('--force', 'Cancel an active paid subscription automatically and delete anyway')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			if (!(await confirmDestructive(`Delete workspace ${id}?`, Boolean(opts.yes)))) return;
			await withSpinner('Deleting workspace', config, () =>
				client.workspaces.delete(id, { force: opts.force }),
			);
			printSuccess(`Deleted workspace ${id}`, config);
			printData({ deleted: id }, config);
		});
	});

const usageCommand = new Command('usage')
	.description('Read plan allowances and balances')
	.argument('<id>', 'Account/workspace ID')
	.action(async (id, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			printData(await client.workspaces.usage(id), config);
		});
	});

const retentionCommand = new Command('retention')
	.description('Manage document retention (workspace owners only)')
	.addCommand(
		new Command('get')
			.description('Read the retention period')
			.argument('<id>', 'Workspace ID')
			.action(async (id, _, command) => {
				await runWithClient(command, async ({ client, config }) =>
					printData(await client.workspaces.getDocumentRetention(id), config),
				);
			}),
	)
	.addCommand(
		new Command('set')
			.description(
				'Set retention for all finished documents, including existing ones. Off leaves hidden files scheduled for erasure.',
			)
			.argument('<id>', 'Workspace ID')
			.addOption(
				new Option('--period <period>', 'Retention in months or off')
					.choices([...DOCUMENT_RETENTION_PERIODS, 'off'] as const)
					.makeOptionMandatory(),
			)
			.option('-y, --yes', 'Skip confirmation')
			.action(async (id, opts, command) => {
				await runWithClient(command, async ({ client, config }) => {
					const period = opts.period === 'off' ? null : opts.period;
					const message =
						period === null
							? 'Disable future hiding? Hidden documents remain scheduled for erasure.'
							: `Apply ${period} to all finished documents in ${id}? Eligible documents will be hidden and permanently erased 30 days later.`;
					if (!(await confirmDestructive(message, Boolean(opts.yes)))) return;
					printData(await client.workspaces.setDocumentRetention(id, period), config);
				});
			}),
	)
	.addCommand(
		addPaginationOptions(
			new Command('hidden')
				.description('List hidden documents awaiting erasure')
				.argument('<id>', 'Workspace ID'),
		).action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				const result = await client.workspaces.listHiddenDocuments(id, listParams(opts));
				printPaginatedData(result, config, (rows) =>
					renderTable(rows, [
						{ header: 'ID', value: (r) => r.id },
						{ header: 'NAME', value: (r) => r.name },
						{ header: 'HIDDEN', value: (r) => r.hidden_on },
						{ header: 'ERASES', value: (r) => r.erases_on },
					]),
				);
			});
		}),
	)
	.addCommand(
		new Command('restore')
			.description('Restore a hidden document and keep it permanently')
			.argument('<id>', 'Workspace ID')
			.argument('<documentId>', 'Document ID')
			.option('-y, --yes', 'Skip confirmation')
			.action(async (id, documentId, opts, command) => {
				await runWithClient(command, async ({ client, config }) => {
					if (
						!(await confirmDestructive(
							`Restore ${documentId} and exclude it from retention?`,
							Boolean(opts.yes),
						))
					)
						return;
					printData(await client.workspaces.restoreDocument(id, documentId), config);
				});
			}),
	);

const policyCommand = new Command('notification-policy')
	.description('Workspace-wide notification rules')
	.addCommand(
		new Command('get')
			.description('Read the policy')
			.argument('<id>', 'Account/workspace ID')
			.action(async (id, _opts, command) => {
				await runWithClient(command, async ({ client, config }) => {
					printData(await client.workspaces.getNotificationPolicy(id), config);
				});
			}),
	)
	.addCommand(
		new Command('update')
			.description('Merge policy fields (workspace owners only)')
			.argument('<id>', 'Account/workspace ID')
			.requiredOption('--data <json>', 'Partial JSON: events and/or owners_receive_all')
			.action(async (id, opts, command) => {
				await runWithClient(command, async ({ client, config }) => {
					printData(
						await client.workspaces.updateNotificationPolicy(
							id,
							parseJsonObject(
								opts.data,
								'--data',
							) as import('../api').IUpdateNotificationPolicyPayload,
						),
						config,
					);
				});
			}),
	);

const customerCommand = new Command('customer')
	.description('Read workspace identity (owner only)')
	.argument('<id>', 'Workspace ID')
	.action(async (id, _, command) => {
		await runWithClient(command, async ({ client, config }) =>
			printData(await client.workspaces.getCustomer(id), config),
		);
	});
const updateCustomerCommand = new Command('update-customer')
	.description('Create or update workspace identity (owner only)')
	.argument('<id>', 'Workspace ID')
	.requiredOption('--data <json>', 'Identity fields and optional address object')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) =>
			printData(
				await client.workspaces.updateCustomer(id, parseJsonObject(opts.data, '--data')!),
				config,
			),
		);
	});

export const workspacesCommand = new Command('workspaces')
	.addCommand(usageCommand)
	.addCommand(policyCommand)
	.addCommand(retentionCommand)
	.alias('accounts')
	.description('Manage workspaces (accounts)')
	.addCommand(customerCommand)
	.addCommand(updateCustomerCommand)
	.addCommand(createCommand)
	.addCommand(listCommand)
	.addCommand(getCommand)
	.addCommand(themeCommand)
	.addCommand(statsCommand)
	.addCommand(logoCommand)
	.addCommand(updateCommand)
	.addCommand(deleteCommand);

function logoContentType(file: string): string {
	return (
		{
			'.gif': 'image/gif',
			'.jpg': 'image/jpeg',
			'.jpeg': 'image/jpeg',
			'.webp': 'image/webp',
		}[path.extname(file).toLowerCase()] ?? 'image/png'
	);
}
