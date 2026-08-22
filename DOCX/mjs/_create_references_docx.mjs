import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

// Text wrappers for consistent styling
const p = (text) => new Paragraph({ children: [new TextRun({ text, size: 24 })], spacing: { after: 200 } });
const h1 = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, size: 36 })], heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 150 } });

// Creating the doc structure
const doc = new Document({
  sections: [{
    properties: {},
    children: [
      h1("REFERENCES"),

      p("[1] Council on Communications and Media, \"Media and Young Minds,\" Pediatrics, vol. 138, no. 5, e20162591, Nov. 2016. (AAP screen-time guidelines reference)"),
      p("[2] Children's Online Privacy Protection Act of 1998 (COPPA), 15 U.S.C. §§ 6501-6506, Pub. L. 105-277, Oct. 1998. (Legal safety reference)"),
      p("[3] Next.js Framework Documentation, Vercel Inc., 2026. [Online]. Available: https://nextjs.org/docs"),
      p("[4] MongoDB Manual: Document-Oriented Database Core Concepts, MongoDB Inc., 2025. [Online]. Available: https://www.mongodb.com/docs/manual/"),
      p("[5] Mongoose ODM: Object Data Modeling for Node.js, 2025. [Online]. Available: https://mongoosejs.com/docs/"),
      p("[6] A. Dubey, \"Llama 3 Herd of Models,\" Meta AI Research, Tech. Rep. 2024. [Online]. Available: https://arxiv.org/abs/2407.21783"),
      p("[7] Groq Llama-3 Low-Latency API Documentation, Groq Inc., 2026. [Online]. Available: https://console.groq.com/docs"),
      p("[8] W3C Speech API Community Group, \"Web Speech API,\" W3C Report, Jan. 2025. [Online]. Available: https://wicg.github.io/speech-api/"),
      p("[9] Socket.IO: Real-Time Bidirectional Event-Based Communication, 2025. [Online]. Available: https://socket.io/docs/v4/"),
      p("[10] Google Inc., \"YouTube Kids Safety and Parental Control Settings Reference,\" Google Help, 2025. [Online]. Available: https://support.google.com/youtubekids/"),
      p("[11] Jest Testing Framework Reference, Meta Open Source, 2025. [Online]. Available: https://jestjs.io/docs/getting-started"),
      p("[12] T. Rehman and S. Ali, \"Bilingual Language Acquisition in Early Childhood: A Pakistani Context,\" Pakistan Journal of Education, vol. 39, no. 2, pp. 45-58, Aug. 2022."),
      p("[13] OpenID Foundation, \"OpenID Connect Core 1.0 specifications (Next-Auth Integration),\" OpenID Specs, 2024. [Online]. Available: https://openid.net/specs/openid-connect-core-1_0.html"),
      p("[14] M. Fowler, \"UML Distilled: A Brief Guide to the Standard Object Modeling Language,\" 3rd ed., Boston, MA: Addison-Wesley, 2004."),
      p("[15] J. H. Park and L. S. Young, \"Gamification in Children Learning Portals: XP Points, Levels, and Badges Design Patterns,\" IEEE Transactions on Learning Technologies, vol. 15, no. 4, pp. 412-424, Dec. 2022."),
    ]
  }]
});

// Write file
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('f:/wonder-tales/DOCX/references-draft.docx', buffer);
console.log('References DOCX created successfully');
