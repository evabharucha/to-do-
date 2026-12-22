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
    `<table class="data"><caption>Table 1</caption><thead><tr><th>pH</th><td>3</td><td>5</td><td>6</td><td>7</td><td>9</td></tr></thead><tbody><tr><th>Gas volume (mL)</th><td>10</td><td>38</td><td>40</td><td>36</td><td>8</td></tr></tbody></table>`
  ]},
  s2: { title: 'Why is the lake so salty?', note: 'Original passage about an invented lake, written for practice.', num: false, paras: [
    `Lake Varda has no outlet: water flows in but does not flow out, and it leaves only by evaporation. The water in the lake is about 5 times as salty as seawater. Two scientists proposed explanations for where most of the salt came from.`,
    `<b>Scientist 1.</b> Most of the salt came from rivers. As a river flows over rock, it dissolves a small amount of salt and carries it to the lake. When the water evaporates, the salt stays behind. Each year adds only a little salt, so the lake must have grown saltier slowly, over about 100,000 years. Any lake that has no outlet and is fed by rivers like these will become salty if it lasts long enough.`,
    `<b>Scientist 2.</b> Most of the salt came from below. A thick layer of salt, left by an ancient sea, lies under the lake. Groundwater dissolves salt from this layer and rises into the lake through springs in the lake floor. Rivers carry far too little salt to matter. The lake was once fresh. It became salty within about 1,000 years, after movements in the rock opened the springs. Evaporation then kept the salt in the lake.`
  ]}
},
questions: [
{ id:'ds01', st:'s1', skill:'s-read', d:1, t:40, trap:'Wrong line on the graph',
  q:'According to Figure 1, the volume of gas produced at 30°C with the 5% sugar solution was closest to which of the following?',
  c:['12 mL','18 mL','28 mL','40 mL'], a:2,
  hint:'Find 30 on the bottom axis, then go up to the 5% line.',
  hand:'At 30°C the line labeled 5% sugar is a little below 30 mL, at about 28 mL.',
  no:{0:'This is the 5% value at 20°C.',1:'This is the 2% line at 30°C.',3:'This is the 5% value at 40°C.'} },
{ id:'ds02', st:'s1', skill:'s-trend', d:2, t:50, trap:'Trend reverses',
  q:'Suppose a flask with 2% sugar had been kept at 45°C. Based on Figure 1, the volume of gas would most likely have been closest to which of the following?',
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
{ id:'ds08', st:'s1', skill:'s-know', d:1, t:40, trap:'Scale direction',
  q:'Which solution in Experiment 2 was the most acidic?',
  c:['pH 9','pH 7','pH 5','pH 3'], a:3,
  hint:'Lemon juice is acidic. Is its pH high or low?',
  hand:'On the pH scale, 7 is neutral and lower numbers are more acidic. The lowest pH is 3.',
  no:{0:'pH 9 is above 7, so it is basic, the opposite of acidic.',1:'pH 7 is neutral.',2:'pH 5 is acidic, but pH 3 is lower.'} },
{ id:'ds07b', st:'s2', skill:'s-view', d:2, t:65, trap:'Mixed up the two views',
  q:'Which of the following findings, if true, would support the explanation of Scientist 1 and weaken the explanation of Scientist 2?',
  c:['There is no layer of salt and there are no springs beneath the lake.','The saltiest water in the lake is found next to springs in the lake floor.','Water leaves the lake only by evaporation.','The rivers that flow into the lake carry no dissolved salt.'], a:0,
  hint:'What must be under the lake for Scientist 2 to be right?',
  hand:'Scientist 2 needs a salt layer and springs below the lake. If neither exists, that explanation fails, and the salt must have come from somewhere else, such as the rivers in the explanation of Scientist 1.',
  no:{1:'Salty water at the springs is what Scientist 2 would expect, so this supports the wrong scientist.',2:'The introduction already says this, and it fits both explanations, so it cannot separate them.',3:'Scientist 1 needs the rivers to carry salt, so this would weaken Scientist 1.'} },
{ id:'ds09', st:'s2', skill:'s-view', d:2, t:60, trap:'Right scientist, wrong reason',
  q:'Layers of mud from the lake floor show that the lake changed from fresh to salty in less than 2,000 years. This finding is most consistent with the explanation of:',
  c:['Scientist 1, because rivers dissolve salt as they flow over rock.','Scientist 1, because salt stays behind when water evaporates.','Scientist 2, because springs that opened in the lake floor could have added salt quickly.','Scientist 2, because the rivers would have stopped flowing into the lake.'], a:2,
  hint:'How long does each scientist say the change took?',
  hand:'Scientist 1 says about 100,000 years. Scientist 2 says about 1,000 years, after springs opened. A change in less than 2,000 years fits Scientist 2, and the springs are the reason.',
  no:{0:'Scientist 1 does say this about rivers, but expects the change to take about 100,000 years.',1:'This is part of the explanation of Scientist 1, but a fast change does not fit the slow buildup described.',3:'Scientist 2 is right, but never says that the rivers stopped. The view is that they carry too little salt to matter.'} }
]};
}
