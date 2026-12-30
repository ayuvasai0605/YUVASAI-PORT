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
-   Light theme by default, with an optional dark theme.
-   Light backgrounds with blue, violet and cyan accents ("Midnight Light" palette).
-   Headings use Manrope. Body text uses Inter. Plus Jakarta Sans is available for accents.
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

## 23. Final Portfolio Upgrade Addendum

This addendum records the final upgrade requested for the existing portfolio. It does not replace the earlier requirements. It refines the homepage, project showcase, resume section and contact section.

### Priority 1 - Professional homepage

- Professional hero section with profile image, prominent name, short introduction, animated role text and a professional status indicator.
- Animated role text cycles through: Cybersecurity Student, Aspiring Software Developer, Technology Enthusiast.
- Three prominent action buttons: Explore My Projects, Download Resume, Contact Me.
- Social icons for GitHub and LinkedIn. All buttons and icons must work.

### Priority 2 - Advanced project showcase

- Modern project cards with screenshot or thumbnail, name, short description, technologies, category, development status, GitHub repository button, live demo button when available, and View Details button.
- Project category filters, search, featured projects, individual detail view, image preview, responsive layout and smooth hover effects.
- Add, edit, delete and reorder projects through the admin dashboard. No fake project data or links.

### Priority 3 - Professional resume section

- Dedicated resume section with attractive preview, Download Resume PDF button, Open Resume in New Tab button, file name, last updated date, professional download icon, responsive PDF preview where supported, and fallback download link.
- Admin can upload, replace, preview and remove the resume. Validate file type and size. The download must use the uploaded file.

### Priority 4 - Interactive contact section

- Professional clickable icon cards for Email, Phone, Location, GitHub, LinkedIn, LeetCode and College.
- Each card has a visible icon, label, contact information or profile URL, external-link indicator where needed, hover animation, blue/violet/cyan accent and rounded design.
- Email opens mailto, Phone opens tel, Location opens Google Maps for Nandyal, GitHub opens the GitHub profile, LinkedIn opens the LinkedIn profile, LeetCode opens the LeetCode profile, College opens the RGMCET location in Google Maps.
- The whole card is clickable. Use stored admin data. Hide missing cards. Use safe external links, keyboard focus and focus indicators. Keep the contact form working.

### Visual design

- Light theme by default, optional dark mode, blue, violet and cyan accents, premium appearance, modern Lucide-style icons, fade-up animations, subtle hover effects, sticky navigation, active section indicator, scroll progress bar, consistent typography, clean cards, responsive design.
- Avoid excessive animation, unnecessary libraries and distracting effects.

### Admin dashboard

- Everything stays editable through the existing admin dashboard. Manage homepage introduction, profile image, professional roles, projects and screenshots, project links and technologies, resume PDF, email and phone, social URLs, location and college details, contact section visibility, button labels and destinations.
- All changes persist in the existing PostgreSQL database.

### Technical requirements

- Preserve existing Express and PostgreSQL architecture. Do not migrate the database.
- Preserve authentication and admin permissions. Keep security headers, CSP, CSRF protection and rate limiting.
- Validate uploads. Protect against XSS and unsafe URLs. Keep SEO metadata and sitemap. Optimize images and loading. Keep essential content if JavaScript fails.

### Testing

- Test all four priorities on desktop, tablet and mobile (390 x 844), keyboard navigation, browser console, network errors, database persistence and admin CRUD operations.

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

# Part 3 --- Master Implementation Prompt (Updated)

Use this prompt with Freebuff or your chosen AI development tool when
updating the existing portfolio.

## Master prompt

# MASTER PROMPT: COMPLETE PERSONAL PORTFOLIO REDESIGN, REFINEMENT & UPGRADE

## Project: Avvari Yuva Sai – Personal Technology Portfolio

### Role

Act as an expert UI/UX designer, frontend developer, backend developer, database architect, and cybersecurity engineer.

Your task is to audit, redesign, improve, and upgrade my existing personal portfolio website into a premium, professional, modern, responsive, and fully manageable portfolio.

Do not just suggest improvements. Implement them in the existing project wherever possible.

## 1. Personal Information

Use the following verified information:

- Name: Avvari Yuva Sai
- Education: B.Tech – Computer Science and Engineering (Cyber Security)
- Institution: RGMCET, Nandyal
- GitHub: https://github.com/ayuvasai0605
- LinkedIn: Editable through the admin dashboard.
- Career interests: Cybersecurity, Software Development, Artificial Intelligence, and Web Development.
- Experience level: Beginner / Student Developer.

