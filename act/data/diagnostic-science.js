/* Diagnostic: Science (optional section). Original experiment; the data were made up for practice. */
window.ACT = window.ACT || {};
ACT.DIAG = ACT.DIAG || {};
{
const X = t => 50 + (t - 10) * 6, Y = v => 190 - v * 4;
const T = [10,20,30,40,50,60], lo = [2,8,18,26,14,1], hi = [3,12,28,40,22,1];
const path = a => 'M' + a.map((v,i) => X(T[i]) + ' ' + Y(v)).join('L');
const dots = (a, sq) => a.map((v,i) => sq ? `<rect x="${X(T[i])-4}" y="${Y(v)-4}" width="8" height="8" class="mark2"/>` : `<circle cx="${X(T[i])}" cy="${Y(v)}" r="4.5" class="mark1"/>`).join('');
const chart = `<svg viewBox="0 0 400 250" role="img" aria-label="Line graph of gas volume in milliliters against temperature in degrees Celsius. 2 percent sugar: 2 at 10 degrees, 8 at 20, 18 at 30, 26 at 40, 14 at 50, 1 at 60. 5 percent sugar: 3 at 10 degrees, 12 at 20, 28 at 30, 40 at 40, 22 at 50, 1 at 60.">
${[0,10,20,30,40].map(v => `<path d="M50 ${Y(v)}H360" class="grid"/><text x="42" y="${Y(v)+5}" text-anchor="end">${v}</text>`).join('')}
${T.map(t => `<text x="${X(t)}" y="210" text-anchor="middle">${t}</text>`).join('')}
<path d="${path(hi)}" class="s1"/><path d="${path(lo)}" class="s2"/>${dots(hi)}${dots(lo,1)}
<text x="${X(40)+10}" y="${Y(40)+2}">5% sugar</text><text x="${X(40)}" y="${Y(26)+44}" text-anchor="middle">2% sugar</text>
<text x="205" y="236" text-anchor="middle">Temperature (°C)</text><text transform="translate(13 110) rotate(-90)" text-anchor="middle">Gas volume (mL)</text></svg>`;
ACT.DIAG.S = { sec: 'S',
stimuli: {
  s1: { title: 'Yeast and gas production', note: 'Original study. The data were made up for practice.', num: false, paras: [
    `Yeast is a living, single-celled organism that breaks down sugar and gives off carbon dioxide gas. Students ran two experiments to study how conditions affect the volume of gas that yeast produces in 10 minutes.`,
    `<b>Experiment 1.</b> The students placed equal amounts of yeast in flasks of sugar water. Some flasks held a 2% sugar solution and others held a 5% sugar solution. Each flask was kept at one temperature for 10 minutes, and the volume of gas was measured. All flasks had the same pH. Figure 1 shows the results.`,
    `<div class="fig">${chart}<p>Figure 1</p></div>`,
    `<b>Experiment 2.</b> The students repeated the procedure with 5% sugar at 40°C, but changed the pH of the solution. Table 1 shows the results.`,
    `<table class="data"><caption>Table 1</caption><thead><tr><th>pH</th><td>3</td><td>5</td><td>6</td><td>7</td><td>9</td></tr></thead><tbody><tr><th>Gas volume (mL)</th><td>10</td><td>38</td><td>40</td><td>36</td><td>8</td></tr></tbody></table>`,
    `<b>Two explanations.</b> The students disagreed about why gas production drops above 40°C. <b>Student 1</b> said that high heat permanently damages the parts of the yeast that break down sugar. <b>Student 2</b> said that high heat only pauses the yeast, which will work normally again once it cools.`
  ]}
},
questions: [
{ id:'ds01', st:'s1', skill:'s-read', d:1, t:40, trap:'Wrong line on the graph',
  q:'According to Figure 1, about how much gas was produced at 30°C with 5% sugar?',
  c:['12 mL','18 mL','28 mL','40 mL'], a:2,
  hint:'Find 30 on the bottom axis, then go up to the 5% line.',
  hand:'At 30°C the line labeled 5% sugar is a little below 30 mL, at about 28 mL.',
  no:{0:'This is the 5% value at 20°C.',1:'This is the 2% line at 30°C.',3:'This is the 5% value at 40°C.'} },
{ id:'ds02', st:'s1', skill:'s-trend', d:2, t:50, trap:'Trend reverses',
  q:'Suppose a flask with 2% sugar had been kept at 45°C. Based on Figure 1, the volume of gas would most likely have been closest to:',
  c:['8 mL','20 mL','30 mL','40 mL'], a:1,
  hint:'45 is halfway between 40 and 50. Which two values is it between?',
  hand:'With 2% sugar the volume was 26 mL at 40°C and 14 mL at 50°C. At 45°C it should fall between them, near 20 mL.',
  no:{0:'This is below both neighboring values.',2:'This continues the rise past 40°C, but the graph turns down there. It also reads close to the 5% line at 45°C.',3:'This is the peak of the 5% line.'} },
{ id:'ds03', st:'s1', skill:'s-combine', d:3, t:70, trap:'Did not link the figures',
  q:'The flasks in Experiment 1 all had the same pH. Based on the results of both experiments, that pH was most likely:',
  c:['3','5','6','9'], a:2,
  hint:'Which conditions appear in both experiments? Compare the gas volumes there.',
  hand:'Both experiments include 5% sugar at 40°C. Experiment 1 gave 40 mL. In Table 1, 40 mL happened at pH 6.',
  no:{0:'At pH 3 the volume was 10 mL, not 40 mL.',1:'At pH 5 the volume was 38 mL. That is close, but pH 6 matches exactly.',3:'At pH 9 the volume was 8 mL.'} },
{ id:'ds04', st:'s1', skill:'s-design', d:1, t:40, trap:'Changed versus measured',
  q:'What was the dependent variable in Experiment 1?',
  c:['The volume of gas produced','The temperature of the flask','The percent of sugar in the solution','The amount of yeast in the flask'], a:0,
  hint:'The dependent variable is what the students measured as the result.',
  hand:'The students changed temperature and sugar and measured the volume of gas. What is measured is the dependent variable.',
  no:{1:'The students chose the temperature, so it is an independent variable.',2:'The students chose the sugar level, so it is an independent variable.',3:'The amount of yeast was kept the same. It is a controlled variable.'} },
{ id:'ds05', st:'s1', skill:'s-control', d:2, t:50, trap:'Two things changed',
  q:'Which two flasks from Experiment 1 should be compared to see the effect of sugar alone?',
  c:['2% at 20°C and 2% at 40°C','2% at 20°C and 5% at 40°C','5% at 30°C and 5% at 50°C','2% at 30°C and 5% at 30°C'], a:3,
  hint:'Only the sugar should differ.',
  hand:'To test sugar alone, everything else must match. Only this pair has the same temperature and different sugar.',
  no:{0:'Only temperature differs here, so this tests temperature.',1:'Both sugar and temperature differ, so you could not tell which one caused the change.',2:'The sugar is the same in both flasks.'} },
{ id:'ds06', st:'s1', skill:'s-eval', d:2, t:55, trap:'Right answer, wrong reason',
  q:'A student claims, "Raising the temperature always increases the gas that yeast produces." Do the results of Experiment 1 support this claim?',
  c:['Yes, because the volume rose between 10°C and 40°C.','No, because the volume fell between 40°C and 60°C.','Yes, because 5% sugar produced more gas than 2% sugar at 40°C.','No, because the volume was the same at every temperature.'], a:1,
  hint:'The word "always" needs only one exception to fail.',
  hand:'Both lines drop after 40°C. One clear exception is enough to defeat "always".',
  no:{0:'This is true for part of the range, but "always" must hold for all of it.',2:'This is about sugar, not temperature.',3:'"No" is right, but the volume changed a great deal.'} },
{ id:'ds07', st:'s1', skill:'s-view', d:2, t:65, trap:'Mixed up the two views',
  q:'Yeast is heated to 60°C, then cooled to 40°C and given fresh 5% sugar solution. Which result would support Student 1 and weaken Student 2?',
  c:['The cooled yeast produces almost no gas.','The cooled yeast produces about 40 mL of gas in 10 minutes.','Yeast kept at 40°C the whole time produces about 40 mL of gas in 10 minutes.','Yeast kept at 60°C the whole time produces almost no gas.'], a:0,
  hint:'"Permanent" damage and "only paused" predict different things after cooling.',
  hand:'If the damage is permanent, as Student 1 says, the yeast will not recover after cooling. Student 2 predicts recovery, so almost no gas weakens that view.',
  no:{1:'This is recovery, which supports Student 2.',2:'This yeast was never heated above 40°C, so it cannot settle the question.',3:'Both students already agree that yeast makes little gas while hot.'} },
{ id:'ds08', st:'s1', skill:'s-know', d:1, t:40, trap:'Scale direction',
  q:'Which solution in Experiment 2 was the most acidic?',
  c:['pH 9','pH 7','pH 5','pH 3'], a:3,
  hint:'Lemon juice is acidic. Is its pH high or low?',
  hand:'On the pH scale, 7 is neutral and lower numbers are more acidic. The lowest pH is 3.',
  no:{0:'pH 9 is above 7, so it is basic, the opposite of acidic.',1:'pH 7 is neutral.',2:'pH 5 is acidic, but pH 3 is lower.'} }
]};
}
