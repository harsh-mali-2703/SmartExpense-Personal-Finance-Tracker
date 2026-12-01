from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH


@dataclass(frozen=True)
class ReportMeta:
    project_name: str = "SmartExpense"
    report_title: str = "Detailed Project Report"
    prepared_for: str = "[Institute / Organization Name]"
    prepared_by: str = "[Team Member Names]"
    supervisor: str = "[Guide / Supervisor Name]"
    report_date: str = date.today().strftime("%B %d, %Y")


def _add_title_page(doc: Document, meta: ReportMeta) -> None:
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run(f"{meta.project_name}\n{meta.report_title}")
    run.bold = True

    doc.add_paragraph()

    info = doc.add_paragraph()
    info.alignment = WD_ALIGN_PARAGRAPH.CENTER
    info.add_run(f"Prepared for: {meta.prepared_for}\n")
    info.add_run(f"Prepared by: {meta.prepared_by}\n")
    info.add_run(f"Supervisor: {meta.supervisor}\n")
    info.add_run(f"Date: {meta.report_date}\n")

    doc.add_page_break()


def _add_toc(doc: Document) -> None:
    doc.add_heading("Table of Contents", level=1)
    toc_lines = [
        "Chapter 1  Overview of the Project",
        "Chapter 2  Introduction of Project",
        "Chapter 3  System Analysis",
        "Chapter 4  System Design",
        "Chapter 5  Implementation & Core Functions",
        "Chapter 6  Conclusion",
    ]
    for line in toc_lines:
        doc.add_paragraph(line, style="List Bullet")
    doc.add_page_break()


def _add_paragraph(doc: Document, text: str) -> None:
    for para in text.strip().split("\n\n"):
        doc.add_paragraph(para.strip())


def _add_table(doc: Document, headers: list[str], rows: list[list[str]]) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Light Shading Accent 1"
    hdr_cells = table.rows[0].cells
    for i, header in enumerate(headers):
        hdr_cells[i].text = header
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cells[i].text = value


