import { Component } from 'react';

export function EmptyState({ title, body, children, icon: Icon, headingLevel: Heading = 'h1' }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      {Icon && <Icon size={32} strokeWidth={1.2} className="mb-5 text-clay" aria-hidden="true" />}
      <Heading className="display-lg">{title}</Heading>
      {body && <p className="mt-3 text-stone">{body}</p>}
      {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function PageSkeleton({ label }) {
  return (
    <div className="container-page py-10" role="status" aria-label={label}>
      <div className="skeleton h-12 w-2/3 max-w-sm" />
      <div className="skeleton mt-4 h-4 w-1/2 max-w-xs" />
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="skeleton mt-3 h-4 w-3/4" />
            <div className="skeleton mt-2 h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    const { t, children } = this.props;
    if (!this.state.failed) return children;
    return (
      <EmptyState title={t('common.errorTitle')} body={t('common.errorBody')}>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {t('common.retry')}
        </button>
      </EmptyState>
    );
  }
}
