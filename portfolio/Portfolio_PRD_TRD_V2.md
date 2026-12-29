# Personal Portfolio V2.0 --- PRD & TRD

**Owner:** Avvari Yuva Sai\
**Project:** Personal Technology Portfolio\
**Version:** 2.0\
**Document type:** Product Requirements Document (PRD) + Technical
Requirements Document (TRD)

------------------------------------------------------------------------

# Part 1 --- Product Requirements Document (PRD)

## 1. Product overview

Upgrade the existing personal portfolio into a premium, full-stack,
responsive, editable technology portfolio.

The website should present a professional identity, showcase technical
skills and projects, display education and certifications, and provide a
simple way for recruiters and visitors to make contact.

**Primary objective:** Build a professional online presence that can
grow alongside the owner's education, projects, and career.

## 2. Personal information

  -----------------------------------------------------------------------
  Field                               Details
  ----------------------------------- -----------------------------------
  Name                                Avvari Yuva Sai

  Education                           B.Tech --- CSE (Cyber Security)

  College                             RGMCET, Nandyal

  GitHub                              https://github.com/ayuvasai0605

  LinkedIn                            Editable profile URL

  Experience level                    Beginner / Student Developer

  Career interests                    Cybersecurity, Software
                                      Development, AI and Technology

  Portfolio type                      All-in-One Technology Portfolio
  -----------------------------------------------------------------------

Do not invent qualifications, experience, certifications, achievements,
or skill levels. Use editable placeholders where information has not
been provided.

## 3. Product goals

1.  Create a professional online identity.
2.  Showcase technical skills and proficiency levels accurately.
3.  Present academic and personal projects.
4.  Display certificates and achievements.
5.  Link GitHub and LinkedIn profiles.
6.  Provide a contact and hiring enquiry system.
7.  Allow the owner to update content through an admin dashboard.
8.  Avoid requiring source-code edits for routine content updates.
9.  Make the website responsive, accessible, fast, and SEO-friendly.
10. Support future career growth without requiring a complete redesign.

## 4. Target users

  User            Needs
  --------------- ------------------------------------------------
  Recruiters      Review skills, projects, education, and resume
  Developers      Explore projects, technologies, and GitHub
  Visitors        Learn about the owner and make contact
  Admin / Owner   Manage all portfolio content and settings

## 5. Functional requirements and website modules

### 5.1 Home / Hero section

-   Professional avatar or profile photograph.
-   Name, role, and short introduction.
-   Optional animated role text.
-   Download Resume button.
-   View Projects button.
-   GitHub and LinkedIn links.
-   Editable availability status.
-   Clear navigation to major sections.

### 5.2 About Me

-   Personal introduction.
-   Educational background.
-   Career objectives.
-   Technical interests.
-   Learning journey.
-   Personal strengths.
-   All content editable through the admin dashboard.

### 5.3 Technical Skills

Organize skills into categories:

-   Programming languages.
-   Web development.
-   Cybersecurity tools.
-   Databases.
-   Cloud computing.
-   AI and machine learning.
-   Developer tools.

Requirements:

-   Add, edit, reorder, hide, and delete skills.
-   Show proficiency as Beginner, Intermediate, or Advanced.
-   Do not automatically infer or assign proficiency.
-   Optionally show years of experience only when supplied and verified.

### 5.4 Projects Showcase

Each project should support:

-   Project title.
-   Short and detailed description.
-   Project category.
-   Technologies used.
-   Thumbnail and gallery images.
-   GitHub repository URL.
-   Live demo URL.
-   Project status.
-   Featured flag.
-   Creation or completion date.
-   Draft, published, and archived states.

Include project search, category filters, technology filters, and
project detail pages or case studies.

### 5.5 Certifications and Achievements

Each record should support:

-   Certificate or achievement title.
-   Issuing organization.
-   Issue date.
-   Credential ID, if available.
-   Verification URL, if available.
-   Certificate image or PDF.
-   Description.
-   Visibility and display order.

