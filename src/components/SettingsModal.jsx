export default function SettingsModal({
    isOpen,
    settingsDraft,
    setSettingsDraft,
    t,
    onClose,
    onSave,
    onChangePlan,
    onLogout,
}) {
    if (!isOpen || !settingsDraft) return null;

    return (
        <div className="modal-backdrop">
            <form className="settings-modal" onSubmit={onSave}>
                <div className="settings-header">
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{t.settingsTitle}</h2>
                    <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '0.4rem 0.85rem' }}
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.nameLabel}</h4>
                        <p>{t.nameSub}</p>
                    </div>
                    <input
                        type="text"
                        className="input-field settings-control"
                        value={settingsDraft.username}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, username: e.target.value })}
                        required
                    />
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.emailLabel}</h4>
                        <p>{t.emailSub}</p>
                    </div>
                    <input
                        type="email"
                        className="input-field settings-control"
                        value={settingsDraft.email}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                        required
                    />
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>
                            {t.learnHeading?.includes('Apa')
                                ? 'E-mel Ibu Bapa / Penjaga'
                                : t.learnHeading?.includes('想学')
                                    ? '家长 / 监护人电子邮件'
                                    : 'Parent / Guardian Email'}
                        </h4>
                        <p>
                            {t.learnHeading?.includes('Apa')
                                ? 'Untuk laporan kemajuan mingguan & peringatan belajar (pilihan)'
                                : t.learnHeading?.includes('想学')
                                    ? '用于每周学习进度报告和学习提醒（可选）'
                                    : 'For weekly progress reports & study reminders (optional)'}
                        </p>
                    </div>
                    <input
                        type="email"
                        className="input-field settings-control"
                        placeholder={
                            t.learnHeading?.includes('Apa')
                                ? 'cth: ibu.bapa@email.com'
                                : t.learnHeading?.includes('想学')
                                    ? '例如：parent@email.com'
                                    : 'e.g. parent@email.com'
                        }
                        value={settingsDraft.parent_email || ''}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, parent_email: e.target.value })}
                    />
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.gradeLabel}</h4>
                        <p>{t.gradeSub}</p>
                    </div>
                    <select
                        className="input-field settings-control"
                        value={settingsDraft.grade_level}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, grade_level: e.target.value })}
                    >
                        <option value="Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)">
                            Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)
                        </option>
                        <option value="Upper Secondary (Age 16–17 / Form 4–5 SPM)">
                            Upper Secondary (Age 16–17 / Form 4–5 SPM)
                        </option>
                    </select>
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.langLabel}</h4>
                        <p>{t.langSub}</p>
                    </div>
                    <select
                        className="input-field settings-control"
                        value={settingsDraft.preferred_language}
                        onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, preferred_language: e.target.value })
                        }
                    >
                        <option value="Bahasa Melayu">Bahasa Melayu</option>
                        <option value="English">English</option>
                        <option value="中文">中文 (Bahasa Cina)</option>
                    </select>
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.speedLabel}</h4>
                        <p>
                            {t.speedSub} ({settingsDraft.speech_speed}x)
                        </p>
                    </div>
                    <div
                        className="settings-control"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
                    >
                        <input
                            type="range"
                            min="0.8"
                            max="1.25"
                            step="0.05"
                            style={{ flex: 1, accentColor: '#5A7CE2' }}
                            value={settingsDraft.speech_speed}
                            onChange={(e) =>
                                setSettingsDraft({
                                    ...settingsDraft,
                                    speech_speed: parseFloat(e.target.value),
                                })
                            }
                        />
                        <span
                            style={{
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                minWidth: '38px',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {settingsDraft.speech_speed}x
                        </span>
                    </div>
                </div>

                <div className="settings-row">
                    <div className="settings-row-info">
                        <h4>{t.micLabel}</h4>
                        <p>{t.micSub}</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settingsDraft.mic_on_default}
                            onChange={(e) =>
                                setSettingsDraft({ ...settingsDraft, mic_on_default: e.target.checked })
                            }
                        />
                        <span className="slider-round"></span>
                    </label>
                </div>

                <div className="settings-row" style={{ borderBottom: 'none' }}>
                    <div className="settings-row-info">
                        <h4>{t.currentPlanLabel}</h4>
                        <p>
                            {settingsDraft.subscription_plan || 'Free'} {t.planSuffix}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="free-plan-link"
                        style={{ marginBottom: 0 }}
                        onClick={onChangePlan}
                    >
                        {settingsDraft.subscription_plan === 'Free' ? t.subscribe : t.changePlan}
                    </button>
                </div>

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '1.75rem',
                        gap: '0.75rem',
                    }}
                >
                    <button
                        type="button"
                        onClick={onLogout}
                        style={{
                            background: '#FFF5F7',
                            color: '#BE3455',
                            border: '1px solid #F5C2D1',
                            padding: '0.65rem 1.15rem',
                            borderRadius: '8px',
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        {t.logOut}
                    </button>

                    <div className="btn-row" style={{ width: 'auto', marginTop: 0 }}>
                        <button type="button" className="btn-secondary" onClick={onClose}>
                            {t.cancel}
                        </button>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                            {t.save}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}