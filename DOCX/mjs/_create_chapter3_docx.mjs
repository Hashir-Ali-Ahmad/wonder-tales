import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, ShadingType } from 'docx';

const headerShading = { type: ShadingType.SOLID, color: "B8CCE4", fill: "B8CCE4" };
const ganttYellow = { type: ShadingType.SOLID, color: "FFC000", fill: "FFC000" };
const ganttBlue = { type: ShadingType.SOLID, color: "B8CCE4", fill: "B8CCE4" };
const ganttWhite = { type: ShadingType.SOLID, color: "FFFFFF", fill: "FFFFFF" };

const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
};

function hCell(text, width) {
    return new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 20 })], alignment: AlignmentType.CENTER })],
        shading: headerShading, borders: cellBorders, width: { size: width, type: WidthType.PERCENTAGE },
        verticalAlign: "center",
    });
}
function dCell(text, width, center) {
    return new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, size: 20 })], alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT })],
        borders: cellBorders, width: { size: width, type: WidthType.PERCENTAGE }, verticalAlign: "center",
    });
}

function needsTable() {
    const headers = ["SR #", "Needs", "Need ID"];
    const rows = [
        ["1", "Safe, ad free, child friendly content environment", "N-01"],
        ["2", "AI powered personalized story generation", "N-02"],
        ["3", "Real time parental monitoring and control", "N-03"],
        ["4", "Bilingual learning support (English and Urdu)", "N-04"],
        ["5", "Intuitive, colorful, child friendly interface", "N-05"],
        ["6", "Secure authentication and data protection", "N-06"],
        ["7", "Gamified learning with rewards and levels", "N-07"],
    ];
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
            new TableRow({ children: [hCell(headers[0], 10), hCell(headers[1], 65), hCell(headers[2], 25)] }),
            ...rows.map(r => new TableRow({ children: [dCell(r[0], 10, true), dCell(r[1], 65), dCell(r[2], 25, true)] })),
        ],
    });
}

function frTable(id, name, desc, input, output, pre, post) {
    const pairs = [
        ["Functional Requirement ID", id], ["Name", name], ["Description", desc],
        ["Input", input], ["Output", output], ["Precondition", pre], ["Postcondition", post],
    ];
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: pairs.map(([k, v]) => new TableRow({
            children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: k, bold: true, size: 20 })] })], shading: headerShading, borders: cellBorders, width: { size: 30, type: WidthType.PERCENTAGE }, verticalAlign: "center" }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: v, size: 20 })] })], borders: cellBorders, width: { size: 70, type: WidthType.PERCENTAGE }, verticalAlign: "center" }),
            ]
        })),
    });
}

function mappingTable() {
    const frs = ["FR-01","FR-02","FR-03","FR-04","FR-05","FR-06","FR-07","FR-08","FR-09","FR-10","FR-11","FR-12","FR-13","FR-14"];
    // N-01=Safe, N-02=AI Story, N-03=RT Monitor, N-04=Bilingual, N-05=Child UI, N-06=Secure, N-07=Gamified
    const map = {
        "FR-01": [0,0,0,0,1,1,0], "FR-02": [0,0,0,0,1,1,0], "FR-03": [1,0,0,0,1,1,0],
        "FR-04": [0,1,0,0,1,0,0], "FR-05": [1,1,0,0,1,0,0], "FR-06": [0,0,0,1,1,0,0],
        "FR-07": [0,0,0,1,1,0,0], "FR-08": [0,0,0,0,1,0,0], "FR-09": [0,0,0,0,1,0,1],
        "FR-10": [0,0,1,0,1,1,0], "FR-11": [0,0,1,0,1,0,0], "FR-12": [0,0,1,0,0,0,0],
        "FR-13": [0,0,1,0,1,0,1], "FR-14": [1,0,0,1,1,0,0],
    };
    const needs = ["N-01","N-02","N-03","N-04","N-05","N-06","N-07"];
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
            new TableRow({ children: [hCell("#", 10), ...needs.map(n => hCell(n, 12))] }),
            ...frs.map(fr => new TableRow({
                children: [dCell(fr, 10, true), ...map[fr].map(v => dCell(v ? "\u2713" : "X", 12, true))],
            })),
        ],
    });
}