Do not display unearned or unverified certificates as completed
achievements.

### 5.6 Education and Experience

Education fields:

-   Institution.
-   Degree.
-   Specialization.
-   Start and end dates.
-   Description.
-   Current / completed status.

Experience fields:

-   Organization.
-   Role.
-   Employment type.
-   Start and end dates.
-   Description.
-   Technologies or responsibilities.

Support internships, workshops, volunteering, and professional
experience without requiring that every category be populated.

### 5.7 Resume Manager

-   Upload and replace resume.
-   Store resume securely.
-   Provide a public download link for the currently published resume.
-   Validate file type and size.
-   Allow the admin to preview or verify the file before publishing.

### 5.8 Contact Section

-   Contact form with name, email, subject, and message.
-   Client-side and server-side validation.
-   Spam protection and rate limiting.
-   Success and error messages.
-   Email notification to the owner.
-   Store enquiries in the database.
-   Admin can view and manage submitted messages.

### 5.9 Blog

-   Create, edit, publish, unpublish, and archive posts.
-   Title, slug, summary, body, cover image, tags, and publication date.
-   Support technical articles about cybersecurity, programming, AI, and
    learning.
-   Draft and published states.
-   SEO metadata per post.

### 5.10 Social links

-   Editable GitHub, LinkedIn, and other social URLs.
-   Validate URL formats.
-   Allow the admin to control visibility and display order.

## 6. Admin dashboard requirements

The admin dashboard is a core requirement. Routine content updates must
not require editing source code.

Dashboard modules:

1.  Overview.
2.  Profile management.
3.  About section management.
4.  Project management.
5.  Skills management.
6.  Education management.
7.  Experience management.
8.  Certification management.
9.  Blog management.
10. Resume management.
11. Contact messages.
12. Social links.
13. Website appearance.
14. SEO settings.
15. Analytics.

Admin capabilities:

-   Create, read, update, and delete records where applicable.
-   Upload and manage images and documents.
-   Reorder content.
-   Preview drafts.
-   Publish and unpublish content.
-   Archive records without permanently deleting them where appropriate.
-   See clear validation and error messages.
-   Confirm destructive actions.

Public pages must show published content only. Draft and archived
content must not be publicly exposed.

## 7. User roles and permissions

  Role        Permissions
  ----------- -------------------------------------------
  Visitor     View published portfolio content
  Recruiter   View public content and submit an enquiry
  Admin       Manage all portfolio content and settings

Admin access must use secure authentication. Do not provide public
registration for admin accounts unless explicitly required.

## 8. Advanced add-ons

  -----------------------------------------------------------------------
  Feature                 Description             Priority
  ----------------------- ----------------------- -----------------------
  Admin dashboard         Full content management Must

  GitHub integration      Public repositories and Must
                          repository details      

  Resume manager          Upload and replace      Must
                          resume                  

  Dark/light mode         Theme switching         Must

  Project filtering       Search and filter       Must
                          projects                

  Certificate gallery     Display certificates    Must
                          and credentials         

  SEO management          Editable metadata       Must

  Visitor analytics       Track page visits and   Should
                          activity                

  Blog system             Publish technical       Should
                          articles                

  Project case studies    Detailed project        Should
                          documentation           

  Career timeline         Education and career    Should
                          journey                 

  Contact notifications   Email alerts for        Should
                          enquiries               

  Command palette         Quick navigation with   Should
                          Ctrl+K                  

  QR profile              QR code linking to      Should
                          portfolio               

  Testimonials            Display genuine         Could
                          recommendations         

  Changelog               Show recent portfolio   Could
                          updates                 

  AI portfolio assistant  Answer from approved    Could
                          public portfolio        
                          content                 

  PWA support             Installable website     Could
                          experience              

  Multilingual support    English and Telugu      Could

  Custom cursor           Optional visual         Could
                          enhancement             
  -----------------------------------------------------------------------

