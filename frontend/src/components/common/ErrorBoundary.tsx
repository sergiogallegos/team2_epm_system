import { Component, ReactNode } from 'react';
import { Button } from './Button';
import { ErrorMessage } from './ErrorMessage';
import { PageContent } from './PageContent';

interface ErrorBoundaryProps {
	/** Changing it, such as by moving to another page, clears the error. */
	resetKey: string;
	children: ReactNode;
}

interface ErrorBoundaryState {
	hasError: boolean;
}

/** A screen that fails to render shows a way out instead of a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	state: ErrorBoundaryState = { hasError: false };

	static getDerivedStateFromError(): ErrorBoundaryState {
		return { hasError: true };
	}

	componentDidUpdate(previous: ErrorBoundaryProps): void {
		if (this.state.hasError && previous.resetKey !== this.props.resetKey)
			this.setState({ hasError: false });
	}

	render(): ReactNode {
		if (!this.state.hasError) return this.props.children;

		return (
			<PageContent>
				<ErrorMessage>Something went wrong on this page.</ErrorMessage>
				<Button variant="secondary" onClick={() => this.setState({ hasError: false })}>
					Try again
				</Button>
			</PageContent>
		);
	}
}