function ganttTable() {
    const months = ["Sept-Oct","Nov","Dec","Jan","Feb","March","April","May"];
    const activities = [
        { name: "Planning", fills: [1,0,0,0,0,0,0,0] },
        { name: "Requirement\nEngineering", fills: [0,1,0,0,0,0,0,0] },
        { name: "Design", fills: [0,0,1,0,0,0,0,0] },
        { name: "Code", fills: [0,0,0,1,1,1,0,0] },
        { name: "Testing", fills: [0,0,0,0,0,0,1,0] },
        { name: "Deployment", fills: [0,0,0,0,0,0,0,1] },
    ];
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
            new TableRow({ children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Activity", bold: true, size: 20 })] })], shading: ganttYellow, borders: cellBorders, width: { size: 16, type: WidthType.PERCENTAGE } }),
                ...months.map(m => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: m, bold: true, size: 18 })], alignment: AlignmentType.CENTER })], shading: ganttYellow, borders: cellBorders, width: { size: 10.5, type: WidthType.PERCENTAGE } })),
            ]}),
            ...activities.map(a => new TableRow({ children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: a.name, size: 20 })] })], shading: ganttYellow, borders: cellBorders }),
                ...a.fills.map(f => new TableCell({ children: [new Paragraph({ text: "" })], shading: f ? ganttBlue : ganttWhite, borders: cellBorders })),
            ]})),
        ],
    });
}

const p = (text, sp) => new Paragraph({ children: [new TextRun({ text, size: 22 })], spacing: { after: sp || 200 } });
const h2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } });
const h3 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } });
const h4 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_4, spacing: { before: 150, after: 80 } });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 60 } });
const label = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, italics: true, size: 20 })], spacing: { after: 80 } });