## 9. Non-functional requirements

-   Responsive on mobile, tablet, laptop, and desktop.
-   Fast initial page loading.
-   Accessible navigation and readable contrast.
-   Secure authentication and authorization.
-   Database backups and recovery planning.
-   Optimized images and lazy loading where appropriate.
-   Search-engine-friendly page structure.
-   No known broken links.
-   Maintainable, documented code.
-   Graceful error handling.
-   Avoid animations that harm accessibility or performance.

## 10. Design requirements

-   Premium, modern technology portfolio.
-   Dark theme by default, with optional light theme.
-   Deep navy/near-black backgrounds with teal and sky-blue accents ("Midnight Teal" palette).
-   Headings use Space Grotesk. Body text uses Plus Jakarta Sans.
-   Consistent typography, spacing, and component styles.
-   All content is visible on load. Scroll effects must not hide text or cards.
-   Professional profile image.
-   Clean project cards and certificate gallery.
-   Responsive navigation.
-   Subtle transitions rather than excessive animation.
-   Accessible contrast and keyboard navigation.
-   Avoid visual clutter and unnecessary 3D effects.

## 11. Product acceptance criteria

The product is ready for release when:

-   Homepage displays accurate personal information.
-   Navigation links work.
-   Mobile, tablet, and desktop layouts work.
-   Admin login is protected.
-   Admin can add, edit, publish, archive, and delete projects.
-   Admin can manage skills and profile information.
-   Admin can upload and replace certificates and resume.
-   Resume download works.
-   GitHub integration displays valid public data or shows a graceful
    fallback.
-   Contact form validates and stores enquiries.
-   Contact notifications work when configured.
-   Visitors cannot access admin functions or private data.
-   Theme switching works.
-   SEO metadata is configured.
-   No critical build, console, or server errors remain.

------------------------------------------------------------------------

# Part 2 --- Technical Requirements Document (TRD)

## 12. Recommended technology stack

  Layer                Recommended technology
  -------------------- -------------------------------------
  Frontend             Next.js + React
  Language             TypeScript
  Styling              Tailwind CSS
  UI components        shadcn/ui
  Icons                Lucide React
  Animation            Framer Motion
  Backend              Next.js API routes / Server Actions
  Database             Supabase PostgreSQL
  Authentication       Supabase Auth
  File storage         Supabase Storage
  GitHub integration   GitHub REST API
  Email                Resend
  Charts               Recharts
  Validation           Zod
  Forms                React Hook Form
  Hosting              Vercel
  Version control      GitHub

**Compatibility rule:** First inspect the existing project. If it
already uses a working stack, retain it where practical. Do not migrate
frameworks, replace dependencies, or delete working features without
explaining the impact and obtaining approval.

## 13. System architecture

``` mermaid
flowchart TD
    A[Visitor / Recruiter] --> B[Portfolio Website]
    B --> C[Frontend - Next.js]
    C --> D[Public Pages]
    C --> E[Admin Dashboard]
    D --> F[Published Portfolio Content]
    E --> G[Authentication]
    G --> H[Backend Services]
    F --> H
    H --> I[PostgreSQL Database]
    H --> J[File Storage]
    C --> K[GitHub API]
    C --> L[Contact API]
    L --> M[Email Notifications]
    C --> N[Vercel Hosting]
```

## 14. Database design

Recommended tables:

  Table              Purpose
  ------------------ ---------------------------------------------------
  profiles           Personal profile information
  skills             Technical skills and proficiency
  projects           Project information
  project_images     Project screenshots and galleries
  certifications     Certificates and achievements
  education          Academic details
  experience         Work and internship history
  social_links       Social media URLs
  blog_posts         Technical articles
  contact_messages   Contact enquiries
  site_settings      Theme and website settings
  testimonials       Recommendations
  analytics_events   Website activity, subject to privacy requirements