def build_report(meta: ReportMeta) -> Document:
    doc = Document()

    _add_title_page(doc, meta)
    _add_toc(doc)

    # Chapter 1
    doc.add_heading("Chapter 1  Overview of the Project", level=1)

    doc.add_heading("1.1 History", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense started as a web-based initiative to simplify personal finance tracking for students and working
professionals. The motivation was to replace scattered notes, spreadsheets, and memory-based tracking with a secure
system that can record income/expense transactions, categorize them, and present an understandable financial overview.

The current implementation focuses on core tracking features (authentication, income and expense logging, and an
analytics dashboard). Budget planning is introduced as a design objective and proposed workflow for the next iteration.
        """,
    )

    doc.add_heading("1.2 Scope of Work", level=2)
    _add_paragraph(
        doc,
        """
The scope of SmartExpense includes:
• User account management (signup, login, logout) with secure password storage.
• Expense and income transaction logging with category and date.
• Dashboard analytics showing totals, balance, and recent activity.
• Basic charts for “last N days” trend visualization.
• Profile photo upload using a cloud media provider.

Out of scope (current version, proposed for future work):
• Budget creation, limits, notifications, and category-wise budget enforcement.
• Recurring transactions, multi-currency support, and export/backup features.
        """,
    )

    doc.add_heading("1.3 Organization Chart", level=2)
    _add_paragraph(
        doc,
        """
The organization chart below is a recommended structure for a small team. Replace placeholders with your actual team.
        """,
    )
    _add_table(
        doc,
        headers=["Role", "Primary Responsibilities", "Name(s)"],
        rows=[
            ["Project Lead / Manager", "Planning, tracking, coordination, documentation", "[Name]"],
            ["Frontend Developer", "UI, forms, dashboard screens, client-side interactions", "[Name]"],
            ["Backend Developer", "API routes, auth, database integration, validations", "[Name]"],
            ["UI/UX Designer", "Layouts, component styling, usability improvements", "[Name]"],
            ["QA / Tester", "Test cases, bug reporting, regression testing", "[Name]"],
        ],
    )
    doc.add_page_break()

    # Chapter 2
    doc.add_heading("Chapter 2  Introduction of Project", level=1)

    doc.add_heading("2.1 Project Summary", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense is a Next.js (React) web application that helps users record income and expenses, store them in MongoDB,
and view an analytics dashboard. Users can sign up, upload a profile photo, log in, and then add transactions from
dedicated Income and Expense pages. The Dashboard summarizes total income, total expense, current balance, recent
transactions, and last-30-days insights.
        """,
    )

    doc.add_heading("2.2 Purpose", level=2)
    _add_paragraph(
        doc,
        """
The purpose of SmartExpense is to provide a simple and secure way to understand personal cashflow by converting
raw entries (income/expense) into meaningful summaries and trends. The system reduces manual effort, minimizes errors,
and gives faster insight into spending behavior.
        """,
    )

    doc.add_heading("2.3 Objectives", level=2)
    _add_paragraph(
        doc,
        """
Key objectives:
• Provide a secure authentication mechanism with hashed passwords and session token cookies.
• Allow users to record income and expense transactions with categories and dates.
• Present an intuitive dashboard with totals, balance, and visual analytics.
• Lay the foundation for future budget planning, alerts, and richer reporting.
        """,
    )

    doc.add_heading("2.4 Scope", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense is designed as a single-user-per-account web application that runs in a browser. It supports:
• Transaction storage per authenticated user.
• Categorization for income and expense.
• Date-based visualization of recent activity.

The application is targeted at users who want a lightweight tracker rather than a full accounting suite.
        """,
    )

    doc.add_heading("2.5 Technology and Literature Review", level=2)
    _add_paragraph(
        doc,
        """
Technology stack used in the project:
• Frontend: Next.js (App Router) + React, Tailwind CSS for styling.
• Backend/API: Next.js API route handlers.
• Database: MongoDB with Mongoose ODM.
• Security: bcrypt for password hashing; JWT tokens stored in httpOnly cookies.
• Media storage: Cloudinary for profile photo upload.

Related concepts (brief literature review):
• Personal finance tracking commonly uses categorization and time-series summaries to highlight patterns.
• Budgeting techniques such as 50/30/20 and envelope-style budgeting motivate category-wise limits and “remaining”
  indicators.
• Security best practices recommend hashed passwords (slow hashes), avoiding localStorage for sensitive tokens, and
  limiting session exposure with httpOnly cookies and secure transport (HTTPS in production).
        """,
    )

    doc.add_heading("2.6 Project Planning", level=2)
    doc.add_heading("2.6.1 Project Development Approach and Justification", level=3)
    _add_paragraph(
        doc,
        """
An iterative/incremental approach is suitable for SmartExpense because core features can be delivered early
(authentication + transaction logging), and enhancements (budgets, exports, recurring items) can be layered on top.
Next.js supports rapid UI development with integrated API routes, reducing integration overhead.
        """,
    )

    doc.add_heading("2.6.2 Roles and Responsibilities", level=3)
    _add_paragraph(
        doc,
        """
Roles typically include:
• Lead: requirements, scope control, reviews.
• Frontend: pages (Dashboard/Income/Expense), UI components, forms.
• Backend: API endpoints, database schemas, auth/session.
• QA: test plans and validation across flows.
        """,
    )

    doc.add_heading("2.6.3 Group Dependencies", level=3)
    _add_paragraph(
        doc,
        """
Common dependencies:
• UI work depends on stable API contracts (request/response formats).
• Backend work depends on database schema decisions and environment configuration.
• QA depends on deployable builds and seeded test data.
        """,
    )

    doc.add_heading("2.7 Project Scheduling", level=2)
    _add_paragraph(
        doc,
        """
Indicative schedule (example 8-week plan):
• Week 1: Requirements, scope, UI wireframes.
• Week 2: Database schema + authentication APIs.
• Week 3: Signup/login UI + protected routes.
• Week 4: Income/expense logging UI + API integration.
• Week 5: Dashboard totals + transaction list.
• Week 6: Charts/analytics + UI polish.
• Week 7: Testing, bug fixes, documentation.
• Week 8: Final review, packaging, and demo.
        """,
    )
    doc.add_page_break()

    # Chapter 3
    doc.add_heading("Chapter 3  System Analysis", level=1)

    doc.add_heading("3.1 Requirements of New System", level=2)
    _add_paragraph(
        doc,
        """
Functional requirements:
• User signup with name, email, password, optional profile photo.
• User login/logout and session persistence via cookie.
• Add income and expense transactions (title, amount, category, icon, date).
• View transactions and summarized totals (income, expense, balance).
• Delete a transaction owned by the current user.

Non-functional requirements:
• Security: hashed passwords, protected APIs, and user isolation per data.
• Performance: responsive UI and efficient queries for recent transactions.
• Usability: clear forms, validations, and meaningful charts.
• Maintainability: modular components, consistent schema, and reusable helpers.
        """,
    )

    doc.add_heading("3.2 System Feasibility", level=2)
    _add_paragraph(
        doc,
        """
Technical feasibility: Achievable with the selected stack (Next.js + MongoDB). The project uses Mongoose models and
API routes with JWT verification for protected operations.

Economic feasibility: Uses open-source libraries; the main costs are hosting (Vercel or equivalent), MongoDB hosting
(Atlas), and optional Cloudinary plan.

Operational feasibility: Browser-based UI minimizes installation. Users only need internet access and credentials.

Schedule feasibility: An incremental approach makes it realistic to ship a usable tracker early and add budgets later.
        """,
    )

    doc.add_heading("3.3 Activity / Process in New System / Proposed System", level=2)
    _add_paragraph(
        doc,
        """
Primary activity flow:
1) User signs up (optional photo upload) → account is created → token cookie is set.
2) User logs in → token cookie is set → redirected to Dashboard.
3) User adds income/expense from respective pages → transaction saved to DB.
4) Dashboard fetches transactions → calculates totals → renders charts and recent list.
5) User can delete a transaction (ownership enforced by backend).
        """,
    )

    doc.add_heading("3.4 Features of New System", level=2)
    _add_paragraph(
        doc,
        """