const doc = new Document({ sections: [{ properties: {}, children: [
    new Paragraph({ text: "CHAPTER 3: REQUIREMENT ENGINEERING", heading: HeadingLevel.HEADING_1 }),

    h2("3.1 Proposed System"),
    p("The proposed system, Wonder Tales, is an AI powered educational web application built specifically for children between the ages of three and eight. The whole idea behind the platform is to give young kids a safe digital space where they can read custom AI stories, learn the English and Urdu alphabets, practice basic numbers, and take fun quizzes, all without ever being exposed to ads, outside links, or harmful content. What really sets Wonder Tales apart from regular educational apps is that it does not just throw random videos at kids and hope they learn something. Instead, it uses the Groq AI model to write brand new stories every single time a child asks for one. The child picks a theme, picks a character, picks a moral lesson, and the AI writes a complete story just for them. On the other side, parents get their own dashboard where they can watch what their child is doing in real time, assign them learning tasks, and track how much progress they have made. The whole system runs on a dual portal setup, with a completely separate experience for parents and kids."),

    h2("3.2 Understanding the System"),
    p("Before jumping into the actual design and code, it is very important to fully understand who will use Wonder Tales, who has a stake in it, what domain it falls under, and what the system actually needs to work properly. This section breaks all of that down."),

    h3("3.2.1 User Involvement"),
    p("Wonder Tales is designed for two main types of users who interact with the platform in very different ways:"),
    bullet("Parents: Parents are the ones who first sign up on Wonder Tales using their Google account. Once they are in, they create child profiles by picking a name, username, password, and avatar for each child. After that, parents use their dashboard to monitor progress, check XP and level stats, view the stories their children have read, and assign learning missions. Parents are basically the supervisors of the whole experience."),
    bullet("Children: Children log into Wonder Tales using the simple username and password that their parent set up for them. Once inside, they land on a colorful dashboard made just for kids. From there they can create new AI stories, read old ones, learn English and Urdu alphabets, practice numbers, and take quizzes. Every action they take earns them XP and helps them level up. Children never see ads, outside links, or anything unsafe."),

    h3("3.2.2 Stakeholders"),
    p("The following are the stakeholders involved in the Wonder Tales project:"),
    bullet("Development Team (responsible for building and maintaining the platform)"),
    bullet("Project Supervisor (provides guidance and evaluates the project)"),
    bullet("Parents (primary users who register, manage children, and monitor progress)"),
    bullet("Children (end users who interact with learning modules, stories, and quizzes)"),
    bullet("Educational Institutions (may use or recommend the platform for early learning)"),

    h3("3.2.3 Domain"),
    p("Wonder Tales sits right at the intersection of educational technology and child safety. The platform is built around the idea that young children need a controlled, enriching digital environment instead of the random content they get on mainstream apps. By using AI to generate stories and by giving parents live monitoring tools, Wonder Tales turns passive screen time into active learning time. The platform covers early literacy in two languages, basic numeracy, moral storytelling, and gamified quizzes, all inside one safe web application. It also uses real time communication through Socket IO so that parent dashboards stay updated without needing to refresh the page."),

    h4("3.2.3.1 Tech Stack"),
    bullet("Frontend: Next.js 16 (React based, App Router with Server and Client Components)"),
    bullet("Backend: Next.js API Routes (built into the same codebase)"),
    bullet("Database: MongoDB Atlas with Mongoose ODM"),
    bullet("AI Story Engine: Groq Cloud API using the Llama 3.3 70B model"),
    bullet("Authentication: NextAuth.js (Google OAuth for parents, Credentials for children)"),
    bullet("Real Time: Socket IO on a custom Node.js server (server.ts)"),
    bullet("Text to Speech: Web Speech API for English, server side TTS proxy for Urdu"),
    bullet("Styling: Tailwind CSS with custom animations using GSAP and Framer Motion"),
    bullet("Language: TypeScript (full stack)"),

    h3("3.2.4 Needs of System"),
    label("Table 3.1 User Needs of System"),
    needsTable(),
    p(""),

    h2("3.3 Requirement Engineering"),
    p("This section lists out all the functional and non functional requirements for Wonder Tales. Each functional requirement describes a specific thing the system must be able to do. The non functional requirements describe how well the system should perform those tasks."),

    h3("3.3.1 Functional Requirements"),

    label("Table 3.2 Functional Requirement 01"),
    frTable("FR-01", "Parent Registration", "Allow parents to register on Wonder Tales using their Google account through OAuth.", "Google account credentials", "Registered parent profile in the database", "Parent must have a Google account", "Parent account is created and session is started"),
    p(""),
    label("Table 3.3 Functional Requirement 02"),
    frTable("FR-02", "Child Login", "Allow children to log into Wonder Tales using the username and password their parent created for them.", "Username and password", "Child dashboard is displayed", "Child account must exist in the system", "Child is logged in and JWT session token is created"),
    p(""),
    label("Table 3.4 Functional Requirement 03"),
    frTable("FR-03", "Child Profile Creation", "Allow parents to create child profiles with a name, username, password, and avatar emoji.", "Child details (name, username, password, avatar)", "New child profile linked to the parent", "Parent must be logged in", "Child account is saved in MongoDB with hashed password"),
    p(""),
    label("Table 3.5 Functional Requirement 04"),
    frTable("FR-04", "AI Story Generation", "Allow children to generate new stories by picking a theme, character, and moral lesson. The system calls Groq AI to write the story.", "Theme, character, moral, reading level, child ID", "A new AI generated story saved to the database", "Child must be logged in", "Story is saved and the child is taken to the Storybook Reader"),
    p(""),
    label("Table 3.6 Functional Requirement 05"),
    frTable("FR-05", "Storybook Reader", "Display the AI generated story in a beautiful book style layout with a title page on the left and story text on the right.", "Story ID", "Full story displayed in book format with TTS button", "Story must exist in the database", "Child can read the story and listen to it using text to speech"),
    p(""),
    label("Table 3.7 Functional Requirement 06"),
    frTable("FR-06", "English Alphabet Module", "Display all 26 English letters as interactive cards. Clicking a letter plays its pronunciation and awards XP.", "Child interaction (click on letter card)", "Letter pronunciation played and XP updated", "Child must be logged in", "XP is added to the child's progress"),
    p(""),
    label("Table 3.8 Functional Requirement 07"),
    frTable("FR-07", "Urdu Alphabet Module", "Display the full Urdu alphabet in right to left layout. Clicking a letter plays Urdu audio through the server side TTS proxy.", "Child interaction (click on Urdu letter card)", "Urdu letter audio played and XP updated", "Child must be logged in", "XP is added and audio is cached in the browser"),
    p(""),
    label("Table 3.9 Functional Requirement 08"),
    frTable("FR-08", "Numbers Learning Module", "Display numbers 1 to 20 with visual counting objects. Clicking plays pronunciation and awards XP.", "Child interaction (click on number card)", "Number pronunciation played and XP updated", "Child must be logged in", "XP is added to the child's progress"),
    p(""),
    label("Table 3.10 Functional Requirement 09"),
    frTable("FR-09", "Mastery Quiz", "Present gamified quiz questions to test what the child has learned from the learning modules.", "Child answers to quiz questions", "Quiz score and results", "Child must have used at least one learning module", "Score is recorded and XP is awarded based on performance"),
    p(""),
    label("Table 3.11 Functional Requirement 10"),
    frTable("FR-10", "Parent Dashboard", "Show parents an overview of all their children including XP stats, stories read, quizzes done, and live activity feed.", "Parent session", "Dashboard with stats cards and children list", "Parent must be logged in and have at least one child", "Dashboard data is fetched directly from MongoDB at render time"),
    p(""),
    label("Table 3.12 Functional Requirement 11"),
    frTable("FR-11", "Assignment System", "Allow parents to assign specific learning modules to their children as homework missions.", "Module name, title, child ID", "Assignment saved inside the child document", "Parent must be logged in", "Child sees the assignment banner on their dashboard"),
    p(""),
    label("Table 3.13 Functional Requirement 12"),
    frTable("FR-12", "Real Time Activity Feed", "Show live updates on the parent dashboard when the child performs any action on the platform.", "Socket IO events from child actions", "Live feed entries on the parent dashboard", "Both parent and child must have active sessions", "Parent sees the activity without refreshing the page"),
    p(""),
    label("Table 3.14 Functional Requirement 13"),
    frTable("FR-13", "Progress Tracking", "Automatically track and update XP and level for every child. Level is calculated as floor of XP divided by 100 plus 1.", "XP value and activity type", "Updated XP and level in the child document", "Child must be logged in", "Progress bar and level badge update on the child dashboard"),
    p(""),
    label("Table 3.15 Functional Requirement 14"),
    frTable("FR-14", "Text to Speech", "Read story text and letter names out loud. English uses browser Web Speech API. Urdu uses the server side TTS proxy.", "Text string and language code", "Audio playback of the text", "None", "Audio plays in the browser and Urdu audio is cached for repeat use"),
    p(""),

    h3("3.3.2 Non Functional Requirements"),
    p("Here are the non functional requirements for the Wonder Tales platform:"),
    bullet("Performance: The AI story engine must return a complete story within a few seconds so the child does not lose interest while waiting. All pages should load fast and feel smooth."),
    bullet("Scalability: The database and server setup should be able to handle more and more families signing up over time without slowing down or crashing."),
    bullet("Availability: Wonder Tales should be available to use at all times with very little downtime, since children may use it at any hour during the day."),
    bullet("Security: All child passwords must be hashed using bcrypt before storing in the database. Parent sessions use JWT tokens. No sensitive data should ever be exposed in the browser."),
    bullet("Usability: The child portal must use very large buttons, bright colors, and simple navigation so that even a three year old can use it without needing help from an adult."),
    bullet("Compatibility: The platform must work properly on all modern browsers including Chrome, Firefox, Safari, and Edge. It must also be fully responsive on tablets and desktops."),
    bullet("Reliability: Once a story is generated and saved, it must always be available in the child's bookshelf. Data must not be lost between sessions."),

    h3("3.3.3 Requirements Baseline"),
    p("The requirements baseline acts as a fixed starting point for everything we plan to build in Wonder Tales. It is basically a snapshot of all the agreed upon functional and non functional requirements at this stage of the project. This baseline makes sure that everyone involved, including the development team and the project supervisor, is on the same page about what features will be included and what will not. If any changes need to be made later on, they will be compared against this baseline so we can clearly see what was added, removed, or modified. Having this reference point is very important for keeping the project organized and making sure we do not lose track of what we originally planned to deliver."),

    h3("3.3.4 Need to Feature Mapping"),
    label("Table 3.16 Need to Feature Mapping"),
    mappingTable(),
    p(""),

    h2("3.4 Gantt Chart"),
    p("The following Gantt chart shows the planned timeline for the Wonder Tales project. Each phase of the project has been assigned a specific time period based on the overall academic calendar."),
    label("Figure 3.1 Gantt Chart"),
    ganttTable(),
    p(""),

    h2("3.5 Hurdles in Optimizing the Current System"),
    p("Building Wonder Tales is not without its challenges. One of the biggest hurdles is making the AI story engine fast enough for young children. Kids have very short attention spans, so if the story takes more than a few seconds to generate, they will lose interest and walk away. Getting the Groq API to return a properly formatted JSON response every single time is another challenge, because sometimes AI models produce unexpected output that breaks the parsing logic. On the Urdu side, the text to speech situation is tricky because most browsers do not support Urdu speech natively, which is why we had to build a separate server side proxy that fetches audio from an external service. Making sure that proxy is fast and reliable adds more complexity. Security is also a constant concern because we are dealing with child data, and any leak or vulnerability would be a serious issue. Finally, keeping the child interface simple enough for a three year old while still packing in all these features requires a lot of careful design thinking."),

    h2("3.6 Chapter Summary"),
    p("This chapter went through the full requirements engineering process for Wonder Tales. We started by explaining what the proposed system actually is and who will use it. Then we listed out all seven system needs and mapped them to fourteen specific functional requirements, each one described in a detailed table. We also covered the non functional requirements like performance, security, and usability that are just as important for making the platform work properly. The Gantt chart showed how we planned to spread the work across the academic year. Finally, we talked about the real challenges we expect to face while building the system. The next chapter will cover the system design, including the database schema, architecture diagrams, and user interface wireframes."),
]}]});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/chapter3-draft.docx', buffer);
console.log('Chapter 3 document created successfully');