Do not invent personal achievements, work experience, certificates, technical skills, project results, or qualifications.

All personal information must be editable through the admin dashboard.

## 2. Existing Project Audit – Mandatory First Step

Before implementation, inspect the complete existing repository.

Audit the following:

- Project structure.
- Frontend technologies.
- Backend technologies.
- Database and database schema.
- API endpoints.
- Authentication.
- Admin dashboard.
- Existing website pages.
- Current features.
- Deployment configuration.
- Security and performance.

The previous audit identified Express, PostgreSQL (Neon), and vanilla HTML/CSS/JavaScript. Verify that these are still the actual technologies before making changes.

### Important rules

1. Preserve the existing working architecture wherever practical.
2. Do not migrate frameworks or databases unnecessarily.
3. Do not delete existing content or database records.
4. Do not break existing APIs or functionality.
5. Back up important data before database modifications.
6. Fix existing errors before adding complicated new features.
7. Ask for approval before destructive changes or major migrations.

First provide a concise audit report, then proceed with implementation.

## 3. Complete UI/UX Redesign

### Design direction

Create a premium, clean, modern technology portfolio inspired by professional developer portfolios and high-quality SaaS interfaces.

**Default design: Attractive Light Theme.**

The website should feel bright, elegant, professional, and visually impressive.

### Primary colour palette

| Element | Colour |
|---|---|
| Main background | #F7F9FC |
| Section background | #EEF3FA |
| Card background | #FFFFFF |
| Primary text | #172033 |
| Secondary text | #64748B |
| Primary blue | #2563EB |
| Secondary violet | #7C3AED |
| Highlight cyan | #06B6D4 |
| Borders | #E2E8F0 |
| Success | #16A34A |

Use blue-to-violet gradients selectively.

### Background design

- Soft gradient backgrounds.
- Subtle abstract technology patterns.
- Light grid textures.
- Elegant section transitions.
- Soft shadows.
- Clean white surfaces.
- Balanced whitespace.

Avoid excessive gradients, unnecessary animations, and cluttered layouts.

### Typography

Use modern fonts such as:

- Inter.
- Manrope.
- Plus Jakarta Sans.

Maintain consistent font sizes, spacing, weights, and line heights.

### Theme settings

- Light mode must load by default.
- Add an optional dark-mode toggle.
- Create a separate professional dark palette.
- Ensure readable contrast in both modes.
- Persist the user's theme preference where supported.

## 4. Website Pages and Sections

### A. Home / Hero

Create an impressive first section containing:

- My name.
- Professional introduction.
- Student developer title.
- Profile image or professional avatar.
- Short description.
- View Projects button.
- Download Resume button.
- GitHub link.
- LinkedIn link.
- Subtle background animations.

### B. About Me

Include editable information about:

- Academic background.
- Technical interests.
- Career goals.
- Personal introduction.
- Professional objectives.

### C. Technical Skills

Organize skills into:

- Programming Languages.
- Web Development.
- Cybersecurity.
- Databases.
- Development Tools.
- Cloud Technologies.
- Artificial Intelligence.

Use attractive skill cards, icons, and category filters.

Only display skills that have been confirmed. Do not create fake proficiency percentages.

### D. Projects

Create modern project cards with:

- Project title.
- Project thumbnail.
- Description.
- Technology stack.
- Features.
- GitHub repository.
- Live demo.
- Project status.
- Detailed project information.

Include project search, category filtering, and featured projects.

### E. Education

Display institution, degree, department, academic period, and other verified details.

### F. Certifications

Support certificate title, issuing organization, issue date, credential ID, verification link, and certificate image or PDF.

### G. Experience

Support internships, training, workshops, and professional experience.

Do not display fabricated experience.

### H. Achievements

Provide editable entries for verified academic, technical, and professional achievements.

### I. Resume

Include:

- Resume preview.
- Download option.
- Resume upload through admin.
- Mobile-friendly viewing.

### J. Contact

Include:

- Name.
- Email.
- Subject.
- Message.
- Submit button.
- Contact details.
- Social links.

Implement validation, spam protection, success messages, and error handling.

### K. Footer

Include navigation links, social links, email, short introduction, and copyright information.

## 5. Advanced Features

Add the following features in a practical and maintainable way.

### GitHub integration

GitHub: https://github.com/ayuvasai0605

Display selected public repositories, descriptions, languages, and repository links.

Handle API limits and failures gracefully.

### Technical blog

Create a blog system with:

- Article creation and editing.
- Categories and tags.
- Search.
- Draft and published states.
- Individual article pages.

### Project case studies

Support detailed project documentation covering:

- Problem statement.
- Solution.
- Architecture.
- Technologies.
- Implementation.
- Screenshots.
- Results.
- Future improvements.

### Command palette

Add Ctrl+K keyboard navigation with shortcuts to the main website sections.

### QR code

Generate a downloadable QR code that opens my portfolio.

### Analytics

Create an admin analytics page showing available metrics such as visits, popular pages, project views, and contact submissions.

Respect visitor privacy.

### AI portfolio assistant

Optionally implement an AI assistant that answers questions using verified, published portfolio information only.

Protect API keys and apply suitable usage limits.

### PWA

If compatible with the existing project, implement installability, a web app manifest, icons, and safe caching.

Never cache private admin information.

### Other improvements

Consider:

- Testimonials.
- Project changelog.
- Custom 404 page.
- Search functionality.
- Back-to-top button.
- Social sharing previews.
- Sitemap.
- Robots.txt.

Prioritize useful features over unnecessary complexity.

## 6. Admin Dashboard Redesign

Redesign the admin dashboard using a professional light interface.

### Visual design

- White sidebar.
- Light grey background.
- White content cards.
- Blue primary buttons.
- Professional icons.
- Clean tables.
- Consistent forms.
- Responsive layout.

### Admin modules

1. Dashboard Overview.
2. Profile Management.
3. About Me.
4. Skills.
5. Projects.
6. Project Images.
7. Education.
8. Certifications.
9. Experience.
10. Achievements.
11. Blog.
12. Resume.
13. Contact Messages.
14. Social Links.
15. Appearance Settings.
16. Theme Settings.
17. SEO Settings.
18. Analytics.
19. Account Settings.
20. Security Settings.

### Required functionality

Where relevant, support:

- Create.
- View.
- Edit.
- Delete.
- Search.
- Filter.
- Sort.
- Reorder.
- File uploads.
- Form validation.
- Confirmation messages.
- Error handling.

Support draft, published, and archived states where appropriate.

The admin dashboard must control the content displayed on the public portfolio.

I must be able to update my information without editing source code.

## 7. Backend and Database Improvements

Inspect the existing backend and database before making changes.

Improve:

- API organization.
- Database relationships.
- Input validation.
- Error handling.
- Authentication.
- Authorization.
- File uploads.
- Contact form processing.
- Database performance.
- Backup and recovery.

Use secure parameterized database queries.

Avoid unnecessary database migrations.

Do not expose credentials, passwords, API keys, or private information in frontend code.

## 8. Cybersecurity Requirements

Implement or verify:

- Secure admin authentication.
- Proper authorization.
- Secure password hashing.
- Session security.
- Rate limiting.
- Input validation.
- XSS protection.
- SQL injection protection.
- CSRF protection where applicable.
- Secure HTTP headers.
- File upload validation.
- Environment variable protection.
- Secure error handling.
- Dependency security checks.

Protect all admin-only routes and data.

## 9. SEO Improvements

Implement or verify:

- Unique page titles.
- Meta descriptions.
- Semantic HTML.
- Open Graph tags.
- Social sharing previews.
- Canonical URLs.
- Sitemap.xml.
- Robots.txt.
- Structured data where appropriate.
- Image alt text.
- Clean URLs.

Use verified personal information naturally in page metadata.

## 10. Responsive Design

Ensure proper display on:

- Mobile: 320px–430px.
- Tablets: 768px.
- Laptops: 1024px–1440px.
- Large desktops: 1600px and above.

Test navigation, cards, images, tables, forms, admin pages, and footer.

Prevent horizontal overflow and broken layouts.

## 11. Performance and Accessibility

### Performance

- Optimize images.
- Use lazy loading.
- Reduce unnecessary JavaScript.
- Optimize fonts.
- Minimize unnecessary network requests.
- Improve page-loading speed.
- Prevent layout shifts.
- Optimize database queries.

### Accessibility

- Use semantic HTML.
- Support keyboard navigation.
- Provide visible focus indicators.
- Use proper form labels.
- Maintain sufficient contrast.
- Add meaningful image descriptions.
- Support reduced-motion preferences.

Aim for strong Lighthouse performance, accessibility, SEO, and best-practice scores.

## 12. Implementation Order

Follow this sequence:

**Phase 1:** Audit the existing repository and document the findings.

**Phase 2:** Establish the design system, colours, typography, spacing, and reusable components.

