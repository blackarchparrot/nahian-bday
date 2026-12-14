import {Component, ErrorInfo, ReactNode} from 'react';
import {AlertTriangle, RefreshCw} from 'lucide-react';
import {LangCode} from '../../config/birthday.config';

interface Props {
  lang: LangCode;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string | null;
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {hasError: false, errorMessage: null};
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unable to load live interaction panel.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Guestbook ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const {lang} = this.props;
      return (
        <section
          role="alert"
          className="surface-card rounded-2xl border-rose-500/30 p-5 text-center"
        >
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="mt-3 font-display text-base font-bold text-[var(--theme-primary)]">
            {lang === 'bn'
              ? 'লাইভ সেকশনটি লোড করতে সাময়িক সমস্যা হয়েছে'
              : 'Live Guestbook Temporarily Unavailable'}
          </h3>
          <p className="mt-1 text-xs text-[var(--theme-secondary)]">
            {lang === 'bn'
              ? 'ইন্টারনেট সংযোগ বা Firebase পারমিশন চেক করে আবার চেষ্টা করুন।'
              : 'Please check your connection or Firebase setup and try again.'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({hasError: false, errorMessage: null})}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--theme-primary)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