Implemented features:
• Authentication with JWT stored in httpOnly cookie.
• MongoDB persistence for users and transactions.
• Income and expense forms with categories and icons.
• Dashboard with totals, balance, and last-30-days visualizations.
• Profile photo upload to cloud storage.

Planned features:
• Budget planning by category, alerts, and “remaining budget” indicators.
• Editing transactions, recurring transactions, exports, and advanced filters.
        """,
    )

    doc.add_heading("3.5 List of Main Modules / Components / Processes / Techniques of New System", level=2)
    _add_table(
        doc,
        headers=["Module/Component", "Description"],
        rows=[
            ["Authentication", "Signup/login/logout APIs; bcrypt password hashing; JWT cookie session"],
            ["Route Protection", "Middleware-style matcher to redirect unauthenticated users"],
            ["Transaction Management", "Create/list/delete transactions per user"],
            ["Dashboard Analytics", "Totals, balance, trend series, overview chart, recent transactions"],
            ["Profile Image Upload", "Cloudinary upload endpoint for user avatars"],
            ["UI Components", "Navbar, footer, background, and route-specific pages"],
        ],
    )

    doc.add_heading(
        "3.6 Selection of Hardware / Software / Algorithms / Methodology / Technique / Approach and Justification",
        level=2,
    )
    _add_paragraph(
        doc,
        """
Hardware (recommended):
• Development machine: 8GB+ RAM, modern dual-core CPU, stable internet.
• Deployment: cloud hosting for the web app and database.

Software:
• Node.js + npm for Next.js application runtime and build.
• MongoDB (local or cloud) for document storage.
• Cloudinary for media storage.

