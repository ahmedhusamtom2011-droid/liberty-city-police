# Product requirements

- The website brand is **Liberty City Police** and must be completely separate from the MARINES brand.
- The product is a single Arabic login portal inspired by the supplied reference layout: black background, thin top rule, centered wordmark, mission statement, secure login form, footer, and responsive mobile layout.
- The visual theme must use black and Liberty purple as its primary colors, with neon-purple accents inspired by the supplied Liberty City reference image.
- The former REX account is represented as **CHIF OF PL** (Chief of Police).
- The former BETA account is represented as **D. CHIEF OF PL** (Deputy Chief of Police).
- No MARINES wordmark, logo, or brand reference may appear in the product.
- Login and registration use the managed backend and database. REX and BETA are permanent administrators; new accounts remain pending until an administrator approves them.
- After authentication, the portal must show an internal police dashboard with overview metrics, active personnel, reports, and departments.
- Dashboard counts must be derived from live database records: users active in the last five minutes, open reports, and active departments.
- Successful login records a user heartbeat; creating a report persists it and refreshes the dashboard from the database.
- Reports require a title, department, priority, and a detailed description of what happened in the case.
- Only the active departments القيادة، الدوريات، التحقيقات، والعمليات are shown; العلاقات and الدعم are inactive and removed from the dashboard.
- Administrators can approve pending personnel, select a rank from cadet through chief of police, and write a custom position. Once approved, the applicant is logged in automatically without a second login.
