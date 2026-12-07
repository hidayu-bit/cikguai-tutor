import { useState } from 'react';

export default function PricingPage({
    t,
    lang,
    userData,
    onBack,
    onSelectFreePlan,
    onPlanPurchased,
}) {
    const [checkoutPlan, setCheckoutPlan] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('FPX');
    const [isProcessing, setIsProcessing] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState(1);

    const handleConfirmDummyPayment = (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setTimeout(() => {
            setIsProcessing(false);
            const selectedName = checkoutPlan.name;
            setCheckoutPlan(null);
            onPlanPurchased(selectedName);
        }, 600);
    };

    return (
        <div className="pricing-page">
            <div className="pricing-top-left">
                <button type="button" className="icon-btn" onClick={onBack}>
                    {t.back}
                </button>
            </div>

            <div className="pricing-center-content">
                <div className="pricing-header">
                    <h1>{t.pricingTitle}</h1>
                    <p>{t.pricingSub}</p>
                </div>

                <div className="pricing-grid">
                    <div className="price-card">
                        <div className="plan-title">{t.weekly}</div>
                        <div className="plan-price">
                            RM9.90 <span>{t.perWeek}</span>
                        </div>
                        <span className="food-badge">🧋 One bubble tea</span>
                        <ul className="perk-list">
                            {t.perks.map((perk, idx) => (
                                <li key={idx}>{perk}</li>
                            ))}
                        </ul>
                        <div className="plan-billing-bottom">{t.billedWeekly}</div>
                        <button
                            type="button"
                            className="btn-pill"
                            onClick={() => {
                                setCheckoutStep(1);
                                setCheckoutPlan({
                                    name: 'Weekly',
                                    price: 'RM 9.90',
                                    period: lang === 'Bahasa Melayu' ? 'Setiap minggu' : 'Per week',
                                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap minggu' : 'Billed weekly',
                                });
                            }}
                        >
                            {t.goWeekly}
                        </button>
                    </div>

                    <div className="price-card">
                        <div className="plan-title">{t.monthly}</div>
                        <div className="plan-price">
                            RM29.90 <span>{t.perMonth}</span>
                        </div>
                        <span className="food-badge">🍣 One sushi lunch sets</span>
                        <ul className="perk-list">
                            {t.perks.map((perk, idx) => (
                                <li key={idx}>{perk}</li>
                            ))}
                        </ul>
                        <div className="plan-billing-bottom">{t.billedMonthly}</div>
                        <button
                            type="button"
                            className="btn-pill"
                            onClick={() => {
                                setCheckoutStep(1);
                                setCheckoutPlan({
                                    name: 'Monthly',
                                    price: 'RM 29.90',
                                    period: lang === 'Bahasa Melayu' ? 'Setiap bulan' : 'Per month',
                                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap bulan' : 'Billed monthly',
                                });
                            }}
                        >
                            {t.goMonthly}
                        </button>
                    </div>

                    <div className="price-card best-deal">
                        <div className="deal-badge">{t.bestDeal}</div>
                        <div className="plan-title">{t.annual}</div>
                        <div className="plan-price">
                            RM199.90 <span>{t.perYear}</span>
                        </div>
                        <span className="food-badge">🍚 One lunch set per month</span>
                        <ul className="perk-list">
                            {t.perks.map((perk, idx) => (
                                <li key={idx}>{perk}</li>
                            ))}
                        </ul>
                        <div className="plan-billing-bottom">
                            <span className="save-tag">{t.save61}</span>
                            {t.billedAnnually}
                        </div>
                        <button
                            type="button"
                            className="btn-pill"
                            onClick={() => {
                                setCheckoutStep(1);
                                setCheckoutPlan({
                                    name: 'Annual',
                                    price: 'RM 199.90',
                                    period: lang === 'Bahasa Melayu' ? 'Setiap tahun' : 'Per year',
                                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap tahun' : 'Billed annually',
                                });
                            }}
                        >
                            {t.goAnnual}
                        </button>
                    </div>

                    <div className="price-card muted-card">
                        <div className="plan-title">{t.humanTutor}</div>
                        <div className="plan-price strikethrough-main">RM250.00</div>
                        <ul className="perk-list">
                            {t.humanCons.map((con, idx) => (
                                <li key={idx}>{con}</li>
                            ))}
                        </ul>
                        <button type="button" className="btn-pill-disabled" disabled>
                            {t.dontDoThis}
                        </button>
                    </div>
                </div>

                <button type="button" className="free-plan-link" onClick={onSelectFreePlan}>
                    {t.continueFree}
                </button>
            </div>

            {checkoutPlan && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 900,
                        display: 'flex',
                        flexWrap: 'wrap',
                        background: '#ffffff',
                        overflowY: 'auto',
                    }}
                >
                    <div
                        style={{
                            flex: '1 1 380px',
                            background: '#F8F7F4',
                            borderRight: '1px solid #E2E0D8',
                            padding: '3rem 2.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        <div style={{ width: '100%', maxWidth: '360px' }}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    marginBottom: '2.25rem',
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (checkoutStep === 2) {
                                            setCheckoutStep(1);
                                        } else {
                                            setCheckoutPlan(null);
                                        }
                                    }}
                                    disabled={isProcessing}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        fontSize: '1.25rem',
                                        color: '#64748b',
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                    }}
                                >
                                    ←
                                </button>
                                <span className="brand-logo" style={{ marginBottom: 0, fontSize: '1.45rem' }}>
                                    CikguAI
                                </span>
                            </div>

                            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
                                {lang === 'Bahasa Melayu' ? 'Yuran langganan' : 'Subscription fee'}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '2rem', fontVariantNumeric: 'tabular-nums' }}>
                                <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#1E2433' }}>
                                    {checkoutPlan.price}
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                    {checkoutPlan.period}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1E2433', fontWeight: 600 }}>
                                    <span>CikguAI {checkoutPlan.name}</span>
                                    <span>{checkoutPlan.price}</span>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                                    <span>{lang === 'Bahasa Melayu' ? 'Cukai (0%)' : 'Tax (0%)'}</span>
                                    <span>RM 0.00</span>
                                </div>

                                <div
                                    style={{
                                        borderTop: '1px solid #E2E0D8',
                                        paddingTop: '0.85rem',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        fontWeight: 800,
                                        fontSize: '1rem',
                                        color: '#1E2433',
                                    }}
                                >
                                    <span>{lang === 'Bahasa Melayu' ? 'Jumlah' : 'Total'}</span>
                                    <span>{checkoutPlan.price}</span>
                                </div>

                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                    {checkoutPlan.billing}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        style={{
                            flex: '1 1 420px',
                            background: '#ffffff',
                            padding: '3rem 2.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <div style={{ width: '100%', maxWidth: '380px' }}>
                            {checkoutStep === 1 ? (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        setCheckoutStep(2);
                                    }}
                                >
                                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1E2433', marginBottom: '0.4rem' }}>
                                        {lang === 'Bahasa Melayu' ? 'Sila masukkan butiran anda' : 'Please enter your details'}
                                    </h3>
                                    <p style={{ fontSize: '0.83rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: 1.45 }}>
                                        {lang === 'Bahasa Melayu'
                                            ? 'Maklumat ini digunakan untuk menghantar resit dan mengaktifkan akaun pembelajaran anda.'
                                            : 'We collect this information to issue your receipt and keep your account secure.'}
                                    </p>

                                    <div className="form-group">
                                        <label>{lang === 'Bahasa Melayu' ? 'Alamat e-mel' : 'Email address'}</label>
                                        <input
                                            type="email"
                                            className="input-field"
                                            defaultValue={userData.email || 'pelajar@cikguai.my'}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>{lang === 'Bahasa Melayu' ? 'Negara' : 'Country'}</label>
                                        <select className="input-field" defaultValue="Malaysia">
                                            <option value="Malaysia">Malaysia</option>
                                            <option value="Singapore">Singapore</option>
                                            <option value="Brunei">Brunei</option>
                                        </select>
                                    </div>

                                    <button type="submit" className="btn-pill" style={{ marginTop: '0.75rem', padding: '0.9rem' }}>
                                        {lang === 'Bahasa Melayu' ? 'Teruskan »' : 'Continue »'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleConfirmDummyPayment}>
                                    <div className="payment-tabs" style={{ marginTop: 0 }}>
                                        <button
                                            type="button"
                                            className={`payment-tab ${paymentMethod === 'FPX' ? 'active' : ''}`}
                                            onClick={() => setPaymentMethod('FPX')}
                                        >
                                            🏦 FPX Online Banking
                                        </button>
                                        <button
                                            type="button"
                                            className={`payment-tab ${paymentMethod === 'Card' ? 'active' : ''}`}
                                            onClick={() => setPaymentMethod('Card')}
                                        >
                                            💳 Credit / Debit Card
                                        </button>
                                    </div>

                                    {paymentMethod === 'FPX' ? (
                                        <div className="form-group">
                                            <label>{lang === 'Bahasa Melayu' ? 'Pilih Bank' : 'Select Bank'}</label>
                                            <select className="input-field">
                                                <option>Maybank2u</option>
                                                <option>CIMB Clicks</option>
                                                <option>Public Bank</option>
                                                <option>RHB Now</option>
                                                <option>Bank Islam</option>
                                            </select>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="form-group">
                                                <label>{lang === 'Bahasa Melayu' ? 'Nombor kad' : 'Card number'}</label>
                                                <input type="text" className="input-field" defaultValue="4242 •••• •••• 4242" required />
                                            </div>
                                            <div className="form-group">
                                                <label>{lang === 'Bahasa Melayu' ? 'Nama pada kad' : 'Name on card'}</label>
                                                <input
                                                    type="text"
                                                    className="input-field"
                                                    defaultValue={userData.username || 'Pelajar CikguAI'}
                                                    required
                                                />
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                                                <div style={{ flex: 1 }}>
                                                    <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                                                        {lang === 'Bahasa Melayu' ? 'Tarikh luput' : 'Expiration date'}
                                                    </label>
                                                    <input type="text" className="input-field" defaultValue="08 / 29" required />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                                                        {lang === 'Bahasa Melayu' ? 'Kod keselamatan' : 'Security code'}
                                                    </label>
                                                    <input type="text" className="input-field" defaultValue="888" required />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    <button
                                        type="submit"
                                        className="btn-pill"
                                        disabled={isProcessing}
                                        style={{ marginTop: '0.75rem', padding: '0.9rem' }}
                                    >
                                        {isProcessing
                                            ? lang === 'Bahasa Melayu'
                                                ? 'Memproses...'
                                                : 'Processing...'
                                            : lang === 'Bahasa Melayu'
                                                ? 'Langgan sekarang'
                                                : 'Subscribe now'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}