Algorithms/techniques:
• Password hashing: bcrypt with salt (slow hash) to reduce password theft risk.
• Auth tokens: JWT signed with a secret, stored as httpOnly cookie.
• Aggregations: client-side reduction for totals; date grouping for trend series.

Approach justification:
The stack is widely used for full-stack JavaScript applications and supports rapid iteration, good developer experience,
and maintainable code organization.
        """,
    )
    doc.add_page_break()

    # Chapter 4
    doc.add_heading("Chapter 4  System Design", level=1)

    doc.add_heading("4.1 System Design and Methodology", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense uses a full-stack Next.js design:
• UI pages are implemented as React components (App Router).
• API routes implement server-side logic and connect to MongoDB.
• Mongoose models define data schemas.
• Protected routes and APIs verify a JWT stored in cookies.

This design keeps frontend and backend in one codebase, reducing integration complexity and improving consistency.
        """,
    )

    doc.add_heading("4.2 Database Design", level=2)
    _add_paragraph(
        doc,
        """
Database: MongoDB (document database), accessed via Mongoose ODM.

Collections:
• users
• transactions
        """,
    )

    doc.add_paragraph("User document structure:")
    _add_table(
        doc,
        headers=["Field", "Type", "Notes"],
        rows=[
            ["name", "String", "Required"],
            ["email", "String", "Required, unique, lowercase"],
            ["password", "String", "Required, bcrypt hash"],
            ["profileImage", "String", "Cloud URL (optional)"],
            ["createdAt/updatedAt", "Date", "Managed by timestamps"],
        ],
    )

    doc.add_paragraph("Transaction document structure:")
    _add_table(
        doc,
        headers=["Field", "Type", "Notes"],
        rows=[
            ["title", "String", "Required"],
            ["amount", "Number", "Required, non-negative"],
            ["type", "String", "Enum: income/expense"],
            ["category", "String", "Required"],
            ["icon", "String", "Optional UI hint"],
            ["date", "Date", "Defaults to now"],
            ["user", "ObjectId", "Ref users, required"],
            ["createdAt/updatedAt", "Date", "Managed by timestamps"],
        ],
    )

    doc.add_heading("4.3 Input / Output Interface Design", level=2)
    _add_paragraph(
        doc,
        """
Inputs:
• Signup form: name, email, password, profile image.
• Login form: email, password.
• Income form: title, amount, category, icon, date.
• Expense form: title, amount, category, icon, date.

Outputs:
• Dashboard cards: Total Balance, Total Income, Total Expense.
• Recent transaction list with icons and dates.
• Overview visualization for last 30 days and trend charts.
        """,
    )

    doc.add_heading("4.4 Expense Categorization Flow", level=2)
    _add_paragraph(
        doc,
        """
Expense categorization is based on user selection at input time. The application provides a predefined list
(e.g., Food, Travel, Bills, Shopping, etc.). The selected category and icon are stored with the transaction.

Flow:
1) User selects category and icon in the Expense form.
2) Client validates required fields and amount > 0.
3) API stores { type: expense, category, icon } with transaction.
4) Dashboard uses category/icon to render meaningful visuals.
        """,
    )

    doc.add_heading("4.5 Budget Planning Workflow", level=2)
    _add_paragraph(
        doc,
        """
Budget planning is proposed as the next major enhancement. A recommended workflow:
1) User defines monthly budgets per category (e.g., Food: ₹5,000, Travel: ₹3,000).
2) System computes “spent so far” by summing expense transactions in the month per category.
3) UI shows remaining budget and progress indicators.
4) Alerts trigger when thresholds are crossed (e.g., 80%, 100%).

Suggested additional collection:
• budgets: { user, month, year, category, limitAmount }
        """,
    )

    doc.add_heading("4.6 Analytics & Visualization Dashboard", level=2)
    _add_paragraph(
        doc,
        """
The dashboard provides at-a-glance insight:
• Totals and current balance.
• Recent transactions list (income and expense).
• Last 30 days overview (income vs expense).
• Trend charts derived from date-grouped transactions.

The goal is to transform raw transaction entries into understandable patterns for quick decision-making.
        """,
    )
    doc.add_page_break()

    # Chapter 5
    doc.add_heading("Chapter 5  Implementation & Core Functions", level=1)

    doc.add_heading("5.1 Implementation Platform", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense is implemented as a Next.js application (React-based) with integrated API routes.
MongoDB is used for persistence via Mongoose. Styling uses Tailwind CSS. User profile media uploads are handled via
Cloudinary.
        """,
    )

    doc.add_heading("5.2 Process / Program / Technology / Modules Specifications", level=2)
    _add_paragraph(
        doc,
        """
Core backend endpoints:
• POST /api/signup: create user, hash password, set JWT cookie.
• POST /api/login: verify credentials, set JWT cookie.
• POST /api/logout: clear cookie.
• GET /api/transactions: list user transactions and computed totals.
• POST /api/transactions: create transaction for authenticated user.
• DELETE /api/transactions/[id]: delete a user-owned transaction.
• POST /api/upload: upload profile image and return URL.
        """,
    )

    doc.add_heading("5.3 Expense Logging Module", level=2)
    _add_paragraph(
        doc,
        """
Expense logging is provided via the Expense page:
• User opens Expense page and clicks “Add Expense”.
• Enters title, amount, category, icon, and date.
• The system validates input and submits to POST /api/transactions with type=expense.
• The updated list is fetched and displayed; charts update accordingly.
        """,
    )

    doc.add_heading("5.4 Budget Planning & Tracking Module", level=2)
    _add_paragraph(
        doc,
        """
Budget tracking is currently a proposed module (design-level). Implementation can be added by introducing a Budget
schema and connecting it to the Dashboard and Expense flow to show remaining category budgets and warnings.
        """,
    )

    doc.add_heading("5.5 Analytics, Reports & Visualization", level=2)
    _add_paragraph(
        doc,
        """
Analytics currently includes:
• Total income and expense and derived balance.
• Recent transaction list with icons.
• Last-30-days income vs expense overview.
• Line chart series for recent daily totals (time-window based).

Future reporting enhancements can include month-wise summaries, category breakdown tables, and export to CSV/PDF.
        """,
    )

    doc.add_heading("5.6 Testing Approach", level=2)
    _add_paragraph(
        doc,
        """
Testing approach (recommended):
• Functional testing of auth flows: signup → login → logout → protected page redirect.
• API testing: validate status codes for unauthorized/authorized requests.
• Transaction testing: add income/expense, verify totals, delete transaction, verify removal.
• UI testing: form validations, loading states, responsive layout checks.

Automated tests can be added later (unit tests for helpers, integration tests for API routes).
        """,
    )

    doc.add_heading("5.7 Results & Observations", level=2)
    _add_paragraph(
        doc,
        """
Results:
• Users can authenticate and persist sessions using JWT cookies.
• Transactions are stored per user and fetched for dashboard summaries.
• The dashboard provides quick insight using totals, balance, and charts.

Observations:
• Budget planning is referenced in UI copy but requires a dedicated data model and screens to be fully functional.
• Additional improvements can include editing transactions, recurring transactions, and export features.
        """,
    )
    doc.add_page_break()

    # Chapter 6
    doc.add_heading("Chapter 6  Conclusion", level=1)

    doc.add_heading("6.1 Overall Analysis of Project Viabilities", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense is technically and operationally viable. The chosen technologies are appropriate for a modern web tracker,
and the design supports iterative enhancement. The current feature set delivers a working baseline for transaction
tracking and analytics.
        """,
    )

    doc.add_heading("6.2 Problems Encountered and Possible Solutions", level=2)
    _add_paragraph(
        doc,
        """
Typical problems in such projects include:
• Session/auth issues (cookie handling across fetch calls) → ensure credentials are included and cookies are httpOnly.
• Data validation and ownership checks → enforce validation in API and verify transaction ownership before delete/edit.
• Performance with large datasets → add pagination and server-side aggregations as data grows.
        """,
    )

    doc.add_heading("6.3 Summary of Project", level=2)
    _add_paragraph(
        doc,
        """
SmartExpense delivers a user-friendly platform to record income and expenses and to visualize financial status.
It combines a responsive UI, a secure authentication mechanism, and a MongoDB-backed transaction store into a cohesive
application that can be expanded into full budget planning and reporting in future releases.
        """,
    )

    doc.add_heading("6.4 Limitations and Future Enhancements", level=2)
    _add_paragraph(
        doc,
        """
Limitations (current):
• No dedicated budget module yet (design proposed).
• Limited reporting/export capabilities.
• Limited transaction operations (e.g., no edit/recurrence in current version).

Future enhancements:
• Category-wise budgets, alerts, and monthly summaries.
• Recurring income/expense scheduling.
• Advanced filters, search, and export (CSV/PDF).
• Improved analytics (category breakdown, trends by week/month).
        """,
    )


    doc.add_page_break()

    # References & Appendices (as requested)
    doc.add_heading("References", level=1)
    _add_paragraph(
        doc,
        '''
The following references were used while designing and implementing SmartExpense:
? Project source repository files: README.md, package.json, Next.js app routes and API handlers.
? Next.js documentation (App Router, API routes).
? React documentation (component-based UI).
? Tailwind CSS documentation (utility-first styling).
? MongoDB documentation (document database concepts).
? Mongoose documentation (schema modeling and ODM patterns).
? JSON Web Token (JWT) concept documentation (token-based authentication).
? bcrypt documentation (password hashing).
? Cloudinary documentation (media upload and delivery).
        ''',
    )

    doc.add_heading("Appendices", level=1)

    doc.add_heading("Appendix A  Screenshots of Application", level=2)
    _add_paragraph(
        doc,
        '''
Attach relevant screenshots here (recommended):
? Home page
? Signup page (with profile upload)
? Login page
? Dashboard (totals, recent transactions, overview chart)
? Income page (income form and chart)
? Expense page (expense form and trend chart)
        ''',
    )

    # Optionally embed project logos if present.
    try:
        repo_root = Path(__file__).resolve().parents[1]
        logo_path = repo_root / "public" / "logo.png"
        if logo_path.exists():
            doc.add_paragraph("Included asset (from project):")
            doc.add_picture(str(logo_path))
    except Exception:
        pass

    doc.add_heading("Appendix B  Sample Data and Reports", level=2)
    _add_paragraph(
        doc,
        '''
Include sample datasets and generated reports here:
? Sample transaction entries (income/expense) for at least one month.
? Dashboard summary outputs (totals, balance, last-30-days overview).
? Any exported reports (future enhancement) such as CSV/PDF.
        ''',
    )

    doc.add_heading("Appendix C  Additional Documentation", level=2)
    _add_paragraph(
        doc,
        '''
Include additional project documentation such as:
? Setup instructions (environment variables: MONGODB_URI, JWT_SECRET, Cloudinary keys).
? Deployment notes (hosting, database provisioning).
? API contract notes (request/response formats for auth and transactions).
? Known issues, limitations, and enhancement backlog.
        ''',
    )

    return doc


def main() -> None:
    meta = ReportMeta()
    doc = build_report(meta)

    repo_root = Path(__file__).resolve().parents[1]
    out_dir = repo_root / "reports"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "SmartExpense_Project_Report.docx"
    try:
        doc.save(out_path)
        print(f"Wrote: {out_path}")
    except PermissionError:
        alt_path = out_dir / "SmartExpense_Project_Report_UPDATED.docx"
        doc.save(alt_path)
        print(f"Wrote: {alt_path} (original report was locked/open)")


if __name__ == "__main__":
    main()

