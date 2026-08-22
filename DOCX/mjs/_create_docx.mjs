import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

const createDocx = async () => {
    const doc = new Document({
        sections: [
            {
                properties: {},
                children: [
                    new Paragraph({
                        text: "CHAPTER 1: INTRODUCTION",
                        heading: HeadingLevel.HEADING_1,
                    }),
                    new Paragraph({
                        text: "1.1 Background",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "The way children interact with technology has totally changed over the last few years. Kids are getting access to smartphones and tablets from a very young age. While technology can be a great learning tool, it also brings up big challenges. Platforms with short form videos, like TikTok or YouTube Shorts, are built to keep people scrolling for as long as possible. This kind of endless video watching is not really good for young minds. It affects how they learn and makes it harder for them to focus on one thing for very long. On top of that, parents are stuck in a hard place. They want their kids to learn how to use technology safely, but it is very hard to control exactly what pops up on a regular video app. Because of all this, parents need a safe digital space that actually focuses on teaching kids without exposing them to the bad side of the internet.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.2 Introduction",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Wonder Tales is a web app made to serve as a digital first school for young kids between the ages of three and eight. The main idea of the platform is to combine the fun of storybooks with actual early childhood education. Instead of a basic app where everything happens in one place, Wonder Tales splits the experience into two separate portals. The Parent Portal lets mothers and fathers set up accounts, keep track of what their child is doing, and give them specific learning tasks. At the same time, the Child Portal gives kids a bright, colorful, and completely ad free place to read AI generated stories and learn the basics of letters and numbers. By using smart AI tools and a parent dashboard, Wonder Tales makes sure screen time is safe and actually useful.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.3 Problem Statement",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "A lot of digital platforms today are simply not made for young kids. Children end up stuck in a loop of watching short, random videos that do not teach them anything valuable. This habit can actually slow down their language skills and make it hard for them to pay attention in real life. Also, parents have almost no idea what their child is watching when they use mainstream apps, because the recommendation algorithms are always changing. Another big issue is the language gap. There are not many high quality learning apps that teach regional languages like Urdu alongside English. Because of these problems, we need a dedicated platform that bridges the gap between fun and safe learning.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.4 Objectives",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "The main objectives of the Wonder Tales project are as follows:",
                            }),
                        ],
                    }),
                    new Paragraph({
                        text: "• To build Wonder Tales as a completely safe web app that blocks all outside links, ads, and unsafe videos for young children.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• To create an AI story engine inside Wonder Tales that can write custom, age appropriate stories on the spot.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• To give parents full control by building a real time dashboard where they can monitor exactly what their child is doing on the platform.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• To develop fun learning modules that help kids learn English alphabets, Urdu alphabets, and basic numbers in a safe environment.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• To add an XP reward system and levels inside Wonder Tales to keep children motivated and interested in learning.",
                        bullet: { level: 0 },
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.5 Project Scope",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "The scope of Wonder Tales covers designing and building a full web application. Parents and children will be able to log in securely, with parents using Google sign in. The most important feature is the AI Story Engine, which writes stories using the Groq AI model and then reads them out loud using a text to speech feature. The platform will also include a two language alphabet learning module and a math module. The system will use Socket IO so parents can see account activity happening live on their dashboard. For this version of the project, we are only focusing on a web based platform, so making native iOS or Android mobile apps is out of scope.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.6 Advantages of System",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        text: "• Replaces mindless scrolling with structured lessons and full story reading.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• Parents get full transparency and control over what their child does online.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• Helps kids improve their vocabulary by letting them listen to narrated stories.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• Supports both English and Urdu, which helps bridge the cultural language gap.",
                        bullet: { level: 0 },
                    }),
                    new Paragraph({
                        text: "• Puts all the important educational tools in one safe place, saving parents from needing multiple different apps.",
                        bullet: { level: 0 },
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.7 Relevance to Study Program",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "This project brings together web development and artificial intelligence, which fits perfectly with our computer science studies. Building Wonder Tales means working with advanced frameworks, setting up real time server connections, and designing a solid database structure. It also shows how we can use real world AI tools, like language models and text to speech APIs, to solve everyday problems. On top of the coding part, the project focuses heavily on user centered design and data security, especially since it deals with child users. Because of all this, the project strongly aligns with the practical application of technology that our program focuses on.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "1.8 Chapter Summary",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "In this chapter, we explained the background and the main goal behind Wonder Tales. We started by looking at the major problems young children face when using the internet today, especially the habit of watching endless short videos and the lack of proper parental control. We introduced Wonder Tales as a direct answer to these specific issues. We clearly listed the project goals, the scope, and the main benefits to explain exactly what this platform is built to do. We also discussed how building Wonder Tales fits into our degree program. The next chapter will look at existing systems and compare them to what we are building.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                ],
            },
        ],
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync('f:/wonder-tales/DOCX/chapter1-draft.docx', buffer);
    console.log('Document created successfully');
};

createDocx().catch(console.error);