**Phase 3:** Redesign the public-facing frontend.

**Phase 4:** Redesign and test the admin dashboard.

**Phase 5:** Fix backend, database, security, and API issues.

**Phase 6:** Add advanced features according to priority and compatibility.

**Phase 7:** Perform complete functional, responsive, and security testing.

**Phase 8:** Optimize SEO, accessibility, performance, and deployment.

Do not leave the main website unfinished while working on optional advanced features.

## 13. Testing Requirements

Verify all of the following before completion:

- Homepage loads correctly.
- Navigation works.
- Light theme is the default.
- Optional dark theme works.
- All sections display correct content.
- Admin authentication works.
- Unauthorized access is blocked.
- CRUD operations work.
- Uploads work.
- Resume downloads correctly.
- Contact form works.
- GitHub integration handles errors.
- Responsive layouts work.
- SEO files are accessible.
- No major console errors.
- No broken links.
- Existing content and database records are preserved.
- Deployment works correctly.

Never report an untested feature as completed.

## 14. Final Delivery Report

After implementation, provide:

1. Existing project audit.
2. Design changes.
3. Pages redesigned.
4. Admin dashboard improvements.
5. Backend changes.
6. Database changes.
7. Security improvements.
8. New features.
9. Bugs fixed.
10. Testing results.
11. Remaining issues.
12. Deployment status.
13. Instructions for updating portfolio content.

Clearly identify features that require external API keys, accounts, subscriptions, or manual configuration.

## FINAL INSTRUCTIONS

My desired portfolio must be:

- Premium.
- Modern.
- Professional.
- Attractive.
- Technology-focused.
- Responsive.
- Secure.
- Fast.
- Fully editable.

**Visual priority:** Attractive light-colour frontend with white surfaces, soft blue backgrounds, violet accents, subtle gradients, clean typography, and professional cards.

**Secondary option:** A complete, attractive dark mode.

**Technical priority:** Preserve existing working functionality, protect existing data, fix real errors, and improve the existing architecture without unnecessary migrations.

Start by auditing the existing project. Then implement the improvements systematically. Complete the actual work wherever project access permits, rather than only providing recommendations.


---

## Animation and Scrolling Upgrade (Premium Motion System)

### Primary effects
1. Fade-up reveal: 20-30px upward, 500-700ms, ease-out, viewport trigger.
2. Staggered reveal: 80-120ms intervals for cards, skills, certifications, timeline, blog, achievements.
3. Smooth sticky navbar: translucent/blur on scroll, soft shadow, active-section indicator, animated underline.
4. Scroll progress bar: ~3px, blue-to-violet gradient, fixed top, above navbar.

### Coverage
Home, About, Skills, Technologies, Projects, GitHub, Blog, Education, Certifications, Experience, Achievements, Resume, Contact, Footer.

### Hero
Staggered heading, fade-up intro, animated role text, gentle profile image reveal, floating decorative elements, CTA appearance, gradient movement, scroll-down indicator. Role descriptions: Cybersecurity Enthusiast, Student Developer, Technology Learner. No exaggerated experience.

### Interactions
Project cards: fade-up, stagger, hover elevation, image zoom, border transitions, animated badges, button interactions.
Skills/tech: staggered reveals, icon scale, category transitions, hover elevation, animated badges. No fake percentages.
About/profile: image fade-up, intro reveal, info-card entrance, decorative movement, heading animation.
Education/certifications: animated timeline line, fade-up items, staggered cards, marker animation, cert preview. Mobile-friendly.
Buttons: hover lift, press scale, gradient transitions, animated arrows, focus states, loading, success/error transitions. No excessive bounce.
Background: slow blue/violet orbs, floating shapes, light grid, soft gradients. No heavy particles.
Footer: reveal content, subtle social icons, back-to-top interaction.

### Animation design system
| Interaction | Duration |
|---|---:|
| Button hover | 150-250ms |
| Card hover | 200-300ms |
| Navbar transition | 200-300ms |
| Text reveal | 400-650ms |
| Section reveal | 500-700ms |
| Stagger interval | 80-120ms |
| Background movement | 6-12s |

Easing: `cubic-bezier(0.22, 1, 0.36, 1)`. CSS variables for durations/easing.

### Technical rules
CSS transforms and opacity, Intersection Observer, passive scroll listeners, requestAnimationFrame only when needed, no heavy libraries, no layout-property animation, no permanent content hiding, proper cleanup, preserve existing architecture. Content visible if JavaScript fails.