### 14.1 Example SQL --- profiles

``` sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  full_name TEXT NOT NULL,
  headline TEXT,
  bio TEXT,
  avatar_url TEXT,
  resume_url TEXT,
  email TEXT,
  location TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 14.2 Example SQL --- skills

``` sql
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT,
  proficiency TEXT,
  display_order INTEGER DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE
);
```

### 14.3 Example SQL --- projects

``` sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  technologies TEXT[],
  github_url TEXT,
  live_url TEXT,
  image_url TEXT,
  status TEXT DEFAULT 'draft',
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

These are starting examples, not a complete production migration. Add
foreign keys, constraints, indexes, timestamps, ownership rules, and
appropriate validation before deployment.

## 15. Frontend project structure

``` text
portfolio/
├── app/
│   ├── page.tsx
│   ├── about/
│   ├── skills/
│   ├── projects/
│   ├── certifications/
│   ├── education/
│   ├── experience/
│   ├── blog/
│   ├── contact/
│   ├── admin/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── skills/
│   │   ├── certificates/
│   │   └── settings/
│   └── api/
├── components/
│   ├── navbar/
│   ├── footer/
│   ├── hero/
│   ├── project-card/
│   ├── skill-card/
│   ├── certificate-card/
│   ├── contact-form/
│   └── ui/
├── lib/
│   ├── supabase/
│   ├── github/
│   ├── validation/
│   └── utils/
├── types/
├── hooks/
├── public/
└── package.json
```

Adapt this structure to the existing codebase instead of forcing a
migration solely to match the example.

## 16. API requirements

  Method   Endpoint                Function
  -------- ----------------------- ---------------------------------
  GET      `/api/profile`          Get public profile
  PUT      `/api/profile`          Update profile (admin only)
  GET      `/api/projects`         Get published projects
  POST     `/api/projects`         Add project (admin only)
  PUT      `/api/projects/:id`     Update project (admin only)
  DELETE   `/api/projects/:id`     Delete project (admin only)
  GET      `/api/skills`           Get visible skills
  POST     `/api/skills`           Add skill (admin only)
  GET      `/api/certifications`   Get published certificates
  POST     `/api/contact`          Submit enquiry
  GET      `/api/github`           Retrieve public GitHub data
  GET      `/api/analytics`        Retrieve analytics (admin only)

All write operations must verify admin authorization on the server.
Validate request bodies and return consistent error responses. Do not
expose draft content, private messages, or secret configuration through
public endpoints.

## 17. Security requirements

-   Secure admin authentication.
-   Enable and correctly configure Supabase Row Level Security (RLS).
-   Protect admin routes and server-side write operations.
-   Validate all inputs on the server.
-   Restrict file upload types and sizes.
-   Store secrets in environment variables.
-   Never expose Supabase service-role keys in frontend code.
-   Apply rate limiting and spam protection to contact forms.
-   Protect against XSS and SQL injection.
-   Use secure session and cookie handling.
-   Apply least-privilege database permissions.
-   Avoid exposing private contact messages.
-   Keep dependencies updated and review security advisories.

## 18. Environment variables

Example `.env.example`:

``` env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=

GITHUB_USERNAME=ayuvasai0605
GITHUB_TOKEN=

RESEND_API_KEY=

NEXT_PUBLIC_SITE_URL=
```

Use only the variables required by the selected implementation. Keep
real secrets in local environment configuration and hosting-provider
secret settings. Never commit `.env` files containing secrets to GitHub.

## 19. GitHub integration

-   Use the GitHub API to retrieve public repository information.
-   Display repository name, description, language, URL, and selected
    metadata when available.
-   Provide a graceful fallback if the API is unavailable or
    rate-limited.
-   Cache responses appropriately.
-   Never expose a private token to the browser.
-   Do not claim private repository access unless separately and
    securely configured.

