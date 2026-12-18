import React from 'react';

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: '' };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            errorMessage: error?.message || 'unknown_runtime_error',
        };
    }

    componentDidCatch(error, info) {
        console.error(`[ErrorBoundary: ${this.props.name || 'App'}]`, error, info);
    }

    handleRetry = () => {
        this.setState({ hasError: false, errorMessage: '' });
        if (typeof this.props.onReset === 'function') {
            this.props.onReset();
        }
    };

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        const isCanvas = this.props.variant === 'canvas';
        const errorCode = this.props.name
            ? `${this.props.name.toLowerCase()}_crash_500`
            : 'app_crash_500';

        return (
            <div
                style={{
                    width: '100%',
                    height: isCanvas ? '100%' : '100vh',
                    background: '#FAF9F5',
                    display: 'flex',
                    flexDirection: 'column',
                    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                    color: '#1E2433',
                    boxSizing: 'border-box',
                }}
            >
                {/* Header ringkas (paparan penuh sahaja) */}
                {!isCanvas && (
                    <header
                        style={{
                            width: '100%',
                            padding: '1.25rem 2.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                            <div
                                style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, #6C8EF5 0%, #A77BF3 55%, #E06DA3 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    position: 'relative',
                                }}
                            >
                                <span style={{ color: '#FFF', fontWeight: 800, fontSize: '0.95rem', lineHeight: 1 }}>
                                    C
                                </span>
                                <span
                                    style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        background: '#F8C91C',
                                    }}
                                />
                            </div>
                            <span style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.02em' }}>
                                CikguAI
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => (window.location.href = '/')}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#475569',
                                fontSize: '0.875rem',
                                fontWeight: 500,
                                cursor: 'pointer',
                            }}
                        >
                            Kembali ke Dashboard
                        </button>
                    </header>
                )}

                {/* Kandungan Utama */}
                <main
                    style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2rem',
                        textAlign: 'center',
                    }}
                >
                    <span
                        style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            letterSpacing: '0.08em',
                            color: '#64748B',
                            background: '#F1EFE9',
                            padding: '0.3rem 0.7rem',
                            borderRadius: '999px',
                            marginBottom: '1.5rem',
                        }}
                    >
                        RALAT SISTEM · 500
                    </span>

                    {/* Soft gradient splash */}
                    <div
                        style={{
                            position: 'relative',
                            width: isCanvas ? '110px' : '140px',
                            height: isCanvas ? '110px' : '140px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '1.5rem',
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '50%',
                                background:
                                    'radial-gradient(circle at 30% 30%, rgba(108,142,245,0.22), rgba(224,109,163,0.18) 65%, transparent 100%)',
                                filter: 'blur(8px)',
                            }}
                        />
                        <span
                            style={{
                                position: 'absolute',
                                top: '12px',
                                left: '8px',
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                background: '#F8C91C',
                            }}
                        />
                        <svg
                            width={isCanvas ? '48' : '64'}
                            height={isCanvas ? '48' : '64'}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#1E2433"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ position: 'relative' }}
                        >
                            <rect x="3" y="4" width="18" height="12" rx="2" />
                            <path d="M8 20h8" />
                            <path d="M12 16v4" />
                            <path d="M9.5 10.5l5-5" />
                            <path d="M14.5 10.5l-5-5" />
                        </svg>
                    </div>

                    <h2
                        style={{
                            margin: '0 0 0.65rem',
                            fontSize: isCanvas ? '1.35rem' : '1.75rem',
                            fontWeight: 700,
                            letterSpacing: '-0.025em',
                            color: '#1E2433',
                        }}
                    >
                        Alamak, berlaku gangguan teknikal.
                    </h2>

                    <p
                        style={{
                            margin: '0 0 1.75rem',
                            maxWidth: '400px',
                            fontSize: '0.92rem',
                            lineHeight: 1.55,
                            color: '#64748B',
                        }}
                    >
                        {isCanvas
                            ? 'Papan putih tergendala seketika semasa memuatkan sesi. Jangan bimbang, data anda selamat.'
                            : 'Halaman mengalami ralat di luar jangkaan. Jangan bimbang, data anda selamat. Jom cuba semula.'}
                    </p>

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button
                            type="button"
                            onClick={this.handleRetry}
                            style={{
                                padding: '0.65rem 1.35rem',
                                borderRadius: '8px',
                                border: 'none',
                                background: 'linear-gradient(90deg, #6C8EF5 0%, #B879D8 65%, #E06DA3 100%)',
                                color: '#FFFFFF',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(108, 142, 245, 0.22)',
                            }}
                        >
                            Cuba Semula
                        </button>

                        {!isCanvas && (
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                style={{
                                    padding: '0.65rem 1.35rem',
                                    borderRadius: '8px',
                                    border: '1px solid #D8D5CC',
                                    background: '#FFFFFF',
                                    color: '#334155',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                }}
                            >
                                Muat Semula Halaman
                            </button>
                        )}
                    </div>
                </main>

                {/* Footer teknikal ringkas */}
                <footer
                    style={{
                        padding: '1.25rem',
                        textAlign: 'center',
                        fontSize: '0.75rem',
                        color: '#94A3B8',
                    }}
                >
                    Butiran ralat: <span style={{ fontFamily: 'monospace' }}>{errorCode}</span> ·{' '}
                    <a
                        href="mailto:support@cikguai.my"
                        style={{ color: '#64748B', textDecoration: 'underline' }}
                    >
                        Hubungi sokongan
                    </a>{' '}
                    jika berterusan
                </footer>
            </div>
        );
    }
}