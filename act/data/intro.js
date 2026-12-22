/* "What is the ACT?" introduction, about 10 minutes. Each step ends with a quick check. */
window.ACT = window.ACT || {};
ACT.INTRO = [
{ t:'What the ACT is', b:`<p>The ACT is a multiple-choice test that many colleges accept as part of an application. It measures English, math, and reading skills that you can learn and practice. It is not an IQ test.</p>
<p>You will take three required sections. A fourth, Science, is optional. There is also an optional essay, called Writing, that does not change your main score. This app does not cover the essay.</p>
<p><b>Section</b> means one timed part of the test. When its time ends, you cannot go back to it.</p>`,
  q:'Which section is optional?', c:['English','Reading','Science'], a:2, w:'English, Math, and Reading are required. Science is your choice, though some colleges ask for it.' },
{ t:'What is on each section', table:true, b:`<p>Here is the current test. Every question has four answer choices.</p>{FACTS}
<p>"Scored" is smaller than "Questions" because some questions are being tried out for future tests. They are called <b>field-test items</b>. They do not count, but they are not labeled, so treat every question as if it counts. In the official practice tests, the unscored questions in English, Reading, and Science come as one whole passage. In Math, four are scattered through the section.</p>
<p>Printed tests letter the choices A, B, C, D on odd questions and F, G, H, J on even ones. This helps you keep your place. The app does the same.</p>`,
  q:'You see a strange question and suspect it is a field-test item. What should you do?', c:['Skip it','Answer it like any other question','Leave it blank and write a note'], a:1, w:'You cannot tell which questions are being tried out, so give each one your best answer.' },
{ t:'How scoring works', b:`<p>Your <b>raw score</b> is how many scored questions you got right. ACT converts it to a <b>scale score</b> from 1 to 36. The conversion changes a little from one test to the next, because some tests are slightly harder.</p>
<p>Your <b>Composite</b> is the average of your English, Math, and Reading scale scores, rounded to the nearest whole number. Science is reported separately.</p>
<p>For a 33, those three scores must add up to at least 98, because 98 ÷ 3 = 32.67, which rounds to 33. For example, English 34, Math 31, and Reading 33 add up to 98.</p>`,
  q:'English 35, Math 30, Reading 33. What is the Composite?', c:['32','33','98'], a:1, w:'35 + 30 + 33 = 98, and 98 ÷ 3 = 32.67, which rounds up to 33.' },
{ t:'How many can you miss?', b:`<p>Look at ACT's own tables for its published practice tests. To reach 33 in every section, you would need about:</p>
<ul><li><b>English:</b> 37 of 40 scored questions right</li><li><b>Math:</b> 36 or 37 of 41 right</li><li><b>Reading:</b> 25 of 27 right</li></ul>
<p>You do not need a 33 in every section. On the Practice Test 1 table, 3 misses in English, 5 in Math, and 3 in Reading give 33 + 33 + 32 = 98, which rounds to 33. The same misses on the table for Practice Tests 2 to 4 give 34 + 31 + 32 = 97, which is a 32. The <b>Scores</b> page lets you try other combinations.</p>
<p>So a 33 leaves room for only a few misses in each section. That is why this app spends so much time on careless errors and hard questions, as well as on the basics.</p>
<p>It is a demanding goal from a standing start. It takes steady work, and no app can promise it.</p>`,
  q:'On the published tables, about how many scored Reading questions can you miss and still get a 33?', c:['About 2','About 8','About 12'], a:0, w:'You need about 25 of 27, so about 2 misses.' },
{ t:'Never leave a blank', b:`<p>There is <b>no penalty for a wrong answer</b>. A blank and a wrong answer both score zero, but a guess has at least a 1 in 4 chance.</p>
<p>If you can rule out two choices, a guess has a 1 in 2 chance. Crossing out wrong choices is called <b>process of elimination</b>, and you will use it all the time.</p>
<p>The test is <b>linear</b>, which means everyone with your test form gets the same questions in the same order. Doing well does not make later questions harder, and you may move around freely within a section.</p>`,
  q:'You have 20 seconds left and 4 unanswered questions. What is best?', c:['Work carefully on one of them','Leave them blank','Mark an answer for all four'], a:2, w:'Guessing costs nothing, so make sure every question has an answer.' },
{ t:'The clock is part of the test', b:`<p>Your average time for each question, including reading time, is about:</p>
<ul><li><b>English:</b> 42 seconds</li><li><b>Math:</b> 67 seconds</li><li><b>Reading:</b> 67 seconds, including reading the passages</li><li><b>Science:</b> 60 seconds, including reading the figures</li></ul>
<p>Easy questions count the same as hard ones. Collect the easy ones first, <b>flag</b> the slow ones, and come back.</p>
<p>You do not need to be fast yet. Learn to be accurate first, then add speed.</p>`,
  q:'You have spent two minutes on one Math question. What is usually the best move?', c:['Stay until you solve it','Guess, flag it, and move on','Start the section again'], a:1, w:'Each question counts the same. Two more minutes could earn you two other questions.' },
{ t:'Your calculator: Desmos', b:`<p><b>Desmos</b> is a graphing calculator that draws equations and solves many problems for you. It is built into the online version of the test, on the Math section. You can also bring a permitted handheld calculator. <b>No calculator is allowed on Science.</b></p>
<p>The ACT version is slightly different from the public website. It starts in degrees, and it turns off images, folders, notes, sounds, and some functions, such as csc, sec, and cot.</p>
<p>You can try the real thing on the <a href="https://www.desmos.com/testing" target="_blank" rel="noopener">official Desmos testing page</a>: choose the ACT.</p>`,
  q:'Which version of the test has Desmos built in?', c:['Online','Paper','Both'], a:0, w:'On paper you bring your own permitted calculator.' },
{ t:'How this app gets you there', b:`<p>Here is the path:</p>
<ol><li><b>Diagnostic.</b> Find out what you know. If you have never learned something, say so. That is useful information, not a failure.</li>
<li><b>Foundations.</b> Fill gaps in basic math and grammar.</li><li><b>Core skills.</b> Learn each skill the test uses.</li>
<li><b>Timed practice</b>, then <b>full official tests</b>.</li><li><b>Final review.</b> Fix the last few weak spots.</li></ol>
<p>Every score this app shows you is an unofficial estimate. Your results on official ACT practice tests are the ones to trust.</p>`,
  q:'In the diagnostic you meet a topic you have never seen. What should you do?', c:['Guess and hope','Press "I have not learned this"','Look it up'], a:1, w:'A lucky guess would hide a gap. The button puts the topic into your plan.' }
];
