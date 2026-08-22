import fs from 'fs';

const mxHeader = `<mxfile version="14.6.13"><diagram id="diagram" name="Page-1"><mxGraphModel dx="1200" dy="1200" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0"><root><mxCell id="0" /><mxCell id="1" parent="0" />`;
const mxFooter = `</root></mxGraphModel></diagram></mxfile>`;

function node(id, value, x, y, width=150, height=60, style="rounded=1;whiteSpace=wrap;html=1;fontFamily=Helvetica;fontSize=14;") {
    return `<mxCell id="${id}" value="${value.replace(/\n/g, '&#xa;')}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry" /></mxCell>`;
}

function edge(id, source, target, style="endArrow=classic;html=1;") {
    return `<mxCell id="${id}" style="${style}" edge="1" parent="1" source="${source}" target="${target}"><mxGeometry relative="1" as="geometry" /></mxCell>`;
}

function save(name, xmlBody) {
    fs.writeFileSync(`f:/wonder-tales/DOCX/${name}.drawio`, mxHeader + xmlBody + mxFooter);
}

// 1. Incremental
let xml1 = node("A", "Planning", 100, 50, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += node("B", "Requirement Engineering", 250, 150, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += node("C", "Design", 400, 250, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += node("D", "Code", 550, 350, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += node("E", "Testing", 700, 450, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += node("F", "Deployment", 850, 550, 180, 60, "rounded=0;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1");
xml1 += edge("e1", "A", "B") + edge("e2", "B", "C") + edge("e3", "C", "D") + edge("e4", "D", "E") + edge("e5", "E", "F");
save("incremental_model", xml1);

// 2. Methodology
let xml2 = node("A", "User (Parent/Child)", 100, 100);
xml2 += node("B", "Sign In / Login", 300, 100);
xml2 += node("C", "Parent Dashboard", 500, 100);
xml2 += node("D", "Child Profile Creation", 700, 100);
xml2 += node("E", "Child Dashboard", 100, 250);
xml2 += node("F", "AI Story Generation", 300, 250);
xml2 += node("G", "Learning Modules", 500, 250);
xml2 += node("H", "Earn XP & Levels", 700, 250);
xml2 += node("I", "Real-time Parent Update", 500, 400);
xml2 += edge("e1", "A", "B") + edge("e2", "B", "C") + edge("e3", "C", "D") + edge("e4", "D", "E") + edge("e5", "E", "F") + edge("e6", "E", "G") + edge("e7", "F", "H") + edge("e8", "G", "H") + edge("e9", "H", "I") + edge("e10", "I", "C");
save("methodology", xml2);

// 3. ER Diagram
let xml3 = node("A", "Parent", 300, 100, 100, 60, "whiteSpace=wrap;html=1;align=center;verticalAlign=middle;shape=rectangle;");
xml3 += node("B", "Child", 300, 300, 100, 60, "whiteSpace=wrap;html=1;align=center;verticalAlign=middle;shape=rectangle;");
xml3 += node("C", "Story", 100, 500, 100, 60, "whiteSpace=wrap;html=1;align=center;verticalAlign=middle;shape=rectangle;");
xml3 += node("D", "Progress", 300, 500, 100, 60, "whiteSpace=wrap;html=1;align=center;verticalAlign=middle;shape=rectangle;");
xml3 += node("E", "Assignment", 500, 500, 100, 60, "whiteSpace=wrap;html=1;align=center;verticalAlign=middle;shape=rectangle;");

// Attributes for Child
xml3 += node("A1", "_id", 100, 250, 80, 40, "ellipse;whiteSpace=wrap;html=1;align=center;");
xml3 += node("A2", "username", 100, 350, 80, 40, "ellipse;whiteSpace=wrap;html=1;align=center;");
xml3 += edge("ea1", "B", "A1", "endArrow=none;") + edge("ea2", "B", "A2", "endArrow=none;");

// Attributes for Parent
xml3 += node("A3", "_id", 100, 50, 80, 40, "ellipse;whiteSpace=wrap;html=1;align=center;");
xml3 += node("A4", "email", 100, 150, 80, 40, "ellipse;whiteSpace=wrap;html=1;align=center;");
xml3 += edge("ea3", "A", "A3", "endArrow=none;") + edge("ea4", "A", "A4", "endArrow=none;");

xml3 += edge("e1", "A", "B", "endArrow=classic;startArrow=classic;") + edge("e2", "B", "C") + edge("e3", "B", "D") + edge("e4", "B", "E");
save("er_diagram", xml3);

// 4. Use Case
let xml4 = node("A", "Parent", 100, 200, 60, 100, "shape=umlActor;html=1;verticalLabelPosition=bottom;verticalAlign=top;align=center;");
let xml4_1 = node("B", "Child", 100, 500, 60, 100, "shape=umlActor;html=1;verticalLabelPosition=bottom;verticalAlign=top;align=center;");
let xml4_2 = node("C", "Register", 300, 100, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
let xml4_3 = node("D", "Create Profile", 300, 200, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
let xml4_4 = node("E", "Assign Task", 300, 300, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
let xml4_5 = node("F", "Generate AI Story", 300, 400, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
let xml4_6 = node("G", "Play Quiz", 300, 500, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
let xml4_7 = node("H", "Learn Alphabet", 300, 600, 140, 60, "ellipse;whiteSpace=wrap;html=1;");
xml4 += xml4_1 + xml4_2 + xml4_3 + xml4_4 + xml4_5 + xml4_6 + xml4_7;
xml4 += edge("e1", "A", "C", "endArrow=none;") + edge("e2", "A", "D", "endArrow=none;") + edge("e3", "A", "E", "endArrow=none;") + edge("e4", "B", "F", "endArrow=none;") + edge("e5", "B", "G", "endArrow=none;") + edge("e6", "B", "H", "endArrow=none;");
save("use_case", xml4);

// 5. Class Diagram
let xml5 = node("A", "Parent\n+ _id\n+ email\n+ password\n+ children[]\n--\n+ register()\n+ createChild()\n+ viewStats()", 100, 100, 200, 180, "shape=umlClass;html=1;align=left;spacingLeft=10;");
let xml5_1 = node("B", "Child\n+ _id\n+ username\n+ xp\n+ level\n--\n+ login()\n+ gainXP()", 400, 100, 200, 180, "shape=umlClass;html=1;align=left;spacingLeft=10;");
let xml5_2 = node("C", "StoryEngine\n+ model: String\n--\n+ generate(theme)\n+ parseJSON()", 100, 400, 200, 180, "shape=umlClass;html=1;align=left;spacingLeft=10;");
let xml5_3 = node("D", "QuizSystem\n+ questions[]\n--\n+ validateAnswer()\n+ rewardXP()", 400, 400, 200, 180, "shape=umlClass;html=1;align=left;spacingLeft=10;");
xml5 += xml5_1 + xml5_2 + xml5_3;
xml5 += edge("e1", "A", "B", "endArrow=diamondThin;endFill=1;") + edge("e2", "B", "C", "endArrow=classic;") + edge("e3", "B", "D", "endArrow=classic;");
save("class_diagram", xml5);

// 6. Activity
let xml6 = node("A", "", 100, 50, 40, 40, "ellipse;html=1;fillColor=#000000;");
xml6 += node("B", "Login", 100, 150);
xml6 += node("C", "Check Role", 100, 250, 120, 80, "rhombus;whiteSpace=wrap;html=1;");
xml6 += node("D", "Parent Dashboard", 300, 150);
xml6 += node("E", "Child Dashboard", 300, 350);
xml6 += node("F", "Select Module", 500, 350);
xml6 += node("G", "Earn XP", 700, 350);
xml6 += node("H", "", 900, 350, 40, 40, "ellipse;shape=doubleEllipse;html=1;fillColor=#000000;");
xml6 += edge("e1", "A", "B") + edge("e2", "B", "C") + edge("e3", "C", "D", "endArrow=classic;html=1;") + edge("e4", "C", "E") + edge("e5", "E", "F") + edge("e6", "F", "G") + edge("e7", "G", "H");
save("activity_diagram", xml6);

// 7. Sequence
let xml7 = node("A", "Child UI", 100, 50, 120, 40);
let xml7_2 = node("B", "Next.js API", 300, 50, 120, 40);
let xml7_3 = node("C", "Groq AI Server", 500, 50, 120, 40);
let xml7_4 = node("D", "MongoDB", 700, 50, 120, 40);

xml7 += xml7_2 + xml7_3 + xml7_4;

// Simple boxes to simulate lifelines
xml7 += node("A1", "", 155, 90, 10, 400, "rounded=0;whiteSpace=wrap;html=1;");
xml7 += node("B1", "", 355, 90, 10, 400, "rounded=0;whiteSpace=wrap;html=1;");
xml7 += node("C1", "", 555, 90, 10, 400, "rounded=0;whiteSpace=wrap;html=1;");
xml7 += node("D1", "", 755, 90, 10, 400, "rounded=0;whiteSpace=wrap;html=1;");

xml7 += edge("e1", "A1", "B1", "endArrow=classic;html=1;").replace('relative="1"', 'relative="1" targetPoint="[355,120]"').replace('<mxGeometry ', '<mxGeometry x="155" y="120" ');
xml7 += edge("e2", "B1", "C1", "endArrow=classic;html=1;").replace('relative="1"', 'relative="1" targetPoint="[555,180]"').replace('<mxGeometry ', '<mxGeometry x="355" y="180" ');
xml7 += edge("e3", "C1", "B1", "endArrow=classic;html=1;dashed=1;").replace('relative="1"', 'relative="1" targetPoint="[355,240]"').replace('<mxGeometry ', '<mxGeometry x="555" y="240" ');
xml7 += edge("e4", "B1", "D1", "endArrow=classic;html=1;").replace('relative="1"', 'relative="1" targetPoint="[755,300]"').replace('<mxGeometry ', '<mxGeometry x="355" y="300" ');
xml7 += edge("e5", "D1", "B1", "endArrow=classic;html=1;dashed=1;").replace('relative="1"', 'relative="1" targetPoint="[355,360]"').replace('<mxGeometry ', '<mxGeometry x="755" y="360" ');
xml7 += edge("e6", "B1", "A1", "endArrow=classic;html=1;dashed=1;").replace('relative="1"', 'relative="1" targetPoint="[155,420]"').replace('<mxGeometry ', '<mxGeometry x="355" y="420" ');

save("sequence_diagram", xml7);

console.log('7 Drawio diagrams generated successfully.');