## 20. Performance and SEO

Targets:

  Metric                   Target
  ------------------------ ----------------------------
  Lighthouse Performance   90+
  Accessibility            95+
  SEO                      95+
  Best Practices           95+
  Responsive layouts       All supported screen sizes
  Known broken links       Zero

Implementation requirements:

-   Optimize and appropriately size images.
-   Use modern image formats where supported.
-   Lazy-load below-the-fold media.
-   Avoid unnecessary client-side JavaScript.
-   Configure page titles and descriptions.
-   Add `sitemap.xml`.
-   Add `robots.txt`.
-   Add Open Graph metadata.
-   Add structured data where appropriate.
-   Use semantic HTML and accessible labels.
-   Monitor Core Web Vitals after deployment.

Scores are targets, not guarantees.

## 21. Testing strategy

### Functional testing

-   Verify public navigation.
-   Test all CRUD operations.
-   Test publishing and draft visibility.
-   Test uploads and downloads.
-   Test GitHub integration and fallback states.
-   Test contact submission and notifications.
-   Test theme switching.

### Security testing

-   Verify unauthorized users cannot access admin routes.
-   Verify database RLS policies.
-   Verify private data is not exposed.
-   Test input validation and file upload restrictions.
-   Test rate limiting.

### Responsive and accessibility testing

-   Test mobile, tablet, and desktop sizes.
-   Test keyboard navigation.
-   Test focus indicators.
-   Check contrast and form labels.
-   Test with screen-reader-friendly semantics.

### Deployment testing

-   Run production build.
-   Verify environment variables.
-   Test database connectivity.
-   Test production routes.
-   Check logs for critical errors.
-   Verify the deployed domain and HTTPS.

## 22. Development roadmap

  Phase   Work                                 Deliverable
  ------- ------------------------------------ -------------------------------
  1       Audit existing project               Audit report and change plan
  2       UI redesign and responsive layout    Updated public interface
  3       About, skills, projects, education   Core portfolio pages
  4       Authentication and admin dashboard   Protected CMS
  5       Database and file storage            Persistent content management
  6       GitHub and contact integration       Working integrations
  7       Blog, certificates, resume manager   Advanced content modules
  8       SEO and analytics                    Discoverability and reporting
  9       AI assistant and PWA                 Optional enhancements
  10      Testing and deployment               Verified production release

## 23. Final deliverables

1.  Updated source code.
2.  Working public portfolio.
3.  Working protected admin dashboard.
4.  Database schema and migrations.
5.  Storage configuration.
6.  Environment variable documentation.
7.  Local setup instructions.
8.  Deployment instructions.
9.  Testing report.
10. List of completed features.
11. List of known limitations and remaining tasks.

------------------------------------------------------------------------

# Part 3 --- Master Implementation Prompt

Use this prompt with Freebuff or your chosen AI development tool when
updating the existing portfolio.

## Master prompt

Upgrade my existing personal portfolio into a premium, full-stack,
responsive, editable technology portfolio.

### Personal information

-   Name: Avvari Yuva Sai
-   Education: B.Tech --- CSE (Cyber Security)
-   College: RGMCET, Nandyal
-   GitHub: https://github.com/ayuvasai0605
-   LinkedIn: Keep editable.
-   Professional level: Beginner / Student Developer.
-   Career interests: Cybersecurity, Software Development, AI and
    Technology.

### Mandatory instructions

1.  First inspect the complete existing project and understand its
    architecture, dependencies, routes, and current features.
2.  Preserve working functionality and existing project data.
3.  Identify bugs, incomplete features, security issues, and design
    problems.
4.  Upgrade the existing project rather than creating an unrelated
    replacement.
5.  Do not hardcode content that should be editable.
6.  Manage all important portfolio content through the admin dashboard.
7.  Do not invent personal information, achievements, certificates,
    experience, or skills.
