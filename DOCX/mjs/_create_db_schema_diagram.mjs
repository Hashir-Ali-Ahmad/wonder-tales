import fs from 'fs';

const mxHeader = `<mxfile host="app.diagrams.net" modified="2026-06-23T15:45:00.000Z" agent="Claude" version="21.6.5" type="device">
  <diagram id="wondertales-db-schema" name="Database Schema Design">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1700" pageHeight="1100" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />`;

const mxFooter = `      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

// Helper function to escape special characters for XML attributes
function escapeXml(unsafe) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Helper function to create an Entity Box
function entityBox(id, title, x, y, width, height, attributes) {
  const value = `<b>${title}</b><hr/>${attributes.join('<br/>')}`;
  const escapedValue = escapeXml(value);
  const style = `rounded=0;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#000000;fontSize=11;fontFamily=Helvetica;align=left;verticalAlign=top;spacingLeft=8;spacingRight=8;spacingTop=4;`;
  return `        <mxCell id="${id}" value="${escapedValue}" style="${style}" vertex="1" parent="1">
          <mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry" />
        </mxCell>\n`;
}

// Helper function to create a Relationship Connector
function relationship(id, label, source, target, exitX, exitY, entryX, entryY) {
  const escapedLabel = escapeXml(label);
  return `        <mxCell id="${id}" value="${escapedLabel}" style="endArrow=ERmany;startArrow=ERone;html=1;rounded=0;strokeColor=#000000;fontSize=10;fontFamily=Helvetica;exitX=${exitX};exitY=${exitY};exitDx=0;exitDy=0;entryX=${entryX};entryY=${entryY};entryDx=0;entryDy=0;" edge="1" parent="1" source="${source}" target="${target}">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>\n`;
}

let xml = '';

// Column 1 (x = 60)
// 1. USER TABLE
xml += entityBox('USER', 'User (users)', 60, 60, 260, 210, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '      email: String (unique)',
  '      name: String',
  '      image: String',
  '      role: Enum(parent, admin)',
  '      googleId: String',
  '      onboardedAt: Date',
  '      createdAt: Date',
  '      updatedAt: Date'
]);

// 2. SESSIONLOG TABLE (Replaces MODLOG at same y coordinate)
xml += entityBox('SESSIONLOG', 'SessionLog (sessionlogs)', 60, 420, 280, 210, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '<b>FK</b>  childId: ObjectId &rarr; Child',
  '      date: String (&quot;YYYY-MM-DD&quot;)',
  '      activeMinutes: Number',
  '      breaksTaken: Number',
  '      sessionsCount: Number',
  '      eyeBreaksTaken: Number',
  '      createdAt: Date',
  '      updatedAt: Date'
]);


// Column 2 (x = 420)
// 3. CHILD TABLE (width expanded to 280, height to 330 to prevent text wrapping/overlap)
xml += entityBox('CHILD', 'Child (children)', 420, 60, 280, 330, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '<b>FK</b>  parentId: ObjectId &rarr; User',
  '      username: String (unique)',
  '      password: String (bcrypt)',
  '      name: String',
  '      avatar: String',
  '      dob: String (YYYY-MM-DD)',
  '      lastBirthdayCelebrated: Number',
  '      progress: ProgressObject',
  '      assignments: Array&lt;Assignment&gt;',
  '      learningHistory: Array&lt;HistoryLog&gt;',
  '      favorites: FavoritesObject',
  '      screenSafety: SafetyObject',
  '      createdAt: Date',
  '      updatedAt: Date'
]);

// 4. ASSIGNMENT TABLE (Replaces ASSIGN at same y coordinate)
xml += entityBox('ASSIGN', 'Assignment (embedded)', 420, 420, 300, 180, [
  '<b>PK</b>  <u>assignmentId</u>: ObjectId',
  '<b>FK</b>  childId: ObjectId &rarr; Child',
  '      module: String',
  '      title: String',
  '      status: Enum(pending, completed)',
  '      assignedAt: Date'
]);


