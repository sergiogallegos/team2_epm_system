import { ReactNode } from 'react';
import { Icon } from '../../../components/common/Icon';
import { cx } from '../../../utils/cx';
import { AssigneeAvatar } from '../../../components/common/AssigneeAvatar';

interface MemberFilterOptionProps {
	fullName: string | null;
	isSelected: boolean;
	isYou: boolean;
	count: number;
	onToggle: () => void;
}

export function MemberFilterOption(props: MemberFilterOptionProps): ReactNode {
	const { fullName, isSelected } = props;

	return (
		<button
			role="checkbox"
			aria-checked={isSelected}
			className="flex flex-none items-center gap-2.5 rounded-control px-2 py-1.75 text-left hover:bg-hover"
			onClick={props.onToggle}
		>
			<span
				className={cx(
					'grid size-4 flex-none place-items-center rounded-badge border-[1.5px] text-white',
					isSelected ? 'border-primary bg-primary' : 'border-control-border bg-card',
				)}
			>
				{isSelected && <Icon name="check" size={11} />}
			</span>
			<AssigneeAvatar fullName={fullName} />
			<span className="flex min-w-0 flex-1 items-center gap-1.5">
				<span className={fullName ? 'truncate' : 'truncate text-muted'}>
					{fullName ?? 'Unassigned'}
				</span>
				{props.isYou && (
					<span className="flex-none rounded-badge border border-primary-border bg-primary-tint px-1.5 text-tiny font-semibold text-primary">
						You
					</span>
				)}
			</span>
			{props.count > 0 && (
				<span title="Tasks" className="text-xs text-subtle tabular-nums">
					{props.count}
				</span>
			)}
		</button>
	);
}
