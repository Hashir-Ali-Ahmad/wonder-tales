import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

const createDocx = async () => {
    const doc = new Document({
        sections: [
            {
                properties: {},
                children: [
                    new Paragraph({
                        text: "CHAPTER 2: EXISTING SYSTEMS",
                        heading: HeadingLevel.HEADING_1,
                    }),
                    new Paragraph({
                        text: "2.1 Existing Systems",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "There are currently quite a few platforms that try to give children a safe digital learning experience. However, most of them either focus too much on just keeping kids entertained with videos or they do not offer enough control for the parents. Another major issue is that almost all the popular apps are built for Western countries. They only really support the English language. This makes it hard to find good apps that support regional languages like Urdu. Some of the most well-known platforms right now include YouTube Kids, ABCmouse, PBS Kids, and Khan Academy Kids.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "2.1.1 YouTube Kids",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "YouTube Kids is the biggest platform for children to watch videos. It tries to filter out bad content and gives kids a very bright and simple interface to use. While it is safer than the regular YouTube app, it still relies on an algorithm that simply pushes kids from one video to the next. This creates a habit of just passively watching screens for hours. Parents can set a basic timer, but the platform does not really track what the child is learning. There are also no interactive elements like quizzes or games to keep the child actively engaged.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "2.1.2 ABCmouse",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "ABCmouse is a very popular educational app. It offers a structured learning path with a lot of games and books for young children. Even though it is very educational, it has some big downsides. First, it is a paid subscription service which can be too expensive for a lot of families to keep paying every month. Second, the content is static. There is no AI to create fresh, custom stories for a child based on what they like. Finally, it completely lacks support for Urdu, which means bilingual families cannot use it to teach their native language.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "2.1.3 PBS Kids",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "PBS Kids offers a very safe space filled with educational games and videos. The content is based on their own popular TV shows, so kids usually trust and recognize the characters. It does a good job of mixing fun with learning. But just like the other platforms, it is not personalized. Every child sees the exact same games and the exact same videos. Parents do not get a dedicated dashboard where they can see live updates on their child's progress or assign them a specific task to complete for the day.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "2.1.4 Khan Academy Kids",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Khan Academy Kids is a very solid, free app that focuses heavily on early education. It helps kids learn math, reading, and logic skills. While it is great for pure education, sometimes it can feel a little too much like actual school software. Because of this, it can be hard to keep a younger child's attention for a long period. It also completely misses out on the magic of storytelling. Just like the others, it has no AI features to bring their imagination to life and it does not support regional languages.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({
                        text: "2.2 Drawbacks in Existing Systems",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Even though apps like YouTube Kids, ABCmouse, PBS Kids, and Khan Academy Kids are very popular, they still fall short in a few major areas when it comes to being a modern learning tool. Some of the biggest drawbacks include:",
                            }),
                        ],
                    }),
                    new Paragraph({ text: "• No Custom Content: Current platforms do not use AI to create new and personalized stories right on the spot for kids.", bullet: { level: 0 } }),
                    new Paragraph({ text: "• Missing Regional Languages: Almost all the top educational apps are only available in English. Parents trying to teach their kids Urdu do not have any good options.", bullet: { level: 0 } }),
                    new Paragraph({ text: "• Passive Watching: Video platforms like YouTube Kids encourage kids to just sit and stare at a screen for hours instead of actually interacting and playing along to learn.", bullet: { level: 0 } }),
                    new Paragraph({ text: "• Weak Parental Control: Parents get basic tools like screen time limits, but they rarely get a dashboard that shows live updates on what their child is actually doing inside the app.", bullet: { level: 0 }, spacing: { after: 200 } }),
                    
                    new Paragraph({
                        text: "2.3 Examples of Existing Systems",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "As we discussed, there are several platforms designed for kids online. Each one has a different goal, ranging from pure entertainment to strict education. Here is a closer look at these platforms and what makes them tick.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    new Paragraph({ text: "2.3.1 YouTube Kids [1]", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "YouTube Kids is a video app created by Google. It takes the massive library of standard YouTube videos and filters it down to what they think is safe for kids. The app is incredibly popular around the world because it is free to use and has millions of videos. Kids can easily click through cartoons, toy unboxing videos, and popular nursery rhymes. But this huge library is also its biggest weakness. Kids often end up watching random toy unboxing videos that teach them absolutely nothing. The algorithm simply pushes them to keep watching anything that is catchy and flashy. There is no structured learning path for a child to follow. If parents do not want their kid watching certain junk channels, they have to go in and manually block them, which is very frustrating and wastes a lot of time.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                    
                    new Paragraph({ text: "2.3.2 ABCmouse [2]", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "ABCmouse is an interactive learning program made specifically for kids aged two to eight. It covers a lot of ground, including reading, math, science, and even art. The entire app looks and feels like a virtual school, where kids move from one fun lesson to the next. It is very polished and highly educational. But the main problem is the cost. Since it requires a monthly fee, it is out of reach for a lot of average families. Also, the content inside the app is completely static. This means once a kid plays a game or reads a book, that is the end of it. The app cannot use AI to generate fresh new stories every day to keep the child hooked. It also completely ignores languages like Urdu, leaving a big gap for bilingual kids.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),

                    new Paragraph({ text: "2.3.3 PBS Kids [3]", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "PBS Kids provides safe educational games and videos featuring familiar characters from their TV shows. It provides a very safe environment and parents trust it a lot. Kids can play games that help with basic math and reading skills while having fun with characters they already know. However, the platform is extremely locked into its own branding and shows. It does not give parents the tools to guide the learning experience directly. For example, there is no separate parent dashboard where a parent can assign a specific task, like asking the child to practice reading letters today. It lacks the deep customization that modern parents want.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),

                    new Paragraph({ text: "2.3.4 Khan Academy Kids [4]", heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Khan Academy Kids is a totally free educational app that focuses heavily on foundational early skills. It comes with a very solid curriculum and uses cute animal characters to guide kids through lessons. While it is excellent for pure education, it does lack the magic of personalized storytelling that keeps kids fully engaged. It can sometimes feel a bit dry compared to fully gamified apps. Like all the others on this list, it also suffers from language limitations, focusing totally on Western audiences and the English language.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),

                    new Paragraph({
                        text: "2.4 Need to Replace Existing Systems",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "Looking at all these apps and platforms, it is easy to see why we need to build something new. The current systems either treat kids as passive viewers who just stare at videos, or they act too much like strict school software. We clearly need an advanced platform that uses AI to bring stories to life. These stories should be completely customized to what the child finds fun and what moral lesson the parents actually want to teach them. In addition, parents really need to be in the driver's seat. They need a real dashboard where they can track live activity and assign homework modules easily. Adding local languages like Urdu into the mix is also a massive requirement that none of the big platforms are paying attention to right now. Wonder Tales brings all these missing pieces together into one single, fun, and extremely safe web app.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),

                    new Paragraph({
                        text: "2.5 Chapter Summary",
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 200, after: 100 },
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "This chapter looked closely at the existing apps for kids, like YouTube Kids, ABCmouse, PBS Kids, and Khan Academy Kids. We talked about how they are useful but also pointed out their major flaws in detail. The biggest issues are that they do not offer custom AI stories, they fail to support regional languages like Urdu, and they do not give parents enough live tracking power over what their kids are doing. Because of all these missing features, the current apps are simply not solving the problem fully. This leads directly to why building Wonder Tales is so important. The next chapter will cover the system requirements and explain exactly how Wonder Tales is going to be built.",
                            }),
                        ],
                        spacing: { after: 200 },
                    }),
                ],
            },
        ],
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync('f:/wonder-tales/DOCX/chapter2-draft.docx', buffer);
    console.log('Document created successfully');
};

createDocx().catch(console.error);
