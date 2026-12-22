/* Math lessons, part 2: Functions, Geometry, Statistics and Probability. */
{
const L = ACT.LESSONS, S = String.raw;
L['m-func'] = {
  why: S`The notation $f(x)$ appears all over the test. Most questions only ask you to put a number in.`,
  say: [S`A <b>function</b> is a rule that gives one output for each input. $f(x)=2x+3$ means "double it and add 3."`, S`$f(5)$ means put 5 in for $x$: $2(5)+3=13$. It does not mean $f$ times 5.`,
    S`<b>Inside out.</b> $g(f(2))$ means find $f(2)$ first, then put that answer into $g$.`, S`The <b>domain</b> is every input allowed. Watch for a bottom of 0 and for a negative number under a square root. The <b>range</b> is every output you can get.`,
    S`The <b>inverse</b> $f^{-1}$ runs backward. If $f(5)=13$, then $f^{-1}(13)=5$.`, S`<b>On a graph,</b> $f(5)$ is the height of the graph above $x=5$.`],
  ex: { q: S`If $f(x)=x^2-4$ and $g(x)=3x+1$, what is $f(g(1))$?`, steps: [S`Inside first: $g(1)=3(1)+1=4$.`, S`Then $f(4)=4^2-4=12$.`], ans: '12' },
  fast: 'In Desmos, type f(x)=x^2-4 and g(x)=3x+1, then f(g(1)).',
  miss: ['Doing the outside function first.', S`Reading $f^{-1}(x)$ as $\frac{1}{f(x)}$.`] };
L['m-linefn'] = {
  why: 'Slope is behind graphs, rates of change, and parallel or perpendicular lines.',
  say: ['Points are written (x, y): right or left first, then up or down.', S`<b>Slope</b> is steepness, rise over run: $m=\frac{y_2-y_1}{x_2-x_1}$.`, S`<b>Slope-intercept form:</b> $y=mx+b$. The slope is $m$. The line crosses the y-axis at $b$, the <b>y-intercept</b>.`,
    S`<b>Parallel</b> lines have equal slopes. <b>Perpendicular</b> lines meet at a square corner. To get a perpendicular slope, flip and change the sign: $\frac23$ becomes $-\frac32$.`,
    S`<b>In a story,</b> the slope is the rate ("per week") and $b$ is the starting amount.`, S`If the line is not in this form, solve for $y$ first. For $2x+3y=6$, $y=-\frac23x+2$.`],
  ex: { q: S`What is the equation of the line through $(2,1)$ and $(6,9)$?`, steps: [S`Slope: $\frac{9-1}{6-2}=\frac84=2$.`, S`So $y=2x+b$. Use $(2,1)$: $1=2(2)+b$, so $b=-3$.`], ans: S`$y=2x-3$` },
  fast: 'Slope is quick by hand. To check an equation, graph it with the points and see whether it passes through both.',
  miss: ['Putting the change in x on top.', 'Subtracting the points in different orders.', S`Reading the slope from $2x+3y=6$ as 2.`] };
L['m-trans'] = {
  why: 'If you know how a graph moves, you can match an equation to a graph without plotting points.',
  say: [S`Start with a graph $y=f(x)$. Changes <b>outside</b> move it up and down, the way you expect: $f(x)+3$ moves up 3.`, S`Changes <b>inside</b> move it left and right, the opposite way: $f(x-3)$ moves right 3, and $f(x+3)$ moves left 3.`,
    S`$-f(x)$ flips the graph over the x-axis. $2f(x)$ makes it twice as tall.`, S`<b>Vertex form.</b> The parabola $y=a(x-h)^2+k$ has its turning point at $(h,k)$.`,
    '<b>Order.</b> Multiply first, then add. Follow the order of operations.'],
  ex: { q: S`How is the graph of $y=(x+4)^2-1$ different from $y=x^2$?`, steps: [S`Inside: $x+4$ moves the graph left 4.`, S`Outside: $-1$ moves it down 1.`, S`The turning point moves from $(0,0)$ to $(-4,-1)$.`], ans: 'It moves left 4 and down 1.' },
  fast: 'With an equation, graph both versions in Desmos. With only f and a point, do it by hand.',
  miss: ['Moving an inside change the way its sign looks.', 'Adding before multiplying.'] };
L['m-explog'] = {
  why: 'Growth, decay, and logarithms look advanced, but each question uses one or two rules.',
  say: [S`An <b>exponential</b> function multiplies by the same number each step: $y=a\cdot b^x$. The start is $a$, and the multiplier is $b$.`, S`<b>Percent growth.</b> Growing 5% a year means multiply by 1.05. Shrinking 5% means multiply by 0.95.`,
    S`A <b>logarithm</b> asks for an exponent. $\log_2 8=3$ because $2^3=8$. If no base is written, the base is 10.`,
    S`<b>Log rules</b> (same base): $\log a+\log b=\log(ab)$. $\log a-\log b=\log\frac{a}{b}$. $\log a^n=n\log a$.`, S`<b>Match the bases.</b> If $2^{x+1}=2^5$, then $x+1=5$. Rewrite first if needed: $8=2^3$.`],
  ex: { q: S`Solve $9^x=3^{x+4}$.`, steps: [S`Write 9 with base 3: $9^x=(3^2)^x=3^{2x}$.`, S`Now the bases match, so $2x=x+4$.`, S`$x=4$`], ans: S`$x=4$` },
  fast: 'For growth, type 5000*1.05^6. For a log, type log_2, press the right arrow, then (8). For an equation, type all of it. Desmos draws a vertical line, and its x-value is the answer.',
  miss: ['Using 0.05 as the multiplier instead of 1.05.', 'Adding the same amount each year instead of multiplying.', S`$\log(a+b)$ is not $\log a+\log b$.`] };
L['m-seq'] = {
  why: 'Pattern questions are fast points. The usual mistake is counting one step too many.',
  say: ['A <b>sequence</b> is a list in order. Each number is a <b>term</b>.', S`<b>Arithmetic:</b> add the same number each time. From term 1 to term $n$ there are $n-1$ steps, so term $n$ is $a_1+(n-1)d$.`,
    S`<b>Geometric:</b> multiply by the same number each time. Term $n$ is $a_1\cdot r^{n-1}$.`, S`<b>Adding an arithmetic sequence:</b> the average of the first and last terms, times how many terms there are.`],
  ex: { q: 'A sequence starts 7, 11, 15, and keeps adding the same number. What is the 20th term?', steps: ['Each step adds 4.', 'From term 1 to term 20 there are 19 steps.', S`$7+19\cdot4=83$`], ans: '83' },
  fast: 'By hand, or in your head for small numbers. For a long sum, type total([7,11...83]) in Desmos.',
  miss: ['Using n steps instead of n - 1.', 'Treating a geometric sequence as if it adds.'] };
L['m-trigfn'] = {
  why: 'You may see a sine or cosine wave and need its height, its length, or its equation.',
  say: [S`The graphs of $\sin x$ and $\cos x$ are waves between $-1$ and $1$. They repeat every $360^\circ$. In <b>radians</b>, another unit for angles, that is $2\pi$.`,
    S`In $y=a\sin(bx)+c$, the <b>amplitude</b> $|a|$ is the height from the middle to the top.`, S`The <b>period</b> is the length of one full wave: $360^\circ\div b$ when $b$ is positive. A bigger $b$ makes shorter waves.`,
    S`The number $c$ moves the middle line up or down. So the highest value is $c+|a|$, and the lowest is $c-|a|$.`],
  ex: { q: S`What are the amplitude, the period, and the highest value of $y=5\cos(2x)-3$, with $x$ in degrees?`, steps: [S`Amplitude: 5.`, S`Period: $360\div2=180$ degrees.`, S`Highest value: $-3+5=2$.`], ans: S`5, $180^\circ$, and 2` },
  fast: 'Reading the numbers is fastest. If you forget a rule, graph it in Desmos in degree mode and zoom out on the x-axis.',
  miss: ['Multiplying 360 by b instead of dividing.', 'Calling the highest value the amplitude.'] };
L['m-angle'] = {
  why: 'Angle facts start many geometry questions. Three or four facts cover most of them.',
  say: [S`A straight line is $180^\circ$. A full turn is $360^\circ$. A square corner, or <b>right angle</b>, is $90^\circ$.`, S`The angles of a <b>triangle</b> add to $180^\circ$. A shape with $n$ sides adds to $(n-2)\cdot180^\circ$.`,
    '<b>Isosceles</b> triangles have two equal sides, and the angles across from those sides are equal. <b>Equilateral</b> triangles have three 60 degree angles.',
    'When two lines cross, the angles across from each other (<b>vertical angles</b>) are equal.', S`When a line crosses two <b>parallel</b> lines, it makes only two sizes of angles, unless it crosses at a right angle. All the small ones are equal, all the large ones are equal, and one small plus one large is $180^\circ$.`,
    S`An <b>exterior angle</b>, outside a triangle on an extended side, equals the sum of the two far inside angles.`],
  ex: { q: S`Two angles of a triangle are $x^\circ$ and $(2x+15)^\circ$. The third is $75^\circ$. What is $x$?`, steps: [S`They add to 180: $x+2x+15+75=180$.`, S`$3x+90=180$, so $3x=90$.`, S`$x=30$`], ans: '30' },
  fast: 'By hand. Mark every angle you know on the figure.',
  miss: ['Setting a small angle equal to a large one. They add to 180.', 'Assuming a figure is drawn to scale.', 'Giving x when the question asks for the angle.'] };
L['m-pyth'] = {
  why: 'Right triangles hide inside ladders, diagonals, distances, and circles.',
  say: [S`A <b>right triangle</b> has one $90^\circ$ angle. The side across from it is the longest and is called the <b>hypotenuse</b>. The other two are <b>legs</b>.`, S`<b>Pythagorean theorem:</b> $a^2+b^2=c^2$, where $c$ is the hypotenuse.`,
    'Learn these whole-number triangles: 3-4-5, 5-12-13, 8-15-17, and 7-24-25. Multiples work too, such as 6-8-10.',
    S`<b>45-45-90:</b> sides $s$, $s$, and $s\sqrt2$. A square's diagonal makes this triangle.`, S`<b>30-60-90:</b> sides $s$, $s\sqrt3$, and $2s$. The shortest side is across from $30^\circ$.`],
  ex: { q: 'A rectangular screen is 24 inches wide and 10 inches high. How long is its diagonal?', steps: ['The diagonal is the hypotenuse.', S`$24^2+10^2=576+100=676$`, S`$\sqrt{676}=26$. (This is 5-12-13, doubled.)`], ans: '26 inches' },
  fast: 'If you spot a known triangle, use mental math. Otherwise type sqrt(24^2+10^2).',
  miss: ['Adding the squares when the hypotenuse is already given. Subtract to find a leg.', S`Mixing up $\sqrt2$ and $\sqrt3$.`] };
L['m-sim'] = {
  why: 'A triangle inside a larger triangle almost always means similar triangles.',
  say: ['<b>Congruent</b> figures have the same size and shape. <b>Similar</b> figures have the same shape but can be different sizes.', 'In similar figures, matching angles are equal, and matching sides have the same ratio, called the <b>scale factor</b>.',
    '<b>How to know:</b> if two angles of one triangle equal two angles of another, the triangles are similar.', '<b>Match the order of the letters.</b> If triangle ABC is similar to triangle DEF, side AB matches side DE.',
    S`<b>Area and volume.</b> If lengths are multiplied by $k$, areas are multiplied by $k^2$ and volumes by $k^3$.`],
  ex: { q: 'A 5-foot post casts a 4-foot shadow. At the same time, a tower casts a 60-foot shadow. How tall is the tower?', steps: ['The sun makes the same angle for both, so the triangles are similar.', S`$\frac{\text{height}}{\text{shadow}}$: $\frac54=\frac{h}{60}$.`, S`$h=\frac{5\cdot60}{4}=75$`], ans: '75 feet' },
  fast: 'Write the proportion by hand. Use Desmos only for the arithmetic.',
  miss: ['Using part of a side when the triangle uses all of it.', 'Adding a difference instead of multiplying by the scale.', 'Multiplying an area by k instead of k squared.'] };
L['m-circle'] = {
  why: 'You need two things: pieces of circles, and the equation of a circle on a graph.',
  say: [S`Area is $\pi r^2$, and circumference (distance around) is $2\pi r$.`, S`An <b>arc</b> is part of the edge, and a <b>sector</b> is a slice. Find the fraction $\frac{\text{angle}}{360}$, then multiply by the whole circumference or the whole area.`,
    S`<b>Equation of a circle:</b> $(x-h)^2+(y-k)^2=r^2$. The center is $(h,k)$. The signs are the opposite of what you see, and the right side is the radius squared.`,
    S`<b>Completing the square</b> turns $x^2-6x$ into $(x-3)^2-9$. Take half of the middle number, square it, and balance.`, S`A <b>tangent</b> line touches a circle once and makes a $90^\circ$ angle with the radius there.`],
  ex: { q: S`What are the center and radius of $x^2+y^2-6x+2y=15$?`, steps: [S`Group: $(x^2-6x)+(y^2+2y)=15$.`, S`Half of $-6$ is $-3$, squared is 9. Half of 2 is 1, squared is 1. Add both to each side: $(x-3)^2+(y+1)^2=15+9+1=25$.`, S`Center $(3,-1)$, radius $\sqrt{25}=5$.`], ans: S`Center $(3,-1)$, radius 5` },
  fast: 'Type the equation into Desmos exactly as given. Click the top and bottom points. The center is halfway between them.',
  miss: ['Using the signs in the equation as the center.', S`Forgetting to take the square root of $r^2$.`, 'Mixing up area and circumference.'] };
L['m-coord'] = {
  why: 'Distance, midpoint, and shapes on a grid all use ideas you already have.',
  say: [S`<b>Midpoint:</b> average the x's and average the y's: $\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)$.`, S`<b>Distance</b> is the Pythagorean theorem on a grid: $d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.`,
    '<b>Going backward.</b> If you know one end and the midpoint, repeat the same move past the midpoint.', '<b>Reflections.</b> Across the x-axis, the sign of y changes. Across the y-axis, the sign of x changes.',
    '<b>Shapes.</b> In a parallelogram, opposite sides make the same move. Use that to find a missing corner.'],
  ex: { q: S`What is the distance between $(-1,2)$ and $(5,10)$?`, steps: [S`Change in x: $5-(-1)=6$. Change in y: $10-2=8$.`, S`$\sqrt{6^2+8^2}=\sqrt{100}=10$`], ans: '10' },
  fast: 'In Desmos, type distance((-1,2),(5,10)) or midpoint((-1,2),(5,10)).',
  miss: ['Subtracting to find a midpoint. Add, then divide by 2.', 'Finding the midpoint when you were given it and need the other end.'] };
L['m-solid'] = {
  why: 'Volume questions are direct once you know the formulas and check radius against diameter.',
  say: [S`<b>Prism or cylinder:</b> area of the base times the height. For a cylinder that is $\pi r^2h$.`, S`<b>Cone or pyramid:</b> one-third of that. For a cone, $\frac13\pi r^2h$.`, S`<b>Sphere</b> (a ball): $\frac43\pi r^3$.`,
    'The height goes straight up from the base. The <b>slant height</b> runs along the side. The radius, height, and slant height of a cone form a right triangle.', S`If every length is multiplied by $k$, the volume is multiplied by $k^3$.`],
  ex: { q: 'A cylinder and a cone have the same radius, 3 inches, and the same height, 10 inches. How much more does the cylinder hold?', steps: [S`Cylinder: $\pi(3)^2(10)=90\pi$.`, S`Cone: one-third of that, $30\pi$.`, S`Difference: $60\pi$.`], ans: S`$60\pi$ cubic inches` },
  fast: S`By hand. Leave $\pi$ as a symbol until you see whether the choices do.`,
  miss: ['Using the diameter as the radius.', S`Forgetting $\frac13$ for a cone.`, 'Using the slant height as the height.'] };
L['m-trig'] = {
  why: 'Right-triangle trigonometry is one of the most useful topics to learn, and it often appears in a word problem.',
  say: [S`Pick one of the two smaller angles. From that angle, name the sides: <b>opposite</b> is across from it, <b>adjacent</b> is next to it, and the <b>hypotenuse</b> is the longest.`,
    S`<b>SOH-CAH-TOA:</b> $\sin=\frac{\text{opposite}}{\text{hypotenuse}}$, $\cos=\frac{\text{adjacent}}{\text{hypotenuse}}$, $\tan=\frac{\text{opposite}}{\text{adjacent}}$.`,
    S`<b>Find a side:</b> if $\tan35^\circ=\frac{h}{20}$, then $h=20\tan35^\circ$. <b>Find an angle:</b> use the inverse, such as $\sin^{-1}\left(\frac12\right)=30^\circ$.`,
    S`<b>The other three:</b> $\csc=\frac{1}{\sin}$, $\sec=\frac{1}{\cos}$, $\cot=\frac{1}{\tan}$.`, S`<b>Signs in each quarter turn:</b> $0^\circ$ to $90^\circ$, all are positive. $90^\circ$ to $180^\circ$, only sine. $180^\circ$ to $270^\circ$, only tangent. $270^\circ$ to $360^\circ$, only cosine.`,
    S`<b>Radians.</b> $180^\circ=\pi$ radians. Also remember $\sin^2\theta+\cos^2\theta=1$.`],
  ex: { q: S`From 40 feet away on level ground, you look up at a $52^\circ$ angle to the top of a tree. Write its height.`, steps: ['Draw the right triangle. The 40 feet is adjacent to the angle. The height is opposite.', S`Opposite and adjacent means tangent: $\tan52^\circ=\frac{h}{40}$.`, S`$h=40\tan52^\circ$, which is about 51 feet.`], ans: S`$40\tan52^\circ$` },
  fast: 'Choose the ratio by hand. If you need a decimal, Desmos on the ACT starts in degrees.',
  miss: ['Choosing opposite and adjacent from the wrong angle.', 'Multiplying when the unknown is in the bottom of the fraction.'] };
L['m-prob'] = {
  why: 'Probability is a fraction. Most points are lost by using the wrong total.',
  say: [S`<b>Probability</b> $=\frac{\text{outcomes you want}}{\text{all possible outcomes}}$ when every outcome is equally likely. It is always from 0 (never) to 1 (certain).`, S`<b>Not:</b> the probability that something does not happen is 1 minus the probability that it does.`,
    S`<b>And:</b> multiply. If the first item is not put back, the second fraction changes: $\frac{5}{12}\cdot\frac{4}{11}$.`, S`<b>Or:</b> add, then subtract the overlap so that nothing is counted twice. If 20 students take art, 15 take music, and 5 take both, then $20+15-5=30$ take art or music.`, S`<b>At least one:</b> find the probability of none and subtract it from 1.`],
  ex: { q: 'A box has 4 red pens and 6 blue pens. Two are taken without putting the first back. What is the probability that both are blue?', steps: [S`First blue: $\frac{6}{10}$.`, S`Now 5 blue are left out of 9: $\frac59$.`, S`Multiply: $\frac{6}{10}\cdot\frac59=\frac{30}{90}=\frac13$.`], ans: S`$\frac13$` },
  fast: 'Write the fractions by hand. Desmos can multiply and simplify them.',
  miss: ['Comparing part to part instead of part to total.', 'Keeping the same total after something was removed.'] };
L['m-count'] = {
  why: 'One idea, multiplying choices, solves most of these. Desmos does the rest.',
  say: ['<b>Counting principle:</b> multiply the number of choices at each step. With 3 shirts and 4 hats there are 12 outfits.', S`<b>Factorial:</b> $5!=5\cdot4\cdot3\cdot2\cdot1=120$. It counts the ways to arrange 5 different things in a row.`,
    '<b>Permutation:</b> order matters, as in first, second, and third place. Multiply down: 8 runners give 8 · 7 · 6 = 336 ways.', S`<b>Combination:</b> order does not matter, as in a team or a group. Divide by the number of orders: $\frac{8\cdot7\cdot6}{3\cdot2\cdot1}=56$.`,
    '<b>Two groups.</b> Count each group separately, then multiply.'],
  ex: { q: 'How many ways can you choose 2 of 5 books to take on a trip?', steps: ['Swapping the two books gives the same choice, so order does not matter.', S`Ordered ways: $5\cdot4=20$.`, S`Divide by the 2 orders: $20\div2=10$.`], ans: '10' },
  fast: 'In Desmos, type nCr(5,2) for a combination or nPr(8,3) for a permutation.',
  miss: ['Counting order when it does not matter.', 'Adding choices instead of multiplying.'] };
L['m-data'] = {
  why: 'You will read tables and graphs, and compare centers and spreads, with little calculating.',
  say: ['<b>Read first:</b> the title, the labels, and the units. Then read the question.', '<b>Center:</b> mean and median. One very large or small value, an <b>outlier</b>, pulls the mean but barely moves the median.',
    '<b>Spread:</b> the range is largest minus smallest. The <b>standard deviation</b> tells how far values usually are from the mean. More spread out means larger.', '<b>Frequency table:</b> it tells how many times each value occurs. Multiply each value by its count, add, and divide by the total count.',
    '<b>Scatterplot:</b> each dot is a pair of measurements. If the dots rise to the right, the relationship is positive.'],
  ex: { q: 'Six families have 1 child, three have 2, and one has 4. What is the mean number of children?', steps: [S`Total children: $6\cdot1+3\cdot2+1\cdot4=16$.`, S`Total families: $6+3+1=10$.`, S`$16\div10=1.6$`], ans: '1.6' },
  fast: 'Compare spreads by looking. For a long list, type mean([...]) or stdev([...]) in Desmos.',
  miss: ['Averaging the values in a table and ignoring the counts.', 'Thinking larger numbers mean a larger standard deviation.'] };
L['m-cond'] = {
  why: 'Two-way tables are common. The words "given that" or "of the students who" tell you which total to use.',
  say: ['A <b>two-way table</b> sorts people by two questions at once. The edges show totals.', '<b>Conditional probability</b> looks at only one group. Use that group\'s total as the bottom of the fraction.',
    S`<b>Expected value</b> is the average result over many tries. Multiply each result by its probability and add.`, S`<b>A or B:</b> count A plus B minus both.`],
  ex: { q: 'Of 50 students, 20 take art, 15 take music, and 5 take both. If a student who takes art is chosen, what is the probability that the student also takes music?', steps: ['The student is chosen from the 20 who take art, so 20 is the bottom.', 'Of those, 5 also take music.', S`$\frac{5}{20}=\frac14$`], ans: S`$\frac14$` },
  fast: 'By hand. Circle the row or column that the question limits you to.',
  miss: ['Dividing by everyone when the question names one group.', 'Averaging prizes without using their probabilities.'] };
}
