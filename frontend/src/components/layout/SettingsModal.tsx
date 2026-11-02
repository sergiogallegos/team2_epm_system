import { ReactNode } from 'react';
import { Modal } from '../Modal';

interface SettingsModalProps {
	onClose: () => void;
}

/** The Settings tab already opens its modal; its sections arrive in later phases. */
export function SettingsModal({ onClose }: SettingsModalProps): ReactNode {
	return (
		<Modal title="Settings" onClose={onClose}>
			<p>Settings isn&apos;t available yet. Edit project details from the List tab for now.</p>
		</Modal>
	);
}
