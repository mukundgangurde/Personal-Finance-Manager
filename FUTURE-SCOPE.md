# Future Scope

This document records features planned for a future version of Personal Finance Manager. These items are **not implemented in the current version** unless noted.

## Planned features

### 1. Email verification for new accounts

Require a user to verify their email address before the account becomes active.

- Send a verification link after registration.
- Use a unique, expiring, single-use token.
- Let users request another verification email safely.
- Do not allow unverified accounts to use protected finance features.

### 2. More dashboard analytics and FD maturity overview

- Add useful period-based finance analytics and trends to the dashboard.
- Add an upcoming Fixed Deposit maturity section, ordered by maturity date.
- Show relevant details such as the FD name, maturity date, and estimated maturity amount.
- Handle empty, loading, and error states clearly.

### 3. Decide how gold rates are provided

The current application has a per-account gold rate. The future version should choose one of these approaches:

- **Manual, frontend-only rate:** let the user enter a rate in the frontend and keep it out of the backend. Decide whether it is kept only for the current browser session or persisted locally in that browser.
- **Live rate:** retrieve rates from a market-data provider and show when the rate was last updated. If the provider requires a secret API key, keep that key on the backend rather than exposing it in frontend code.

The chosen approach should explain how calculations behave when a rate is missing or stale.

### 4. Customizable FD calculations

Let users configure the assumptions used to estimate FD maturity values instead of relying only on the current fixed calculation.

- Allow selection of supported compounding rules or frequencies.
- Show the assumptions and estimated result before saving.
- Save the assumptions used with the FD so the estimate can be explained later.
- Clearly label the result as an estimate, not a guaranteed bank payout.

### 5. Monthly reports by email

- Generate a monthly summary of income, expenses, balance, and investments.
- Let users choose whether they want reports emailed and manage that preference.
- Define the reporting period and timezone consistently.
- Send reports only to a verified email address.

### 6. Email reminders for upcoming FD maturities

- Let users opt in to reminders before an FD matures.
- Let users choose the reminder timing.
- Include the FD name and maturity date, and avoid sending duplicate or outdated reminders.
- Allow users to change or disable reminders.

This depends on verified email addresses and a working email delivery service.

### 7. Expiring, read-only sharing links

Let a user create a link that shares selected finance information for a limited time.

- Allow the user to select what information is included.
- Use a hard-to-guess token and an expiry time; allow the user to revoke the link early.
- Make shared pages read-only and exclude credentials and unnecessary personal data.
- Explain that anyone who receives the link may be able to view its contents until it expires or is revoked.

## Suggested implementation order

1. Email verification and email delivery foundation.
2. Gold-rate approach and customizable FD calculation rules.
3. Dashboard maturity overview and analytics.
4. Monthly email reports and FD maturity reminders.
5. Expiring sharing links, with a privacy and security review.

Review this scope before starting each feature. Update it when a decision changes or a feature is completed.