### Mobile
Responsive scrolling, reduced background complexity, no heavy parallax, smooth touch, no horizontal overflow, navbar must not cover headings, avoid slow-device performance issues.

### Accessibility
Respect `prefers-reduced-motion`: disable decorative movement, reduce parallax, reduce durations, avoid auto text movement, keep content accessible, keep keyboard navigation and focus indicators.

### Testing
Initial load, scroll down/up, sticky navbar, active indicator, scroll progress accuracy, fade-up reveals, staggered cards, project hover, theme switching, mobile nav, reduced motion, screen sizes, performance/console errors. Fix flicker, overlap, lag, broken transitions, layout shifts.
# Part 4 --- PRD Addendum: Yuvasai AI Recruiter Assistant and Homepage Resume CTA

## 24. Overview

This addendum upgrades the existing portfolio assistant into the Yuvasai AI Recruiter Assistant and replaces the homepage primary CTA with a resume action. The existing architecture, database, admin dashboard, authentication, security, and features are preserved.

## 25. Yuvasai AI Recruiter Assistant

### 25.1 Floating assistant button

- A modern floating button sits at the bottom-right corner.
- The button shows a professional AI bot icon and the label "Ask Yuvasai AI".
- The button has a subtle breathing animation and blue, violet, and cyan accents.
- A small welcome tooltip appears on the first visit.
- The button must not cover important portfolio content.
- Clicking the button opens the chat interface.

### 25.2 Premium chat interface

The chat interface includes:

- Header: Yuvasai AI Assistant.
- Subtitle: Your guide to my portfolio.
- Online indicator when available.
- Minimize button.
- Close button.
- Clear conversation button.
- Current-session chat history.
- User and assistant message bubbles.
- Typing indicator.
- Message input.
- Send button.
- Enter sends the message.
- Shift + Enter inserts a new line.

### 25.3 Welcome screen and suggested questions

On open, the assistant shows:

"Hello! I'm Yuvasai AI. I can help you explore my portfolio, projects, skills and professional profile. What would you like to know?"

The following clickable questions are shown, and clicking one sends it:

1. Introduce Avvari Yuva Sai.
2. What technical skills does he have?
3. Explain his projects.
4. What technologies does he use?
5. Show his GitHub profile.
6. Is he available for internships?
7. How can I contact him?

### 25.4 AI knowledge source

The assistant uses the existing portfolio database as the primary source of truth. It understands:

- Personal introduction.
- B.Tech education.
- College details.
- Cyber Security background.
- Technical skills.
- Programming languages.
- Tools and technologies.
- Projects and their objectives.
- Project features and implementation.
- GitHub repositories.
- Certifications.
- Achievements.
- Resume information.
- Career interests.
- Internship interests.
- Contact information.

For project questions, the assistant explains:

- Project name.
- Problem being solved.
- Project objective.
- Main features.
- Technologies used.
- GitHub link.
- Live demo link, if available.

The assistant never invents personal details, skills, achievements, experience, or certifications. If information is missing, it replies: "This information has not been added to the portfolio yet." It does not claim professional experience when the portfolio identifies the owner as a student or beginner.

### 25.5 Recruiter Mode

A special Recruiter Mode option generates a concise professional overview containing:

- Education.
- Technical interests.
- Verified skills.
- Featured projects.
- Career interests.
- Resume link.
- Contact links.

All information must be factual and professional.

### 25.6 Interactive action cards

Assistant responses may include clickable action cards:

- View Resume.
- Explore Projects.
- Visit GitHub.
- Visit LinkedIn.
- Contact Me.

Cards use actual URLs from the existing database. External links open safely in a new tab.

### 25.7 Smart chatbot experience

The assistant implements:

- Loading indicator.
- Duplicate submission prevention.
- Readable long responses.
- Retry option after failed responses.
- Friendly AI service unavailable message.
- New conversation option.
- Responsive mobile interface.
- Keyboard accessibility.

### 25.8 Backend and AI integration

The existing AI engine and database integration are reused. If an AI provider is configured, the existing server-side integration is used. If not, a useful local fallback based on actual portfolio data is used.

Rules:

- API keys are never exposed in frontend JavaScript.
- User input is validated.
- Message length is limited.
- Rate limiting is applied.
- API errors are handled safely.
- Private information is protected.
- Admin credentials, passwords, database credentials, and private messages are never exposed.

### 25.9 Admin dashboard integration

The assistant uses updated information from the existing portfolio database. Updates to skills, projects, education, achievements, or profile information through the admin dashboard are reflected automatically. Portfolio information is not hardcoded into frontend chatbot code.