8.  Use editable placeholders for information not yet provided.
9.  Explain major architectural changes and breaking-change risks before
    implementing them.
10. Work phase by phase and test each feature before marking it
    complete.

### Required modules

-   Professional homepage and hero section.
-   About Me.
-   Technical skills with categories and proficiency levels.
-   Projects showcase with search and filters.
-   Project detail pages and case studies.
-   Certifications and achievements gallery.
-   Education and experience timeline.
-   Resume upload and download.
-   GitHub integration.
-   Editable LinkedIn and social links.
-   Technical blog.
-   Contact form and email notifications.
-   Dark/light mode.
-   Responsive navigation and footer.

### Advanced features

-   Secure admin dashboard.
-   Database-backed content management.
-   Project and skills CRUD.
-   Certificate and image upload management.
-   Resume replacement.
-   Draft, published, and archived states.
-   SEO settings.
-   Visitor analytics.
-   QR code profile sharing.
-   Command palette with Ctrl+K.
-   GitHub activity section.
-   Optional AI portfolio assistant.
-   Optional PWA support.

### Technical preferences

Prefer Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Supabase
PostgreSQL, Supabase Auth, Supabase Storage, GitHub API, and Vercel.

Inspect the existing project before choosing or changing technologies.
Reuse a suitable existing stack if it is already working.

### UI/UX

-   Premium modern technology portfolio.
-   Professional dark theme and optional light theme ("Midnight Teal").
-   Clean typography and consistent spacing.
-   Teal and sky-blue accents.
-   Responsive design.
-   Accessible components.
-   Subtle animations.
-   Fast loading.
-   No unnecessary visual clutter.
-   All content is visible as soon as it renders. Do not hide cards or text until scroll.

### Design system (implemented)

-   Theme name: Midnight Teal.
-   Dark theme colours: background `#060b10`, surface `#0a1219`, text `#e9f2f5`, muted text `#a3b5c0`, faint text `#7e919e`, accent teal `#0d9488` and `#0e7490`, highlight mint `#5eead4`, info sky `#38bdf8`, line `rgba(148, 200, 220, 0.16)`.
-   Light theme colours: background `#f1f7f6`, text `#0f2024`, muted text `#40585f`, faint text `#647c84`, accent teal `#0f766e` and `#0e7490`, info `#0369a1`, line `rgba(15, 118, 110, 0.22)`.
-   Fonts: Space Grotesk for headings (weights 400 to 700). Plus Jakarta Sans for body text (weights 400 to 700).
-   Tokens are CSS custom properties in `public/css/styles.css` and `public/css/admin.css`.
-   Light theme uses `:root[data-theme="light"]`. The theme button stores the choice in `localStorage` (key: `theme`).
-   Cards use glass surfaces, 20 px radius, soft teal shadows, and lift on hover.
-   Content visibility: the `.reveal` class is visible by default. The site does not hide text or cards until scroll.
-   Admin dashboard uses the same palette and fonts as the public site.

### Security

-   Secure admin authentication.
-   Protected admin routes and server-side operations.
-   Database RLS.
-   Input validation.
-   Secure file uploads.
-   Environment variables for secrets.
-   No exposed service-role keys.
-   Contact form rate limiting and spam protection.

### Implementation phases

1.  Audit existing project.
2.  Report bugs and missing features.
3.  Propose architecture and database changes.
4.  Implement responsive frontend.
5.  Implement backend and database.
6.  Build admin dashboard.
7.  Integrate GitHub and contact services.
8.  Implement advanced features.
9.  Test functionality, security, and responsiveness.
10. Deploy and verify production.

### Final rule

Do not deliver only a beautiful static UI. Deliver a functional,
database-connected, editable portfolio platform.

All important content must be manageable through the admin dashboard
without modifying source code.

Do not mark a feature complete until it has been implemented and tested.
At the end, provide setup instructions, deployment instructions, a
testing report, completed features, and remaining tasks.
