import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

const p = (text) => new Paragraph({ children: [new TextRun({ text, size: 22 })], spacing: { after: 200 } });
const h2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } });
const h3 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 60 } });

const doc = new Document({ sections: [{ properties: {}, children: [
    new Paragraph({ text: "CHAPTER 4: DESIGN", heading: HeadingLevel.HEADING_1 }),

    h2("4.1 Software Process Model"),
    p("In this project, we are using the Incremental Model as our software development process. A software process model is a step-by-step plan that helps developers build and manage software from start to finish. It gives us a clear path to follow so that nothing gets missed during development. There are many different models available, such as the Waterfall Model, Agile Model, and Spiral Model. However, for a web application like Wonder Tales, the Incremental Model is the most practical choice. In this model, the project is broken down into smaller, manageable chunks called increments. Every increment goes through the standard phases of planning, designing, coding, and testing. Once an increment is finished, it is added to the main project."),

    h3("4.1.1 Benefits of Selected Model"),
    p("Using the Incremental Model for Wonder Tales gives us several major benefits:"),
    bullet("Constant Feedback: Because we build the project in small pieces, we can test each piece (like the learning modules) with real users and get feedback before moving on to the next part."),
    bullet("Lower Risk: By tackling the hardest parts first, like the AI story engine, we reduce the chance of the entire project failing at the end."),
    bullet("Easy to Change: If we need to change how the child dashboard looks based on supervisor feedback, it is much easier to do in this model compared to the strict Waterfall model."),
    bullet("Clear Progress: At the end of every stage, we have a working piece of software. This makes it very easy to show progress to our teachers and supervisors."),
    bullet("Step by Step Improvement: We can continuously improve the app. For example, we can launch the English alphabet module first, test it, and then build the Urdu module in the next increment."),
    p(""),

    h3("4.1.2 Limitations of Selected Model"),
    p("While the Incremental Model is great, it does have a few drawbacks that we have to manage carefully:"),
    bullet("Hard to Manage Connections: Since we are building Wonder Tales in pieces, we have to be very careful that the new pieces (like the quiz module) connect properly with the old pieces (like the XP tracking system)."),
    bullet("Growing Complexity: As more and more increments are added, the overall codebase becomes larger and more complicated to manage."),
    bullet("Needs Good Planning: If the initial database design for parents and children is wrong, it will cause huge problems in the later increments. Everything must be planned perfectly from day one."),
    bullet("Heavy Testing: Every time we add a new feature, we have to test the entire platform again to make sure the new code did not break the old code."),
    p(""),

    h2("4.2 Design"),
    p("The design phase is where we take all the requirements from Chapter 3 and turn them into visual diagrams. This helps the development team understand exactly how the database, classes, and user flows will work before any code is actually written."),
    
    new Paragraph({ text: "[Insert Figure 4.1 Incremental Model Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),
    
    h3("4.2.1 Methodology of Proposed System"),
    p("The methodology diagram shows the exact step-by-step flow of how Wonder Tales operates. It starts with the parent registering and creating a child profile. Then it shows the child logging in, interacting with the AI story generator, reading the story, and taking a quiz. Finally, it shows the system updating the progress and the parent monitoring that progress on their dashboard."),
    new Paragraph({ text: "[Insert Figure 4.2 Methodology Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h3("4.2.2 Entity Relationship Diagram"),
    p("The Entity Relationship (ER) Diagram shows how data is structured and connected inside our MongoDB database. The main entities in Wonder Tales are Parent, Child, Story, Progress, and Assignment. A Parent can have multiple Children (one-to-many relationship). A Child can generate multiple Stories and have multiple Assignments. The Progress entity stores the XP and Level data and is directly linked to the Child entity."),
    new Paragraph({ text: "[Insert Figure 4.3 ER Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h3("4.2.3 UML Diagrams"),
    p("UML (Unified Modeling Language) diagrams are standard visual charts that developers use to plan out the structure and behavior of a system. By using these diagrams, we can clearly document how Wonder Tales will function, which makes the actual coding phase much smoother."),

    h3("4.2.3.1 Use Case Diagram of the System"),
    p("The Use Case diagram shows the two main actors: the Parent and the Child. It shows what actions each actor can perform. For example, the Parent actor is connected to actions like Create Profile, View Dashboard, and Assign Homework. The Child actor is connected to actions like Generate Story, Play Quiz, and Learn Alphabets."),
    new Paragraph({ text: "[Insert Figure 4.4 Use-case Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h3("4.2.3.2 Class Diagram of the System"),
    p("The Class diagram is a detailed blueprint of the actual code structure. It shows the main classes like ParentClass, ChildClass, StoryEngine, and Dashboard. It also lists the attributes (like username, xp, level) and the methods (like generateStory, updateXP) that belong to each class. It shows how the StoryEngine interacts with the ChildClass to return a story."),
    new Paragraph({ text: "[Insert Figure 4.5 Class Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h3("4.2.3.3 Activity Diagram of the System"),
    p("The Activity diagram shows the logical flow of actions from start to finish. It traces a child's journey from logging in, choosing a learning module, interacting with the content, and finally earning XP. It shows the decision points, such as what happens if the child answers a quiz question incorrectly versus correctly."),
    new Paragraph({ text: "[Insert Figure 4.6 Activity Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h3("4.2.3.4 Sequence Diagram of the System"),
    p("The Sequence diagram shows the exact order of messages passed between different parts of the system over time. For Wonder Tales, we mapped out the AI story generation sequence. It shows the child making a request, the frontend sending that request to the backend API, the API calling the external Groq server, the server returning the text, the database saving it, and the frontend finally displaying it to the child."),
    new Paragraph({ text: "[Insert Figure 4.7 Sequence Diagram Here]", alignment: "center", spacing: { before: 200, after: 200 } }),

    h2("4.3 Chapter Summary"),
    p("This chapter laid out the entire design blueprint for Wonder Tales. We started by explaining why the Incremental Model is the best fit for our development process, highlighting both its strengths and its weaknesses. After that, we broke down the system's architecture using standard UML diagrams. The methodology flow, ER diagram, use case, class, activity, and sequence diagrams provide a very clear and technical roadmap. These design documents are extremely important because they ensure that the coding phase will be organized and that the final product will meet all the requirements discussed in the previous chapters."),
]}]});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/chapter4-draft.docx', buffer);
console.log('Chapter 4 DOCX created successfully');
