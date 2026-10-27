import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pattern =
	/^(feat|fix|docs|test|refactor|chore|ci|build|style|perf)(\([a-z0-9-]+\))?!?: .+ \(#\d+\)$/;

const args = process.argv.slice(2);

const subjects =
	args.length === 1
		? [readFileSync(args[0], 'utf8').split('\n')[0]]
		: execFileSync('git', ['log', '--format=%s', '--no-merges', `${args[0]}..${args[1]}`], {
				encoding: 'utf8',
			})
				.trim()
				.split('\n');

const invalid = subjects.filter((subject) => subject && !pattern.test(subject));

if (invalid.length) {
	console.error(
		'Use type(scope): description (#issue-number). Invalid messages:\n' + invalid.join('\n'),
	);

	process.exitCode = 1;
}