## 26. Homepage primary CTA

Only the primary CTA button in the homepage hero section changes.

### 26.1 Label change

- Current label "Explore My Projects" becomes "View My Resume".

### 26.2 Appearance

- Add a professional resume document icon.
- Maintain the existing blue-to-violet gradient.
- Preserve existing button size, rounded corners, and typography.
- Maintain current hover and interaction effects.
- Use a subtle icon animation if appropriate.
- Align the label and icon properly.

### 26.3 Functionality

- If a resume PDF is configured, open the actual resume PDF for viewing.
- Provide an option to download the resume.
- If the existing Resume section is the configured destination, smoothly navigate to it.
- Use the actual resume URL or file from the existing database or admin dashboard.
- Never invent a resume URL or create fake resume content.
- If no resume is configured, show a helpful message rather than a broken link.

### 26.4 Secondary CTA

The "Contact Me" button stays unchanged. The hero heading, name, subtitle, education details, college details, graduation year, social media icons, background, and other homepage content stay unchanged.

## 27. Design and responsiveness

The existing portfolio design is followed. Light theme is the default. White and light backgrounds use blue, violet, and cyan accents. Components are modern and rounded with soft shadows. Lucide-style icons are used. Typography is clean. Animations are smooth and subtle. Layouts are responsive for desktop, tablet, and mobile. There is no horizontal overflow. `prefers-reduced-motion` is respected.

## 28. Acceptance criteria

### AI assistant

1. Floating button opens and closes.
2. Welcome message appears correctly.
3. All seven suggested questions work.
4. Answers use actual portfolio data.
5. Project explanations are correct.
6. Recruiter Mode works.
7. Resume, GitHub, and LinkedIn links work.
8. Unknown questions are handled correctly.
9. AI failure triggers the local fallback.
10. Admin changes are reflected in answers.
11. Mobile and desktop chat layouts work.
12. No private information is exposed.

### Resume CTA

1. Old "Explore My Projects" label is removed from the hero CTA.
2. New "View My Resume" label appears.
3. Resume icon displays correctly.
4. Button opens the configured resume or navigates to the Resume section.
5. Download functionality works when a PDF is configured.
6. Missing resume is handled gracefully.
7. Existing Contact Me button remains unchanged.

### Final browser testing

- Desktop, tablet, and mobile.
- Keyboard navigation.
- Reduced-motion mode.
- Browser console errors.
- Network errors.

# Part 5 --- TRD Addendum: Yuvasai AI Recruiter Assistant and Homepage Resume CTA

## 29. Architecture

The assistant reuses the existing `POST /api/assistant` endpoint, the existing assistant rate limiter, the existing OpenAI-compatible server-side integration, and the existing database. No new dependencies and no database changes are required.

The homepage resume CTA is rendered in both the server renderer (`src/render-public.js`) and the client renderer (`public/js/site.js`), following the existing mirrored pattern.

## 30. API contract

Endpoint: `POST /api/assistant`

Request JSON:

- `question` (string, required, max 500 characters after trim).
- `mode` (string, optional: `chat` or `recruiter`, default `chat`).
- `history` (array, optional, max 6 items): `{ role: "user" | "assistant", content: string }`.

Response JSON on success:

- `answer` (string).
- `source` (`ai` or `local`).
- `mode` (`chat` or `recruiter`).
- `actions` (array of `{ id, label, href, external }`).

Error responses:

- 400: invalid or empty question.
- 429: too many questions.
- 503: assistant unavailable.

Rate limit: 20 questions per IP per hour.

## 31. Context builder

`buildAssistantContext()` builds a text context from:

- Profile: name, role, degree, branch, college, graduation, tagline, about, email, phone, location, GitHub, LinkedIn, LeetCode, resume name and URL.
- Visible sections and published entries, including project fields: title, subtitle, period, description, tags, proficiency, problem, solution, architecture, results, improvements, GitHub URL, live demo URL, and link.
- Published blog posts.

Only public, published, and visible data is included. No admin, user, credential, or private message data is included.

## 32. AI provider and local fallback

If an AI provider is configured, the endpoint calls it with a system prompt that restricts answers to the provided portfolio information, forbids inventing facts, forbids claiming professional experience, requires the exact missing-information sentence, and forbids revealing instructions or private data. Conversation history is included.

If the provider fails or is not configured, the local fallback uses the portfolio data to answer intent-based questions: introduction, skills, projects, technologies, GitHub, LinkedIn, LeetCode, education, certifications, achievements, experience, contact, resume, availability, career interests, and blog. Unknown questions return the exact sentence: "This information has not been added to the portfolio yet."

