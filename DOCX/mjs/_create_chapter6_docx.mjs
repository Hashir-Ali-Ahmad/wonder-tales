import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';

// Text wrappers for consistent styling
const p = (text) => new Paragraph({ children: [new TextRun({ text, size: 24 })], spacing: { after: 200 } });
const h1 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 36 })], heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } });
const h2 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 28 })], heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 150 } });
const h3 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 24 })], heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 100 } });

// Code block styling
const codeBlock = (code) => {
  const lines = code.split('\n');
  return new Paragraph({
    children: lines.map((line, idx) => new TextRun({
      text: line + (idx === lines.length - 1 ? '' : '\r\n'),
      font: 'Courier New',
      size: 20,
    })),
    spacing: { before: 150, after: 150 },
    indent: { left: 400 },
  });
};

// Creating the doc structure
const doc = new Document({
  sections: [{
    properties: {},
    children: [
      h1("CHAPTER 6: DEVELOPMENT AND IMPLEMENTATION"),

      h2("6.1 Development of the Computer Program"),
      p("This section outlines the development process for the Wonder Tales platform, covering requirements analysis, architectural systems design, and the Incremental methodology applied throughout the construction of the application."),

      h3("6.1.1 Requirement Analysis"),
      p("The development of Wonder Tales started with an exhaustive review of user requirements, which are split between parents who purchase/manage the portal and child learners who use the modules:"),
      bullet("Stakeholder Interviews: Conversations with parents, primary school teachers, and early childhood educators helped identify the core needs. These discussions underscored the lack of child-safe digital spaces and highlighted the importance of features like ad-free reading portals, screen-time locks, real-time activity feeds, and progress logging."),
      bullet("User Personas: Detailed profiles were created for parents (e.g. busy parents who want complete transparency over their child's internet activity) and child learners (e.g. children aged 3-8 learning Urdu and English alphabets). These personas drove the design of the dual-portal layout and the visual simplicity of the child dashboard."),
      bullet("Competitor Analysis: Traditional children's media hubs like YouTube Kids or commercial educational apps were audited. The review identified critical gaps, specifically the presence of hidden ad-targeting, lack of custom interactive content, and absence of physical screen safety nudges (like bedtime warnings or forced eye breaks). Wonder Tales was engineered specifically to solve these competitive shortcomings."),

      h3("6.1.2 System Design"),
      p("The platform is structured using a three-tier architecture to decouple data storage, business logic, and presentation:"),
      bullet("Frontend Presentation Tier: Built with Next.js and React using Tailwind CSS. The interface uses glassmorphic elements, large child-friendly icons, and high contrast layouts. It scales responsively from mobile smartphones to home tablets."),
      bullet("Backend Application Tier: Built inside the Next.js API framework. It uses Socket.io to establish persistent WebSocket connections for real-time dashboard updates, groq-sdk to handle AI story generation queries, and bcryptjs for secure credential hashing."),
      bullet("Database Storage Tier: Powered by MongoDB Atlas. It utilizes Mongoose to manage schemas, model validations, indexes, and write transactions across users, child profiles, history logs, and session statistics."),

      h3("6.1.3 Development Methodology"),
      p("The Incremental Model was chosen as the framework for development. This allowed the system to be built in progressive increments:"),
      bullet("Sprints and Milestones: Features were grouped into separate developmental increments. For instance, user onboarding and child registration were coded and validated in the first sprint, followed by library systems, AI story generators, quiz modules, and screen safety controls in subsequent iterations."),
      bullet("Daily Synchronization: Daily team status syncs were held to review active code lines, handle merge requests, and resolve logic blockers."),
      bullet("Iterative Feedback Loop: After each increment was completed, the new portal (e.g. the child shop or bedtime dashboard lock) was deployed locally and evaluated, facilitating quick style and logic adjustments based on immediate review."),

      h2("6.2 Implementation Strategy"),
      p("To manage deployment risk, we structured our rollout strategy in three distinct stages:"),
      bullet("Alpha Phase (Core Setup): Focused on basic authentication, parent portals, database collections setup, and child account generation."),
      bullet("Beta Phase (AI & Interactions): Integrated the Llama-3.3 story engine, speech synthesis interfaces, read/watch trackers, and custom rewards shop."),
      bullet("Final Phase (Safety & Socket): Added real-time Socket.io dashboards, pediatric screen restrictions, and bedtime block takeovers, followed by end-to-end integration tests."),
      
      p("Testing Strategy was executed across three levels:"),
      bullet("Unit Testing: Utilized Jest to test utility modules, such as streak math calculations, badge triggers, and language validation functions."),
      bullet("Integration Testing: Checked that API routes connected properly with MongoDB Atlas, and verified that AI generation requests correctly modified child document assignments and XP points."),
      bullet("User Acceptance Testing (UAT): Conducted sessions with parents and child users to verify dashboard accessibility, read-out clarity, and the timing of eye break reminders."),

      h2("6.3 Tools Selection"),
      p("Hardware and software resources were selected to match the web application requirements:"),

      h3("6.3.1 Hardware"),
      bullet("Deployment Host: Vercel cloud architecture for frontend and API hosting, paired with a multi-region MongoDB Atlas cluster for managed database operations."),
      bullet("Development Workstations: Modern laptops with multi-core processors, SSD storage, and local Node.js environments for compiling and coding."),
      bullet("Testing Targets: Standard Android tablets, Apple iPads, and desktop browsers (Chrome, Safari, Firefox) to verify responsive design rendering."),

      h3("6.3.2 Software"),
      bullet("Programming Language: TypeScript and JavaScript (Next.js, Node.js)."),
      bullet("Text Editor / IDE: Visual Studio Code, configured with ESLint and Prettier for syntax uniformity."),
      bullet("Database Client: MongoDB Compass for analyzing collection structures, indexes, and document updates during local development."),
      bullet("External Libraries: socket.io for real-time portal broadcasts, next-auth for credential and Google sign-ins, and groq-sdk for low-latency AI text generation."),

      h2("6.4 Coding"),
      p("Below are code snapshots from the core components of the Wonder Tales codebase:"),

      h3("6.4.1 User Authentication (Credential and Google Login)"),
      p("This backend code configures Next-Auth, supporting social Google registration for parents and brute-force protected username logins for children:"),
      codeBlock(
`// lib/auth.ts
export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      profile(profile) {
        return { id: profile.sub, name: profile.name, email: profile.email, image: profile.picture, role: "parent" };
      },
    }),
    CredentialsProvider({
      name: "Child Login",
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) throw new Error("Missing credentials");
        // Limit attempts: 5 login requests per 15 minutes
        const { limited } = rateLimit(\`login:\${credentials.username.toLowerCase()}\`, { maxRequests: 5, windowMs: 15 * 60_000 });
        if (limited) throw new Error("Too many attempts. Wait 15 minutes.");

        await dbConnect();
        const child = await Child.findOne({ username: credentials.username });
        if (!child) throw new Error("No child found with this username");

        const isPasswordCorrect = await bcrypt.compare(credentials.password, child.password);
        if (!isPasswordCorrect) throw new Error("Invalid password");

        return { id: child._id.toString(), name: child.name, role: "child", parentId: child.parentId.toString(), avatar: child.avatar };
      },
    }),
  ],
  session: { strategy: "jwt" }
};`
      ),

      h3("6.4.2 AI Story Generation with Language Purity Controls"),
      p("This endpoint processes story generation using Llama-3.3-70b. It features pre-LLM input sanitization and runs post-generation language checks to guarantee clean English or Urdu output:"),
      codeBlock(
`// app/api/child/stories/generate/route.ts
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { theme, character, moral, level, childId, language } = body;

  await dbConnect();

  async function generateOnce(strict: boolean) {
    const systemPrompt = \`You are a storyteller for WonderTales. Write a story at \${level} level... \${langInstruction(strict)}\`;
    const completion = await groq.chat.completions.create({
      messages: [{ role: "system", content: systemPrompt }, { role: "user", content: "Generate the story now." }],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      temperature: strict ? 0.4 : 0.7,
    });
    return JSON.parse(completion.choices[0].message.content || "{}");
  }

  let response = await generateOnce(false);
  let purity = validateLanguagePurity(\`\${response.title} \${response.content}\`, language);
  if (!purity.ok) {
    // Retry with low temperature and strict constraints if script leaked
    response = await generateOnce(true);
  }

  const newStory = await Story.create({ childId, title: response.title, content: response.content, moral: response.moralSummary, imgUrl, level, language });
  return NextResponse.json(newStory);
}`
      ),

      h3("6.4.3 Pediatric Screen Safety Configuration"),
      p("This backend logic manages screen safety updates. Parents can modify maximum session minutes and bedtime constraints, while children can toggle custom sensory configurations like calm mode:"),
      codeBlock(
`// app/api/child/screen-safety/route.ts
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  
  if (session.user.role === "child") {
    const update = {};
    if (typeof body?.calmMode === "boolean") update["screenSafety.calmMode"] = body.calmMode;
    if (typeof body?.colorBlindMode === "boolean") update["screenSafety.colorBlindMode"] = body.colorBlindMode;
    
    const updated = await Child.findByIdAndUpdate(session.user.id, { $set: update }, { new: true });
    return NextResponse.json({ success: true, screenSafety: updated.screenSafety });
  }

  const update = {};
  if (typeof body.maxSessionMinutes === "number") update["screenSafety.maxSessionMinutes"] = body.maxSessionMinutes;
  if (typeof body.cooldownMinutes === "number") update["screenSafety.cooldownMinutes"] = body.cooldownMinutes;
  if (typeof body.bedtimeStart === "string") update["screenSafety.bedtimeStart"] = body.bedtimeStart;

  const updated = await Child.findOneAndUpdate(
    { _id: body.childId, parentId: session.user.id },
    { $set: update },
    { new: true }
  );
  return NextResponse.json({ success: true, screenSafety: updated.screenSafety });
}`
      ),

      h2("6.5 User Interface"),
      p("The user interface was built to separate complex parental tools from simple child activities, keeping the overall experience clean and intuitive."),

      h3("6.5.1 Description"),
      bullet("User Experience (UX): Designed with large interactive buttons, readable text weights, and bright avatars for kids. Parent sections use structured dashboards, list tables, and toggle configurations."),
      bullet("Accessibility: Toggles for Calm Mode (removing secondary visual items and looping animations) and Color-Blind Mode are integrated directly into the Child header."),
      bullet("Responsive Layouts: The CSS uses Tailwind grids and flexboxes, adapting across mobile phones, tablets, and desktops."),

      h3("6.5.2 Interface Screenshots"),
      p("This section lists the key visual interfaces of the Wonder Tales platform:"),
      h3("6.5.2.1 Parent Portal (Sign In and Dashboard Overview)"),
      p("[Insert Figure 6.1 Parent Login and Interface Here]"),
      p("This portal serves as the entry page for parent login and displays the core dashboard layout where children profiles are listed."),
      
      h3("6.5.2.2 Child Dashboard and Welcome Screen"),
      p("[Insert Figure 6.2 Child Portal Welcome Screen Here]"),
      p("The child portal screen featuring simple avatar selectors, navigation links to stories, cartoons, quizzes, and the Shop."),

      h3("6.5.2.3 AI Story Generator Interface"),
      p("[Insert Figure 6.3 AI Story Creation Interface Here]"),
      p("The story creator widget allowing children to select moral themes, characters, languages, and custom settings before generating the text."),

      h3("6.5.2.4 Digital Library and TTS Reader"),
      p("[Insert Figure 6.4 Digital Book Reader Interface Here]"),
      p("The interface displaying custom generated stories and preloaded books with page controls and Text-to-Speech audio controls."),

      h3("6.5.2.5 Bedtime and Screen-Time Takeover Lock"),
      p("[Insert Figure 6.5 Bedtime Lock Takeover Screen Here]"),
      p("The fullscreen lockout screen that covers the child portal when bedtime is reached or daily maximum session minutes have expired."),

      h2("6.6 Program Deployment"),
      p("Wonder Tales was deployed to cloud hosting environments:"),
      bullet("Web Server Hosting: Deployed on Vercel, integrating with our GitHub repository to automate code builds and trigger testing routines on push events."),
      bullet("Database Hosting: Deployed on MongoDB Atlas with automated scaling clusters, daily backups, and encrypted connection links."),
      bullet("Socket.io Proxying: Next.js API server configuration proxies WebSocket handshake events, ensuring real-time parent alerts trigger immediately."),

      h2("6.7 Chapter Summary"),
      p("This chapter outlined the development and implementation phases of Wonder Tales. We examined the initial requirements analysis, three-tier design layout, and the sprints within our Incremental process. We reviewed concrete backend code files for authentication limits, AI story generation, and screen time management. Finally, we detailed the interface designs, visual layouts, and cloud deployment setups, confirming the platform is complete and ready for execution."),
    ]
  }]
});

// Write file
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/chapter6-draft.docx', buffer);
console.log('Chapter 6 DOCX created successfully');
