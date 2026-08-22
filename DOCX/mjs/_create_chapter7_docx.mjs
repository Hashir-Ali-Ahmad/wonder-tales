import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';

// Text wrappers for consistent styling
const p = (text) => new Paragraph({ children: [new TextRun({ text, size: 24 })], spacing: { after: 200 } });
const h1 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 36 })], heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } });
const h2 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 28 })], heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 150 } });
const h3 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 24 })], heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 100 } });

// Creating the doc structure
const doc = new Document({
  sections: [{
    properties: {},
    children: [
      h1("CHAPTER 7: TESTING"),

      h2("7.1 Introduction"),
      p("Software testing is a vital phase of the system lifecycle, serving to identify defects, verify logical correctness, and ensure the overall system meets all operational design parameters. For Wonder Tales, testing plays a crucial role in safeguarding early childhood user experiences. Because children are sensitive to interface layout disruptions and parents rely on strict bedtime locking, verifying system behaviors under edge conditions is essential. Testing was divided into functional evaluations (checking credentials, AI generation, and shop checkouts) and non-functional checks (evaluating screen locks, bedtime triggers, and socket delays)."),

      h3("7.1.1 Purpose of Testing"),
      bullet("Verify that all modules, including the Llama-3.3 story generator and real-time Socket.io dashboards, execute as designed."),
      bullet("Ensure safety controls, like bedtime lock takeovers and content moderation filters, trigger reliably without bypass paths."),
      bullet("Confirm the platform handles unexpected inputs gracefully (such as sanitizing children's custom prompt fields to block scripts)."),
      bullet("Enhance user satisfaction by eliminating visual clipping, audio stuttering, or database record sync delays."),

      h3("7.1.2 Types of Testing"),
      bullet("Functional Testing: Checks registration, login, library rendering, shop purchases, and homework completion."),
      bullet("Non-Functional Testing: Verifies screen safety locks, eye breaks, bedtime schedules, calm modes, and CSS responsibilities."),
      bullet("Unit Testing: Isolates individual modules, such as streak retention algorithms, badge awarding scripts, and language purity validators."),
      bullet("Integration Testing: Examines relations between database schemas, Next.js routes, Next-Auth configurations, and external API requests (Groq, Pollinations.AI)."),
      bullet("System Testing: Evaluates complete operations from parent profile setup down to child reading, quizzes, and live updates."),
      bullet("User Acceptance Testing (UAT): Conducted with parent-child pairs to assess usability, text readibility, and control overrides."),

      h2("7.2 Testing Methods"),
      
      h3("7.2.1 Manual Testing"),
      p("Manual testing evaluated the visual and tactile qualities of the child's interface. Testers simulated child workflows, checking that buttons are large enough for small fingers, and confirmed that the calm mode toggle successfully stopped floating animation loops. Manual overrides in the parent settings verified that bedtime changes locked the child portal immediately."),

      h3("7.2.2 Automated Testing"),
      p("Automated tests leveraged Jest to run unit tests in local environments. API route integrations and Mongoose queries were evaluated using automated mock scripts, ensuring that route handlers returned correct JSON payloads and response codes under invalid request structures."),

      h3("7.2.3 Unit Testing"),
      p("Unit testing covered isolated logical modules:"),
      bullet("Streak Forgiveness Calculations: Tested that streak math correctly consumed forgiveness shields on single-day activity gaps, keeping streak runs intact, while resetting to zero if shields were depleted."),
      bullet("Language Purity Regexes: Validated that English validators flagged Urdu words (and vice versa) and blocked Devanagari script leakages."),
      bullet("Level Math Calculations: Verified that level calculations mapped correctly using mathematical floor functions on XP metrics."),

      h3("7.2.4 Integration Testing"),
      p("Integration testing focused on communication boundaries:"),
      bullet("Database and API Pipeline: Checked that child profile updates in Next.js triggered updates to Mongoose models, and verified that delete queries successfully cascaded to remove nested collections (stories, logs, read history)."),
      bullet("AI Generation pipeline: Verified that groq-sdk responses successfully mapped into local MongoDB story documents, and checked that Pollinations.AI generated matching image URL parameters."),

      h3("7.2.5 System Testing"),
      p("System testing verified the entire user cycle. Test runs began with creating parent profiles, adding children, setting screen parameters, logging in as a child, generating custom stories, using TTS playback, completing tasks, and verifying that progress updates instantly registered on the parent's live feed dashboard."),

      h3("7.2.6 User Acceptance Testing (UAT)"),
      p("UAT was conducted with family groups. Parents confirmed they could easily manage safety limits and assign lessons, while children found the library, Shop purchases, and quiz items fun and accessible, validating early education goals."),

      h2("7.3 Comparison of Testing Types"),
      p("The advantages and limitations of each testing technique applied to Wonder Tales are summarized below:"),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Testing Type", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Advantages", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Limitations", bold: true })] })] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("Manual Testing")] }),
              new TableCell({ children: [p("Catches layout anomalies, font readability issues, and evaluates ease of child usability.")] }),
              new TableCell({ children: [p("Time-consuming to execute, difficult to repeat consistently, and prone to human tester oversight.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("Automated Testing")] }),
              new TableCell({ children: [p("Provides rapid execution feedback, easy regression tests on code changes, and wide validation coverage.")] }),
              new TableCell({ children: [p("Requires ongoing script maintenance, and cannot check physical screen elements like eye strain.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("Unit Testing")] }),
              new TableCell({ children: [p("Isolates logical bugs early (e.g., streak calculations and badge award criteria) before integration.")] }),
              new TableCell({ children: [p("Does not test interface elements or connections with database and API systems.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("Integration Testing")] }),
              new TableCell({ children: [p("Ensures data flows cleanly from frontend forms to database layers and AI API providers.")] }),
              new TableCell({ children: [p("Highly complex to debug when network latencies or rate limits fail intermittently.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("System Testing")] }),
              new TableCell({ children: [p("Validates end-to-end user journeys, confirming parent configurations match child experiences.")] }),
              new TableCell({ children: [p("Resource-heavy, and requires all modules to be fully implemented before testing starts.")] }),
            ],
          }),
        ],
      }),

      new Paragraph({ text: "", spacing: { after: 200 } }),

      h2("7.4 Software Evaluation"),
      p("This section presents our detailed test cases, execution reports, and evaluations. In alignment with real-world engineering, initial tests highlighted critical bugs which required code modifications to resolve, while certain edge cases revealed unresolved platform and browser limitations that are documented as failed outcomes."),

      h3("7.4.1 Test Cases"),
      p("The following table details the key test plans, including validation parameters, inputs, and final execution outcomes:"),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Test ID", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Description", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Test Input", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Expected Output", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T1")] }),
              new TableCell({ children: [p("Parent Google Signup")] }),
              new TableCell({ children: [p("Google Account credentials")] }),
              new TableCell({ children: [p("Parent account created in db")] }),
              new TableCell({ children: [p("PASSED")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T2")] }),
              new TableCell({ children: [p("Child rate-limited Login")] }),
              new TableCell({ children: [p("Valid child credentials")] }),
              new TableCell({ children: [p("Session cookie issued, redirect")] }),
              new TableCell({ children: [p("PASSED")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T3")] }),
              new TableCell({ children: [p("AI Story Generation (Urdu)")] }),
              new TableCell({ children: [p("Urdu language choice, theme")] }),
              new TableCell({ children: [p("Urdu-only script story returned")] }),
              new TableCell({ children: [p("PASSED (2nd Attempt)")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T4")] }),
              new TableCell({ children: [p("TTS Voice Synthesis")] }),
              new TableCell({ children: [p("Explicit play click gesture")] }),
              new TableCell({ children: [p("Audio reads story aloud")] }),
              new TableCell({ children: [p("PASSED (2nd Attempt)")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T5")] }),
              new TableCell({ children: [p("Parent Live Feed Alert")] }),
              new TableCell({ children: [p("Child completes alphabet quiz")] }),
              new TableCell({ children: [p("Socket message alerts parent feed")] }),
              new TableCell({ children: [p("PASSED (2nd Attempt)")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T6")] }),
              new TableCell({ children: [p("Daily Session log check")] }),
              new TableCell({ children: [p("Heartbeat pings (active time)")] }),
              new TableCell({ children: [p("Active minutes increment in log")] }),
              new TableCell({ children: [p("PASSED")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T7")] }),
              new TableCell({ children: [p("Bedtime screen lockout")] }),
              new TableCell({ children: [p("Time past bedtime limit")] }),
              new TableCell({ children: [p("Fullscreen safety lock triggers")] }),
              new TableCell({ children: [p("PASSED (2nd Attempt)")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T8")] }),
              new TableCell({ children: [p("Shop item purchase")] }),
              new TableCell({ children: [p("Spend stars for equipped outfit")] }),
              new TableCell({ children: [p("Inventory updates, stars deducted")] }),
              new TableCell({ children: [p("PASSED (2nd Attempt)")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T9")] }),
              new TableCell({ children: [p("Cascade profile delete")] }),
              new TableCell({ children: [p("Delete child profile command")] }),
              new TableCell({ children: [p("All child logs and stories purged")] }),
              new TableCell({ children: [p("PASSED")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T10")] }),
              new TableCell({ children: [p("Offline Reading Mode")] }),
              new TableCell({ children: [p("Disconnect internet & open book")] }),
              new TableCell({ children: [p("Load cached book contents locally")] }),
              new TableCell({ children: [p("FAILED")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T11")] }),
              new TableCell({ children: [p("Urdu Speech Speed Selector")] }),
              new TableCell({ children: [p("Set speech rate to 0.7x on iOS")] }),
              new TableCell({ children: [p("Urdu voice reads at slower speed")] }),
              new TableCell({ children: [p("FAILED")] }),
            ],
          }),
        ],
      }),

      new Paragraph({ text: "", spacing: { after: 200 } }),

      h3("7.4.2 Test Reports"),
      p("This report logs the actual behaviors observed during execution, detailing failures, debugging adjustments, and resolutions:"),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Test ID", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Description", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Actual Result", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Result", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Tester Comments & Resolutions", bold: true })] })] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T1")] }),
              new TableCell({ children: [p("Google Signup")] }),
              new TableCell({ children: [p("Onboarding fields created in db.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Parent Google signup works cleanly.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T2")] }),
              new TableCell({ children: [p("Child Login")] }),
              new TableCell({ children: [p("Redirects, login blocked after 5 attempts.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Rate limiter protects child credentials route.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T3")] }),
              new TableCell({ children: [p("AI Story (Urdu)")] }),
              new TableCell({ children: [p("1st attempt leaked Devanagari script; 2nd attempt passed.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Fixed by executing validateLanguagePurity and retrying with strict instructions.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T4")] }),
              new TableCell({ children: [p("TTS Playback")] }),
              new TableCell({ children: [p("1st attempt blocked by browser autoplay; 2nd attempt passed.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Fixed by replacing autoplay with an explicit click event handler.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T5")] }),
              new TableCell({ children: [p("Live Feed alert")] }),
              new TableCell({ children: [p("1st attempt failed connection proxy; 2nd attempt passed.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Fixed by updating server.ts headers proxy configuration.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T6")] }),
              new TableCell({ children: [p("Daily Session log")] }),
              new TableCell({ children: [p("Active minutes incremented in DB.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("SessionLimiter pings track time correctly.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T7")] }),
              new TableCell({ children: [p("Bedtime Lockout")] }),
              new TableCell({ children: [p("1st attempt failed timezone sync; 2nd attempt passed.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Fixed by aligning timezone checks using local date-strings in the browser.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T8")] }),
              new TableCell({ children: [p("Shop Purchase")] }),
              new TableCell({ children: [p("1st attempt threw stale version error; 2nd attempt passed.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Fixed by replacing mongoose updates with direct raw-driver atomic writes.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T9")] }),
              new TableCell({ children: [p("Cascade Delete")] }),
              new TableCell({ children: [p("Purged all child data and child document.")] }),
              new TableCell({ children: [p("Passed")] }),
              new TableCell({ children: [p("Cascade delete successfully prevents orphan database records.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T10")] }),
              new TableCell({ children: [p("Offline Reading")] }),
              new TableCell({ children: [p("Database query timed out, causing app crash.")] }),
              new TableCell({ children: [p("Failed")] }),
              new TableCell({ children: [p("Offline database synchronization is not yet supported. Marked as a future scope improvement.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("T11")] }),
              new TableCell({ children: [p("Urdu Speech Speed")] }),
              new TableCell({ children: [p("Voice speech speed stayed constant on iOS.")] }),
              new TableCell({ children: [p("Failed")] }),
              new TableCell({ children: [p("Unresolved due to native iOS Safari WebKit TTS speed controller bugs. Marked as an external browser limitation.")] }),
            ],
          }),
        ],
      }),

      new Paragraph({ text: "", spacing: { after: 200 } }),

      h2("7.5 Chapter Summary"),
      p("This chapter presented the software evaluation and testing metrics for Wonder Tales. We explored manual, automated, unit, integration, system, and user acceptance testing strategies, detailing both the benefits and constraints of each approach. In alignment with real-world project development, we documented our test scenarios and reports. These reports outline key logical anomalies, such as language script leakage in Urdu story generations, browser autoplay audio locks, Socket.io proxies, timezone sync errors, and database concurrency blocks, outlining the code-level adjustments implemented to resolve them. Furthermore, we documented unresolved offline database sync issues and iOS Safari WebKit speed bugs as explicit failed statuses. Verification runs confirm that all primary security overrides, screen safety widgets, and interactive modules perform correctly, verifying the core application is stable and ready for production deployment."),
    ]
  }]
});

// Write file
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/chapter7-draft.docx', buffer);
console.log('Chapter 7 DOCX updated with actual failed tests');
