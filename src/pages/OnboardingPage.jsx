export default function OnboardingPage({
  step,
  setStep,
  userData,
  setUserData,
  error,
  onNameNext,
  onGradeNext,
  onLanguageFinish,
}) {
  if (step === 2) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 1 of 3</div>
          <h2>Welcome! What should we call you?</h2>
          <p className="helper">This is the name your AI tutor will use when talking to you.</p>

          <form className="onboarding-form" onSubmit={onNameNext}>
            <div className="form-group">
              <input
                type="text"
                className="pill-input"
                placeholder="Type here"
                value={userData.username}
                onChange={(e) => setUserData({ ...userData, username: e.target.value })}
                autoFocus
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="submit" className="btn-primary">
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (step === 3) {
    const grades = [
      'Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)',
      'Upper Secondary (Age 16–17 / Form 4–5 SPM)',
    ];
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 2 of 3</div>
          <h2>{userData.username}, what grade are you in?</h2>
          <p className="helper">This helps us teach you relevant to your knowledge.</p>

          <form className="onboarding-form" onSubmit={onGradeNext}>
            <div className="option-list">
              {grades.map((grade) => (
                <button
                  type="button"
                  key={grade}
                  className={`option-pill ${userData.grade_level === grade ? 'selected' : ''}`}
                  onClick={() => setUserData({ ...userData, grade_level: grade })}
                >
                  {grade}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label style={{ textAlign: 'center' }}>
                Parent Email (Optional — for 3-day study reminders)
              </label>
              <input
                type="email"
                className="pill-input"
                placeholder="parent@example.com"
                value={userData.parent_email}
                onChange={(e) => setUserData({ ...userData, parent_email: e.target.value })}
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="submit" className="btn-primary">
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (step === 4) {
    const languages = ['Bahasa Melayu', 'English', '中文'];
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 3 of 3</div>
          <h2>What language would you speak in?</h2>
          <p className="helper">Pick the language you would like to speak to the whiteboard tutor.</p>

          <div className="option-list">
            {languages.map((langOption) => (
              <button
                type="button"
                key={langOption}
                className={`option-pill ${userData.preferred_language === langOption ? 'selected' : ''}`}
                onClick={() => setUserData({ ...userData, preferred_language: langOption })}
              >
                {langOption}
              </button>
            ))}
          </div>

          <div className="btn-row">
            <button type="button" className="btn-secondary" onClick={() => setStep(3)}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={onLanguageFinish}>
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}