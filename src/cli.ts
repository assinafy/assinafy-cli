import { Command } from '@commander-js/extra-typings';
import pc from 'picocolors';
import { assignmentsCommand } from './commands/assignments';
import { authCommand } from './commands/auth';
import { configCommand } from './commands/config/index';
import { contractsCommand } from './commands/contracts';
import { docsCommand } from './commands/docs';
import { documentsCommand } from './commands/documents';
import { embedCommand } from './commands/embed';
import { envelopesCommand } from './commands/envelopes';
import { fieldsCommand } from './commands/fields';
import { loginCommand } from './commands/login';
import { logoutCommand } from './commands/logout';
import { oauthCommand } from './commands/oauth';
import { scheduledSendsCommand } from './commands/scheduled-sends';
import { sendCommand } from './commands/send';
import { signerCommand } from './commands/signer';
import { signersCommand } from './commands/signers';
import { tagsCommand } from './commands/tags';
import { teamsCommand } from './commands/teams';
import { templatesCommand } from './commands/templates';
import { usersCommand } from './commands/users';
import { webhooksCommand } from './commands/webhooks';
import { whoamiCommand } from './commands/whoami';
import { workspacesCommand } from './commands/workspaces';
import { setupCliExitHandler } from './lib/cli-exit';
import { sanitizeTerminalText } from './lib/terminal';
import { PACKAGE_NAME, VERSION } from './lib/version';

setupCliExitHandler();

// An exported but empty variable, as in .env.example, means "not set".
for (const [name, value] of Object.entries(process.env)) {
	if (name.startsWith('ASSINAFY_') && value === '') delete process.env[name];
}

const program = new Command()
	.name('assinafy')
	.description('Assinafy CLI — the command-line interface for the Assinafy digital-signature API')
	.configureHelp({ showGlobalOptions: true, styleTitle: (s) => pc.gray(s) })
	.configureOutput({
		writeErr: (str) =>
			process.stderr.write(
				str
					.split('\n')
					.map(sanitizeTerminalText)
					.join('\n')
					.replace(/^error:/, () => pc.red('error:')),
			),
	})
	.version(`${PACKAGE_NAME} v${VERSION}`, '-v, --version', 'Output the current version')
	.option('--api-key <key>', 'API key (overrides env/config)')
	.option('--token <token>', 'OAuth access token or user JWT (overrides env/config)')
	.option('--account-id <id>', 'Default account/workspace ID (overrides env/config)')
	.option('--base-url <url>', 'API base URL (overrides env/config)')
	.option('-p, --profile <name>', 'Config profile to use (overrides ASSINAFY_PROFILE)')
	.option('--json', 'Output machine-readable JSON')
	.option('-q, --quiet', 'Suppress spinners and status messages')
	.addHelpText(
		'after',
		`
${pc.gray('Examples:')}

  ${pc.blue('$ assinafy login')}                              Store an API key
  ${pc.blue('$ assinafy whoami')}                             Verify credentials
  ${pc.blue('$ assinafy documents upload contract.pdf')}      Upload a PDF
  ${pc.blue('$ assinafy send contract.pdf --signer "Ana <ana@example.com>"')}

${pc.gray('Sandbox:')} target it with ${pc.blue('--base-url https://sandbox.assinafy.com.br/v1')}
`,
	)
	// Headline workflow
	.addCommand(sendCommand)
	// Core resources
	.addCommand(documentsCommand)
	.addCommand(envelopesCommand)
	.addCommand(embedCommand)
	.addCommand(contractsCommand)
	.addCommand(signersCommand)
	.addCommand(assignmentsCommand)
	.addCommand(scheduledSendsCommand)
	.addCommand(templatesCommand)
	.addCommand(tagsCommand)
	.addCommand(teamsCommand)
	.addCommand(fieldsCommand)
	.addCommand(webhooksCommand)
	.addCommand(workspacesCommand)
	.addCommand(usersCommand)
	// Signer-side + auth
	.addCommand(signerCommand)
	.addCommand(authCommand)
	.addCommand(oauthCommand)
	// Account / meta
	.addCommand(loginCommand)
	.addCommand(logoutCommand)
	.addCommand(whoamiCommand)
	.addCommand(configCommand)
	.addCommand(docsCommand);

program.parseAsync().catch((err) => {
	process.stderr.write(
		`${pc.red('error:')} ${sanitizeTerminalText(err instanceof Error ? err.message : String(err))}\n`,
	);
	process.exit(1);
});