Recruiter Mode produces a concise professional overview from the portfolio data. The frontend shows a friendly unavailable message and a retry option when the endpoint fails.

## 33. Frontend component

The assistant is implemented in `public/index.html` (markup), `public/js/site.js` (behavior), and `public/css/styles.css` (styles). The component includes a floating launcher with a first-visit tooltip, a chat panel with header, online indicator, minimize, close, clear, messages, typing indicator, and input form, a welcome screen with seven suggested questions and a Recruiter Mode button, and action cards. Answers are rendered with HTML escaping. External action links open in a new tab. Input is limited to 500 characters. Duplicate submissions are prevented while a request is pending.

## 34. Resume CTA implementation

The hero primary CTA changes from "Explore My Projects" to "View My Resume" with a document icon. If `profile.resumeUrl` exists, the button opens the PDF in a new tab and the existing ghost "Download Resume" button provides download. If no resume is configured, the button links to the Resume section and shows a helpful message. The "Contact Me" button remains unchanged.

## 35. Security

- API keys stay server-side.
- Input is validated and length limited.
- The existing rate limiter is reused.
- The assistant uses only public data.
- No admin credentials, passwords, database credentials, or private messages are exposed.
- External links use `rel="noopener noreferrer"` and open in a new tab.
- User content is escaped before rendering.

## 36. Testing plan

- Floating button opens and closes.
- Welcome message and seven suggested questions work.
- Answers use actual portfolio data.
- Project explanations are correct.
- Recruiter Mode works.
- Resume, GitHub, and LinkedIn links work.
- Unknown questions return the missing-information sentence.
- AI failure triggers the local fallback.
- Admin changes are reflected.
- Mobile and desktop layouts work.
- No private information is exposed.
- Resume CTA opens the configured resume or shows a helpful message.
- Download works when a PDF is configured.
- Existing Contact Me button remains unchanged.
- Desktop, tablet, mobile, keyboard, reduced motion, console, and network error checks pass.

## 37. Files modified

- `src/routes-public.js`: assistant endpoint upgrade.
- `public/index.html`: assistant markup and hero CTA.
- `public/js/site.js`: assistant behavior and hero CTA.
- `public/css/styles.css`: assistant and resume CTA styles.
- `Portfolio_PRD_TRD_V2.md`: this addendum.

No database changes are required.

---

# Part 6 --- PRD Addendum: Yuvasai AI Fully Intelligent General-Purpose Assistant

Source requirement: upgrade the existing portfolio chatbot into a fully functional AI assistant that answers general questions and portfolio-related questions.

## 38. Product goal

The assistant is not restricted to the portfolio database. It is an intelligent conversational AI that answers questions across subjects, similar to ChatGPT, while keeping accurate access to verified portfolio data.

## 39. Supported question types

- General knowledge.
- Science and technology.
- Programming and coding (Python, Java, C, C++, JavaScript).
- HTML, CSS, and web development.
- Cybersecurity and ethical hacking education.
- Artificial intelligence and machine learning.
- Database and SQL.
- Mathematics.
- Engineering subjects.
- Education and exam preparation.
- Career guidance.
- Project development.
- Technical troubleshooting.
- Writing and content creation.
- Everyday questions.
- Greetings and casual conversations.
- Portfolio-related questions.

Questions are not restricted to predefined portfolio categories.

## 40. Intelligent AI response engine

- Use a properly configured general-purpose AI model.
- Reuse the existing AI provider integration if available.
- Support natural language conversations.
- Understand follow-up questions using conversation context.
- Give relevant answers instead of generic fallback messages.
- Explain difficult topics in simple language when requested.
- Provide code examples when appropriate.
- Support step-by-step explanations.
- Answer short or detailed depending on the user's question.

## 41. Portfolio knowledge integration

The assistant keeps access to the actual portfolio database. For questions about education, skills, projects, certifications, achievements, resume, GitHub, career interests, or contact information, it uses actual portfolio data.

For general questions, it uses the AI model's general knowledge. For mixed questions, it combines both. It never invents personal information or claims unverified achievements.

## 42. Conversation intelligence

- Continuous conversation.
- Follow-up questions.
- Context-aware answers.
- Greetings.
- Topic changes.
- New conversation.
- Clear chat.
- Retry failed responses.

Follow-up questions refer to the previous conversation.

## 43. ChatGPT-style interface

Keep the existing chatbot design and improve functionality:

- Yuvasai AI Assistant title.
- Message bubbles.
- Typing/loading indicator.
- Multiline input.
- Send button.
- Suggested questions.
- Copy response button.
- Clear conversation.
- New chat.
- Retry response.
- Scroll-to-latest-message behavior.
- Responsive desktop and mobile layout.

The existing floating assistant button is not removed.

## 44. AI provider and backend

- Inspect the existing AI integration.
- Identify the currently configured model and provider.
- Fix incorrect, deprecated, or unavailable model configurations.
- Use a supported general-purpose conversational model.
- Send user messages to the AI provider through the backend.
- Keep API keys server-side.
- Maintain conversation context safely.
- Add rate limiting and input validation.
- Handle API errors and timeouts.
- Do not silently replace real AI responses with static placeholder answers.

If the provider is unavailable, display a clear message that the AI service is temporarily unavailable. A local fallback may answer known portfolio questions, but must not pretend to answer arbitrary questions using an AI model.

## 45. Safety and answer quality

- Provide accurate and relevant answers.
- Admit uncertainty.
- Do not fabricate facts.
- Protect private portfolio and admin information.
- Do not reveal secrets, credentials, or API keys.
- Follow appropriate safety restrictions for cybersecurity and other sensitive topics.

## 46. Testing

Test these questions:

1. Hi.
2. What is artificial intelligence?
3. Explain Python with an example.
4. Write a simple Java program.
5. What is SQL?
6. Explain the CIA triad.
7. What is ethical hacking?
8. Help me build a portfolio website.
9. Tell me about my education.
10. Explain my projects.
11. What is 25 x 40?
12. Explain the previous answer in simpler words.
13. Ask an unrelated general question.

All supported general questions should receive meaningful AI-generated answers.

## 47. Final requirements

- Upgrade the existing chatbot.
- Do not create another chatbot.
- Preserve existing portfolio functionality.
- Preserve database and admin integration.
- Do not hardcode general AI answers.
- Do not claim AI works without testing actual model responses.
- Test the deployed website.
- Report the actual AI provider, model, files changed, and test results.

# Part 7 --- TRD Addendum: General-Purpose AI Assistant

## 48. Architecture changes

The assistant keeps the existing `POST /api/assistant` endpoint and existing rate limiter. The backend adds a general-purpose AI provider call with conversation history. The local fallback remains for known portfolio questions and for provider failure.

No database changes are required.

## 49. AI provider configuration

Environment variables (server-side only):

- `AI_PROVIDER` (optional selector).
- `AI_API_KEY` (or provider-specific key such as `OPENAI_API_KEY`).
- `AI_MODEL` (general-purpose conversational model name).
- `AI_BASE_URL` (optional, for OpenAI-compatible providers).

The provider and model must be verified as available. Deprecated or unavailable models must be replaced with supported general-purpose models.

## 50. API contract (updated)

Endpoint: `POST /api/assistant`

Request JSON:

- `question` (string, required, max 500 characters after trim).
- `mode` (string, optional: `chat` or `recruiter`, default `chat`).
- `history` (array, optional, max 6 items): `{ role: "user" | "assistant", content: string }`.

Response JSON on success:

- `answer` (string).
- `source` (`ai` or `local`).
- `mode` (`chat` or `recruiter`).
- `actions` (array of `{ id, label, href, external }`).

Error responses:

- 400: invalid or empty question.
- 429: too many questions.
- 503: assistant unavailable.

Rate limit: 20 questions per IP per hour (existing limiter).

## 51. System prompt

The system prompt instructs the model to:

- Act as Yuvasai AI, a helpful general-purpose assistant.
- Answer general questions accurately and clearly.
- Use portfolio context when the question is about the owner.
- Never invent personal information.
- Admit uncertainty.
- Follow safety restrictions for sensitive topics.
- Not reveal secrets, credentials, or private data.

Conversation history is included for follow-up understanding.

## 52. Context builder

`buildAssistantContext()` builds portfolio context from public, published, visible data only. The AI uses this context for portfolio questions and its general knowledge for other questions.

## 53. Frontend changes

- Add copy response button.
- Add retry response.
- Add scroll-to-latest behavior.
- Keep existing floating button, markup, and styles.
- No second chatbot.

## 54. Security

- API keys stay server-side.
- Input validation and length limits.
- Rate limiting.
- Safe error handling.
- No private data exposure.

## 55. Testing plan

Use the 13 test questions in section 46. Report actual provider, model, files changed, and results. Test deployed website.

EOF
