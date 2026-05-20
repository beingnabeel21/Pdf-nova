# Project Viva Questions and Answers

Here is a comprehensive list of potential Viva/Interview questions for your project, categorized to help you prepare effectively.

## 1. Core Objectives & General Knowledge

**Q1. What was the primary motivation behind building this SaaS toolkit?**
**Answer:** The primary motivation was to solve the fragmentation of document tools. Typically, users have to visit one site to compress a PDF, another to convert PDF to Word, and use separate AI tools like ChatGPT for summaries. Our objective was to build a unified, web-based platform that combines standard document manipulation with persona-specific AI workflows (for students, teachers, and businesses) into one seamless interface.

**Q2. How is this project different from existing tools like iLovePDF or SmallPDF?**
**Answer:** While existing tools offer basic file manipulations, our platform integrates targeted AI generation. For example, not only can a student merge PDFs, but they can also upload a PDF and have the AI immediately generate a study flashcard deck or perform an ATS review on a resume. It focuses heavily on 'Role-Based Workflows' rather than just generic utilities.

---

## 2. Frontend Development & Architecture

**Q3. Why did you choose React with Vite over traditional tools or Next.js?**
**Answer:** We chose React 18 for its robust component-based architecture, which makes UI highly reusable. Vite was chosen as the build tool over Webpack or Create-React-App because of its incredibly fast Hot Module Replacement (HMR) and optimized build speeds, which dramatically decreased development time.

**Q4. I see you used Tailwind CSS and Framer Motion. How did they benefit the project?**
**Answer:** Tailwind CSS allowed us to build highly responsive, custom designs quickly without leaving our JSX files or writing bulky CSS classes. Framer Motion was utilized to add premium micro-animations (like hover effects and smooth page transitions), which makes the SaaS feel modern, polished, and dynamic.

**Q5. How do you manage routing and navigation in your application?**
**Answer:** We used React Router (v7). We implemented a structured layout using nested routes (with an Outlet wrapper), which allowed us to easily switch between the main landing pages, the login interface, and the specialized dashboards depending on the user's role.

---

## 3. Backend & Database Connectivity

**Q6. Can you explain your backend architecture? Why use PHP?**
**Answer:** The backend is built using a custom PHP Model-View-Controller (MVC) style architecture. We structured our logic into dedicated controllers (e.g., AuthController, AIController, CompressController). PHP is highly reliable, easily hostable, and excellent at server-side session and file management, making it an efficient choice for bridging our React frontend with the MySQL database.

**Q7. What kind of database did you use and what are the primary tables?**
**Answer:** We used a relational database, specifically MySQL. The primary tables include:
*   `users`: For storing credentials and roles.
*   `subscriptions`: For handling Stripe checkout IDs and active plans.
*   `files`: To log metadata (original name, stored name, size) of uploaded documents.
*   `usage_logs`: To track API usage ensuring users respect their plan limits.

---

## 4. Document Processing (The Core Technical Engine)

**Q8. How does the PDF Manipulation actually work? Is it happening on the server or the user's machine?**
**Answer:** We utilize a **hybrid approach**:
*   For lighter operations (like generating simple files or previewing PDFs), we utilize **Client-Side** libraries like `pdf-lib` and `pdfjs-dist` inside the React environment. This saves server costs and is instantaneous for the user.
*   For heavy tasks (like strict file compression or translating complex HTML/PDF layouts), we rely on **Server-Side** Node.js scripts (using Ghostscript or Puppeteer wrappers) triggered by our PHP backend for reliable, heavy-duty processing.

**Q9. How did you tackle converting a PDF to a Word document?**
**Answer:** Converting PDF to Word is traditionally very difficult. We utilized parsing libraries to extract the raw text, bounding boxes, and images from the PDF, and then leveraged the `docx` node library to programmatically rebuild the layout into a `.docx` formatting standard so the user receives a fully editable document.

---

## 5. AI Integrations & SaaS Logic

**Q10. How is Artificial Intelligence integrated into this project?**
**Answer:** We integrated APIs from OpenAI and Google GenAI. When a user uploads a document for an AI task, we extract the raw text using `pdf-parse` (or equivalent). That text, along with a heavily engineered system prompt (e.g., "Act as a strict ATS reviewer"), is sent to the LLM. The AI's JSON response is then formatted and displayed natively in our React UI.

**Q11. How does the platform know if a user is a Student, Teacher, or Business?**
**Answer:** This relies on Role-Based Access Control (RBAC). Upon signing up, users select their persona. This `role_id` is saved into our MySQL database. When they log in, the PHP backend includes this role in their session/token data. The React frontend reads this state and dynamically updates the `DashboardPage` to show personalized tools (e.g., generating lesson plans vs invoices).

**Q12. What was the most challenging part of developing this application?**
**Answer:** *(Adapt to your personal experience)* One of the most challenging parts was managing the hand-off of large binary files between the React frontend, the PHP backend, and server-side scripts like Ghostscript without causing memory crashes, while simultaneously hooking up the AI API connections and keeping the UI visually responsive to the user.
