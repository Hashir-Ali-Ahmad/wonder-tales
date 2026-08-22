import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';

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
      h1("CHAPTER 5: DATABASE"),

      h2("5.1 Database Introduction"),
      p("In any web application, the database layer acts as the foundation for state storage, retrieval, and persistent record-keeping. For Wonder Tales, a specialized web platform targeting two distinct user types (parents and child learners), the database design needs to accommodate relational connections (like linking a child profile to a parent account) while handling unstructured and semi-structured child safety settings and AI-generated records. Because child profiles require customizable, nested controls (e.g. customized daily screen session durations, bedtime locks, safety configurations, progress points, and custom rewards), a highly flexible data storage model is required. The database layer must also scale efficiently to capture high-frequency child activity events, such as tracking page turns in preloaded digital books, video playback durations, real-time activity feeds, and progress logging, all without introducing latency to the child's interactive experience."),

      h2("5.2 Selected Database"),
      p("The chosen database for the Wonder Tales platform is MongoDB, a document-oriented NoSQL database. MongoDB stores data in binary JSON-like format called BSON (Binary JSON), allowing schemas to evolve dynamically. Rather than mapping records to fixed columns in tables, documents are grouped in collections. In the Wonder Tales backend, MongoDB is integrated using Mongoose, a robust Object Data Modeling (ODM) library for Node.js and Next.js, providing structure, validations, and schema compilation in TypeScript."),

      h3("5.2.1 Reasons for Selection of the Database"),
      p("Several factors made MongoDB the optimal database model for this educational web application:"),
      bullet("Flexible and Nested Data Modeling: MongoDB allows us to nest documents. For instance, instead of creating several separate SQL tables with outer joins for child progress, streaking, safety settings, and custom Shop purchases, we can nest all these objects cleanly inside a single Child document. This simplifies read queries dramatically."),
      bullet("Schema Evolution: Because Wonder Tales was developed using the Incremental Model, database requirements changed as new features were designed (e.g. adding DOB-based birthday celebrations, streak shields, and shop transactions). MongoDB accommodates schema variations across documents, meaning older test documents do not crash the app when new fields are introduced."),
      bullet("NoSQL Alignment with JSON/JavaScript: Since the entire frontend and backend are written in TypeScript and JavaScript (Next.js), storing records in JSON-like formats avoids object-relational mapping impedance. Data read from the database is sent to the client as JSON without complex conversion."),
      bullet("Performance and Indexing: High-speed writes are supported out-of-the-box. This is crucial for capturing frequent updates from the child's screen session logging system which sends heartbeats every minute to prevent streak expiration or eye strain."),

      h3("5.2.2 Benefits of the Selected Database"),
      p("The implementation of MongoDB yields specific benefits for Wonder Tales:"),
      bullet("Single-Document Reads: A child's full dashboard profile, including screen safety limits, streak data, and mastered letters, can be fetched in a single db query instead of running expensive multi-table JOIN operations, resulting in fast load times."),
      bullet("Mongoose Middleware Integration: Using Mongoose enables pre-save validation hooks, such as hashing child passwords using bcrypt before saving, and post-delete cascade operations to clean up orphan collections."),
      bullet("Native Support for Subdocument Arrays: Assignments and learning histories are kept as arrays directly within the Child document, which keeps the related data co-located on disk for high performance."),

      h3("5.2.3 Limitations of the Selected Database"),
      p("Despite its strong performance, MongoDB introduces specific constraints that we managed in our architecture:"),
      bullet("Lack of Standard Relational Integrity: MongoDB does not enforce foreign key relationships at the database engine level. If a parent profile is deleted, we must handle the cleanup of child accounts, watch histories, and session logs programmatically inside our API handlers."),
      bullet("Memory Consumption: Because documents can grow and store embedded arrays, MongoDB allocates extra space on disk and memory to prevent fragmenting, which can increase database size compared to normalized SQL databases."),
      bullet("No Join Support (Mongoose Population): Reading cross-referenced collections requires running Mongoose 'populate' queries which essentially execute separate query lookups under the hood, introducing slight query overhead."),

      h2("5.3 Database Queries"),
      p("This section illustrates the actual database queries utilized in the Wonder Tales backend API routes. The interactions use Mongoose schemas to write, retrieve, modify, and delete documents."),

      h3("5.3.1 Create Query"),
      p("When a parent creates a new child account from their dashboard, the system hashes the password using bcrypt and inserts a new document into the children collection. Below is the Mongoose code executed in the child registration endpoint:"),
      codeBlock(
`// POST /api/child
const child = await Child.create({
  parentId: session.user.id,
  name,
  username,
  password: hashedPassword,
  avatar,
});`
      ),

      h3("5.3.2 Find All Query"),
      p("When a parent signs in to their parent portal, the system fetches all children accounts associated with their parent ID. The query uses Mongoose's .lean() option to retrieve raw BSON documents directly, bypassing Mongoose document instance instantiation for improved performance:"),
      codeBlock(
`// GET /api/child
const children = await Child.find({ 
  parentId: session.user.id 
}).lean();`
      ),

      h3("5.3.3 Find One Query"),
      p("During registration or profile editing, username uniqueness must be verified. We search for a single document matching the requested username:"),
      codeBlock(
`// Validation query
const existingChild = await Child.findOne({ username });`
      ),

      h3("5.3.4 Update Query"),
      p("When parents modify child profiles (e.g. changing the date of birth or updating safety settings), we run an update query. To bypass local Mongoose schema caching issues, we call the raw driver updateOne method:"),
      codeBlock(
`// PATCH /api/child/[id]
await Child.collection.updateOne(
  { _id: new mongoose.Types.ObjectId(id) },
  { $set: { dob: dob, lastBirthdayCelebrated: 0 } }
);`
      ),

      h3("5.3.5 Delete Query (Cascade Deletion)"),
      p("To comply with child privacy laws (COPPA) and ensure data cleanliness, deleting a child profile must completely remove all associated records. We perform a cascade delete using Promise.all to purge all custom generated stories, read history, watch history, and session logs, before deleting the child document itself:"),
      codeBlock(
`// DELETE /api/child/[id]
await Promise.all([
  Story.deleteMany({ childId: id }),
  ReadHistory.deleteMany({ childId: id }),
  WatchHistory.deleteMany({ childId: id }),
  SessionLog.deleteMany({ childId: id }),
]);
await Child.findByIdAndDelete(id);`
      ),

      h2("5.4 Database Tables (Collections)"),
      p("The Wonder Tales database consists of eight primary collections. The table below outlines each collection, its logical description, and its purpose in the system:"),

      new Table({
        width: {
          size: 100,
          type: WidthType.PERCENTAGE,
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Collection Name", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Primary Key", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Key Fields & References", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Description / Purpose", bold: true })] })] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("users")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("email, role, googleId")] }),
              new TableCell({ children: [p("Stores parent and admin profiles for authentication and onboarding status.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("children")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("parentId (FK), username, progress, screenSafety")] }),
              new TableCell({ children: [p("Main collection for child profile details, streak tracking, currency, and safety guidelines.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("books")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("title, language, ageGroup, pages")] }),
              new TableCell({ children: [p("Holds library of static digital stories, including Urdu and English texts and page images.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("cartoons")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("title, category, videoUrl, ageGroup")] }),
              new TableCell({ children: [p("Stores curated, ad-free educational videos and cartoon URLs with time statistics.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("stories")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("childId (FK), title, moral, content, audioUrl")] }),
              new TableCell({ children: [p("Stores custom AI-generated stories generated by the child, with TTS paths.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("readhistories")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("childId (FK), bookId (FK), currentPage")] }),
              new TableCell({ children: [p("Tracks page-by-page progress of each child reading library books.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("watchhistories")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("childId (FK), cartoonId (FK), completedPercent")] }),
              new TableCell({ children: [p("Stores completion percentage of child watching cartoon streams.")] }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({ children: [p("sessionlogs")] }),
              new TableCell({ children: [p("_id (ObjectId)")] }),
              new TableCell({ children: [p("childId (FK), date, activeMinutes, eyeBreaks")] }),
              new TableCell({ children: [p("Logs daily active minutes and eye health breaks to support parental controls.")] }),
            ],
          }),
        ],
      }),

      new Paragraph({ text: "", spacing: { after: 200 } }),

      h2("5.5 Database Schema Diagram"),
      p("A database schema design diagram visualizes the structure, properties, and direct associations between collections in MongoDB. It illustrates how the collections reference each other, providing a clear roadmap of how data flows in the application."),

      h3("5.5.1 Entities and Attributes"),
      p("The details of the entities and properties represented in the database schema design are detailed below:"),
      
      bullet("User Collection: Contains credentials, login method, account role, and timestamps."),
      bullet("Child Collection: Tracks credentials, nested progress maps, active homework assignments, and parental control presets."),
      bullet("SessionLog Collection: Stores daily screen usage, counting total minutes watched, breaks taken, and eye-strain alerts."),
      bullet("Story Collection: Records customized fairy tales, listing characters, moral themes, reading levels, and generated asset locations."),
      bullet("ReadHistory & WatchHistory Collections: Log-only relational tables that track content ingestion progress."),
      bullet("Book & Cartoon Collections: Static content repositories storing metadata, source paths, and languages."),

      h3("5.5.2 Relationships"),
      p("The schema relies on standard reference paths to represent relationships:"),
      bullet("One-to-Many (Parent to Children): A single document in the users collection with role parent can point to multiple child profiles via the parentId foreign key."),
      bullet("One-to-Many (Child to Activity Records): A Child document relates to multiple generated stories, read history logs, watch logs, and daily session logs through childId references."),
      bullet("Many-to-One (History to Content): Multiple read and watch records link back to a single Book or Cartoon document through bookId and cartoonId fields respectively."),

      h3("5.5.3 Diagram"),
      p("The database schema design diagram shows the structure of the Wonder Tales data store. Users are placed at the primary position, showing how they connect with child accounts. The Child document serves as the hub, linking out to parent accounts, generated stories, activity history, and session limits. Static books and cartoons are reference targets for the history tables. The layout and relationships are defined to scale cleanly as additional features are added:"),

      new Paragraph({ text: "[Insert Figure 5.1 Database Schema Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

      h2("5.6 Chapter Summary"),
      p("This chapter outlined the database layer of the Wonder Tales platform. We discussed the reasons for selecting MongoDB as our database engine, evaluating its strengths in dynamic JSON styling, subdocument co-location, and schema evolution, as well as its limitations regarding relational integrity. We demonstrated concrete Mongoose queries for profile saves, lookups, and cascade deletion. Finally, we documented the structural properties and associations between our collections in tabular and schema form, detailing the relational paths between parents, kids, learning histories, and generated stories."),
    ]
  }]
});

// Write file
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/chapter5-draft.docx', buffer);
console.log('Chapter 5 DOCX created successfully');
