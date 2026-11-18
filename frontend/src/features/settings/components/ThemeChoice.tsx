import { ReactNode } from 'react';
import { Theme } from '../../../types/models';
import { ThemeOption, getThemeAttribute } from '../../../utils/theme';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';

const THEME_ICONS: Record<Theme, Parameters<typeof Icon>[0]['name']> = {
	WHITE: 'sun',
	BONE: 'circle',
	DARK: 'moon',
	DEEP_FOCUS: 'focus',
	SAGE: 'leaf',
};

/** The preview carries its own data-theme, so it shows that theme's real colors in any theme. */
function ThemePreview({ theme }: { theme: Theme }): ReactNode {
	return (
		<span
			data-theme={getThemeAttribute(theme)}
			className="grid h-20 place-items-center rounded-input border border-line bg-linear-to-br from-card from-50% to-canvas to-50% text-ink"
		>
			<Icon name={THEME_ICONS[theme]} size={22} />
		</span>
	);
}

interface ThemeChoiceProps {
	option: ThemeOption;
	isSelected: boolean;
	onSelect: () => void;
}

export function ThemeChoice({ option, isSelected, onSelect }: ThemeChoiceProps): ReactNode {
	return (
		<button
			type="button"
			role="radio"
			aria-checked={isSelected}
			className={cx(
				'flex flex-col gap-3 rounded-card border p-4 text-left hover:border-primary-border',
				isSelected ? 'border-primary bg-primary-tint' : 'border-line',
			)}
			onClick={onSelect}
		>
			<ThemePreview theme={option.theme} />
			<span className="flex items-center justify-between gap-2 font-bold">
				{option.name}
				{isSelected && (
					<span className="grid size-6 place-items-center rounded-full bg-primary text-white">
						<Icon name="check" size={14} />
					</span>
				)}
			</span>
			<span className="text-caption text-muted">{option.description}</span>
		</button>
	);
}
