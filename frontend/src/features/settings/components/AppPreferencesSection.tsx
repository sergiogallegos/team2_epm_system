import { ReactNode } from 'react';
import { useAction } from '../../../hooks/useAction';
import { useAccount } from '../hooks/useAccount';
import { Theme } from '../../../types/models';
import { THEME_OPTIONS, applyTheme } from '../../../utils/theme';
import { Icon } from '../../../components/common/Icon';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { Select } from '../../../components/common/Select';
import { StatusMessage } from '../../../components/common/StatusMessage';
import { SettingsHeading } from './SettingsHeading';
import { ThemeChoice } from './ThemeChoice';

const CARD_CLASS = 'rounded-card border border-line bg-card px-6 py-5';

/** Decision 45: only English exists for now, so the choice is shown but fixed. */
function LanguageCard(): ReactNode {
	return (
		<section className={CARD_CLASS}>
			<h3 className="font-bold">Language</h3>
			<p className="mb-3 text-caption text-muted">
				Interface language. Project content is not translated. More languages are planned.
			</p>
			<span className="flex w-48 items-center gap-2">
				<Icon name="globe" size={16} />
				<Select aria-label="Interface language" value="en" disabled onChange={() => undefined}>
					<option value="en">English</option>
				</Select>
			</span>
		</section>
	);
}

interface ThemeCardProps {
	selected: Theme;
	error: string;
	onChoose: (theme: Theme) => void;
}

function ThemeCard({ selected, error, onChoose }: ThemeCardProps): ReactNode {
	return (
		<section className={CARD_CLASS}>
			<h3 className="font-bold">Theme</h3>
			<p className="mb-3 text-caption text-muted">
				Pick the canvas color. The change applies immediately.
			</p>
			<div
				role="radiogroup"
				aria-label="Theme"
				className="grid grid-cols-5 gap-3 max-lg:grid-cols-3 max-md:grid-cols-2"
			>
				{THEME_OPTIONS.map((option) => (
					<ThemeChoice
						key={option.theme}
						option={option}
						isSelected={selected === option.theme}
						onSelect={() => onChoose(option.theme)}
					/>
				))}
			</div>
			{error && <ErrorMessage>{error}</ErrorMessage>}
		</section>
	);
}

/** Your account's display preferences; the theme follows you to any browser (decision 45). */
export function AppPreferencesSection(): ReactNode {
	const { account, error, onSave } = useAccount();
	const action = useAction();

	if (error) return <ErrorMessage>{error}</ErrorMessage>;
	if (!account) return <StatusMessage>Loading your preferences…</StatusMessage>;

	// The page changes at once; a failed save puts the saved theme back.
	const choose = (theme: Theme): void => {
		applyTheme(theme);
		void action.run(() =>
			onSave({ theme }).catch((failure: unknown) => {
				applyTheme(account.theme);
				throw failure;
			}),
		);
	};

	return (
		<div className="flex flex-col gap-5">
			<SettingsHeading title="Preferences" text="Language and display preferences." />
			<LanguageCard />
			<ThemeCard selected={account.theme} error={action.error} onChoose={choose} />
		</div>
	);
}