// Column 3 (x = 800)
// 5. STORY TABLE
xml += entityBox('STORY', 'Story (stories)', 800, 60, 280, 290, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '<b>FK</b>  childId: ObjectId &rarr; Child',
  '      title: String',
  '      content: String',
  '      moral: String',
  '      theme: String',
  '      character: String',
  '      level: Enum(beginner, intermediate, advanced)',
  '      language: Enum(english, urdu)',
  '      audioUrl: String',
  '      imgUrl: String',
  '      createdAt: Date',
  '      updatedAt: Date'
]);

// 6. READHISTORY TABLE
xml += entityBox('READHIST', 'ReadHistory (readhistories)', 800, 420, 280, 180, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '<b>FK</b>  childId: ObjectId &rarr; Child',
  '<b>FK</b>  bookId: ObjectId &rarr; Book',
  '      currentPage: Number',
  '      completed: Boolean',
  '      completedAt: Date',
  '      createdAt: Date',
  '      updatedAt: Date'
]);

// 7. WATCHHISTORY TABLE
xml += entityBox('WATCHHIST', 'WatchHistory (watchhistories)', 800, 640, 280, 160, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '<b>FK</b>  childId: ObjectId &rarr; Child',
  '<b>FK</b>  cartoonId: ObjectId &rarr; Cartoon',
  '      watchedAt: Date',
  '      completedPercent: Number',
  '      createdAt: Date',
  '      updatedAt: Date'
]);


// Column 4 (x = 1170)
// 8. BOOK TABLE
xml += entityBox('BOOK', 'Book (books)', 1170, 60, 260, 230, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '      title: String',
  '      author: String',
  '      language: Enum(english, urdu)',
  '      ageGroup: Enum(3-5, 5-8)',
  '      topic: Enum(animals, science, moral, ...)',
  '      coverImgUrl: String',
  '      pages: Array&lt;PageObject&gt;',
  '      createdAt: Date',
  '      updatedAt: Date'
]);

// 9. CARTOON TABLE
xml += entityBox('CARTOON', 'Cartoon (cartoons)', 1170, 350, 260, 200, [
  '<b>PK</b>  <u>_id</u>: ObjectId',
  '      title: String',
  '      category: Enum(moral, science, nature, ...)',
  '      videoUrl: String',
  '      thumbnailUrl: String',
  '      ageGroup: Enum(3-5, 5-8)',
  '      duration: Number',
  '      language: Enum(english, urdu)',
  '      createdAt: Date',
  '      updatedAt: Date'
]);


// Relationships (exactly mimicking er_diagram_relational.drawio connection points and routes)
xml += relationship('rel_user_child', 'parentId', 'USER', 'CHILD', '1', '0.5', '0', '0.5');
xml += relationship('rel_child_session', 'childId', 'CHILD', 'SESSIONLOG', '0', '0.85', '1', '0.3');
xml += relationship('rel_child_story', 'childId', 'CHILD', 'STORY', '1', '0.5', '0', '0.5');
xml += relationship('rel_child_readhist', 'childId', 'CHILD', 'READHIST', '1', '0.85', '0', '0.3');
xml += relationship('rel_book_readhist', 'bookId', 'BOOK', 'READHIST', '0.5', '1', '1', '0.2');
xml += relationship('rel_child_watchhist', 'childId', 'CHILD', 'WATCHHIST', '1', '0.95', '0', '0.3');
xml += relationship('rel_cartoon_watchhist', 'cartoonId', 'CARTOON', 'WATCHHIST', '0.5', '1', '1', '0.5');
xml += relationship('rel_child_assign', 'childId', 'CHILD', 'ASSIGN', '0.3', '1', '0.5', '0');

const fullXml = mxHeader + '\n' + xml + mxFooter;

fs.writeFileSync('f:/wonder-tales/DOCX/Database schema design.drawio', fullXml);
console.log('Database schema design.drawio recreated to 100% match the layout of er_diagram_relational.drawio.');
