/* Math lessons, part 1: Integrating Essential Skills, Number and Quantity, Algebra.
   Each lesson: why (on the ACT), say (the idea, in order), ex (worked example: q, steps, ans), fast (method advice), miss (common mistakes). */
window.ACT = window.ACT || {};
{
const L = ACT.LESSONS = ACT.LESSONS || {}, S = String.raw;
L['m-arith'] = {
  why: 'Almost every Math question ends with arithmetic. Many wrong choices on the test are what you get from one lost minus sign.',
  say: [S`An <b>integer</b> is a whole number, such as 7, 0, or $-4$. Numbers below zero are <b>negative</b>.`,
    S`<b>Adding and subtracting.</b> Picture a number line. Adding moves right, and subtracting moves left. Subtracting a negative moves right: $5-(-3)=5+3=8$.`,
    S`<b>Multiplying and dividing.</b> Same signs give a positive answer. Different signs give a negative answer. So $(-4)(-6)=24$ and $(-4)(6)=-24$.`,
    S`<b>Order of operations.</b> Work in this order: parentheses, exponents, multiplication and division (left to right), then addition and subtraction (left to right).`,
    S`<b>Absolute value.</b> $|x|$ is the distance from zero, so it is never negative. $|-9|=9$.`],
  ex: { q: S`What is $7-3(1-5)^2$?`, steps: [S`Parentheses first: $1-5=-4$.`, S`Exponent next: $(-4)^2=(-4)(-4)=16$.`, S`Multiply: $3\cdot16=48$.`, S`Subtract last: $7-48=-41$.`], ans: S`$-41$` },
  fast: 'Do short ones in your head. When there are three or more signs, type the whole line into Desmos with parentheses around every negative number.',
  miss: [S`$-3^2$ is $-9$, but $(-3)^2$ is 9. The exponent grabs only what it touches.`, 'Subtracting before multiplying.'] };
L['m-frac'] = {
  why: 'Fractions appear inside slope, probability, trigonometry, and geometry questions, and answer choices are often fractions.',
  say: [S`In $\frac{3}{4}$, the top number (<b>numerator</b>) counts pieces. The bottom number (<b>denominator</b>) says how many pieces make one whole.`,
    S`<b>Equal fractions.</b> Multiply or divide the top and bottom by the same number: $\frac{6}{8}=\frac{3}{4}$. Dividing until you can go no further is called simplifying.`,
    S`<b>Add or subtract.</b> The bottoms must match first: $\frac12+\frac13=\frac36+\frac26=\frac56$.`,
    S`<b>Multiply.</b> Top times top, bottom times bottom: $\frac23\cdot\frac45=\frac{8}{15}$.`,
    S`<b>Divide.</b> Flip the second fraction, then multiply: $\frac23\div\frac45=\frac23\cdot\frac54=\frac{10}{12}=\frac56$.`,
    S`<b>Decimals.</b> A fraction is a division: $\frac38=3\div8=0.375$.`],
  ex: { q: S`A board $4\frac12$ feet long is cut into pieces that are $\frac34$ foot long. How many pieces are there?`, steps: [S`"How many fit" means divide: $4\frac12\div\frac34$.`, S`Turn the mixed number into one fraction: $4\frac12=\frac92$.`, S`Flip and multiply: $\frac92\cdot\frac43=\frac{36}{6}=6$.`], ans: '6 pieces' },
  fast: 'Desmos adds and divides fractions exactly. Type the expression, then click the fraction button next to the decimal answer.',
  miss: ['Adding the bottoms. Only the tops are added, after the bottoms match.', 'Flipping the first fraction instead of the second when dividing.'] };
L['m-ratio'] = {
  why: 'Ratios are the idea behind rates, percents, similar figures, maps, and recipes.',
  say: [S`A <b>ratio</b> compares amounts. If there are 2 cups of oats for every 3 cups of flour, the ratio of oats to flour is $2:3$, or $\frac23$. Order matters.`,
    S`<b>Parts and whole.</b> In a $2:3$ mix there are $2+3=5$ equal parts. Oats are $\frac25$ of the whole, not $\frac23$.`,
    S`A <b>proportion</b> says that two ratios are equal: $\frac{2}{3}=\frac{x}{12}$. Cross-multiply to solve: $2\cdot12=3x$, so $x=8$.`,
    'Keep the same kind of thing on top on both sides.'],
  ex: { q: S`A trail mix has nuts and raisins in the ratio $4:3$ by weight. How many ounces of nuts are in 35 ounces of the mix?`, steps: [S`Count the parts: $4+3=7$.`, S`One part is $35\div7=5$ ounces.`, S`Nuts are 4 parts: $4\cdot5=20$.`], ans: '20 ounces' },
  fast: 'Use mental math when the numbers divide evenly. Otherwise type the proportion into Desmos. It draws a vertical line, and the x-value of that line is the answer. Zoom out if you do not see it.',
  miss: ['Using one part of the ratio as if it were the whole.', 'Writing the ratio in the wrong order.'] };
L['m-pct'] = {
  why: 'Discounts, taxes, and growth all use percents, often with two changes in a row.',
  say: [S`<b>Percent</b> means "out of 100." So 30% is $\frac{30}{100}=0.30$.`, S`<b>Percent of a number.</b> "Of" means multiply: 30% of 80 is $0.30\cdot80=24$.`,
    S`<b>Use one multiplier for a change.</b> Taking 30% off leaves 70%, so multiply by 0.70. Adding 8% tax makes 108%, so multiply by 1.08.`,
    S`<b>Percent change</b> $=\frac{\text{new}-\text{old}}{\text{old}}\cdot100$. Always divide by the old amount.`,
    S`<b>Working backward.</b> If the price after a 25% increase is \$50, then $1.25x=50$. Divide: $x=40$.`],
  ex: { q: S`A \$60 game is discounted 15%, and then a tax of 10% is added. What is the final cost?`, steps: [S`After 15% off, 85% is left: $60\cdot0.85=51$.`, S`The tax is on the new price: $51\cdot1.10=56.10$.`], ans: S`\$56.10` },
  fast: 'Type the multipliers in one line, such as 60*.85*1.1.',
  miss: ['Adding the percents together. Each change uses the newest amount.', 'Undoing a 25% increase by taking 25% off. Divide by 1.25 instead.'] };
L['m-rate'] = {
  why: 'Speed, unit price, and unit conversion questions are quick points if you write the units.',
  say: [S`A <b>rate</b> compares two different units, such as miles per hour. "Per" means "for each" and is written as division.`, S`<b>Distance = rate × time.</b> So time $=\frac{\text{distance}}{\text{rate}}$.`,
    S`<b>Converting units.</b> Multiply by a fraction that equals 1, and place it so that the old unit cancels: $5\text{ ft}\cdot\frac{12\text{ in}}{1\text{ ft}}=60\text{ in}$.`,
    S`<b>Average speed</b> is total distance divided by total time. It is usually not halfway between the two speeds.`,
    S`<b>Square units.</b> One square yard is $3\cdot3=9$ square feet, because both the length and the width change.`],
  ex: { q: 'A cyclist rides 24 miles at 12 miles per hour and then 24 miles at 8 miles per hour. What is the average speed for the whole ride?', steps: [S`Time for each part: $24\div12=2$ hours and $24\div8=3$ hours.`, S`Total distance is 48 miles. Total time is 5 hours.`, S`$48\div5=9.6$`], ans: '9.6 miles per hour' },
  fast: 'Set it up by hand so that the units cancel, then let Desmos do the arithmetic.',
  miss: ['Averaging two speeds.', 'Mixing minutes and hours.', 'Converting square units only once.'] };
L['m-avg'] = {
  why: 'Questions about the mean and median are common. The key idea, the total, also unlocks harder ones.',
  say: [S`The <b>mean</b> (average) is the total divided by how many numbers there are. The mean of 4, 7, and 10 is $\frac{21}{3}=7$.`,
    S`<b>Turn a mean into a total.</b> If 5 tests average 80, their total is $5\cdot80=400$. Most ACT mean questions need this step.`,
    'The <b>median</b> is the middle number after you put them in order. With an even count, take the mean of the two in the middle.',
    'The <b>mode</b> is the number that occurs most often. The <b>range</b> is the largest minus the smallest.',
    '<b>Combining groups.</b> Add the totals, then divide by the total count. A bigger group pulls the mean toward itself.'],
  ex: { q: 'The mean of 3 numbers is 12. A fourth number, 20, is added. What is the new mean?', steps: [S`Total of the first three: $3\cdot12=36$.`, S`New total: $36+20=56$.`, S`Divide by 4 numbers: $56\div4=14$.`], ans: '14' },
  fast: 'For a list of numbers, type mean([4,7,10]) or median([4,7,10]) in Desmos. For missing-score questions, use totals by hand.',
  miss: ['Finding the median without putting the numbers in order.', 'Averaging two averages when the groups are different sizes.'] };
L['m-area'] = {
  why: 'Area and volume appear in word problems and figures, often with one piece added or removed.',
  say: ['<b>Perimeter</b> is the distance around a flat shape. <b>Area</b> is the space inside, in square units. <b>Volume</b> is the space inside a solid, in cubic units.',
    S`Learn these: rectangle $A=lw$. Triangle $A=\frac12bh$. Parallelogram $A=bh$. Trapezoid $A=\frac12(b_1+b_2)h$. Circle $A=\pi r^2$ and circumference $C=2\pi r$.`,
    S`The <b>height</b> makes a square corner with the base. It is not a slanted side.`,
    S`<b>Radius</b> $r$ goes from the center to the edge. The <b>diameter</b> goes all the way across, so $d=2r$.`,
    S`<b>Box:</b> volume is $lwh$. Surface area is the total area of all 6 faces: $2lw+2lh+2wh$.`,
    '<b>Odd shapes.</b> Cut them into shapes you know, or find a larger shape and subtract the missing piece.'],
  ex: { q: 'A rectangular yard is 20 feet by 12 feet. A square garden 5 feet on each side is dug inside it. What area is left?', steps: [S`Whole yard: $20\cdot12=240$ square feet.`, S`Garden: $5\cdot5=25$ square feet.`, S`Subtract: $240-25=215$.`], ans: '215 square feet' },
  fast: 'By hand. Draw the figure and write each length on it before you calculate.',
  miss: ['Using the diameter as the radius.', S`Forgetting the $\frac12$ for a triangle.`, 'Finding perimeter when the question asks for area.'] };
L['m-exp'] = {
  why: 'Exponent rules are tested directly, and you need them for polynomials, logarithms, and growth.',
  say: [S`$x^4$ means $x\cdot x\cdot x\cdot x$. The small number is the <b>exponent</b>, and $x$ is the <b>base</b>.`,
    S`<b>Same base:</b> multiply by adding exponents, $x^3x^5=x^8$. Divide by subtracting, $\frac{x^8}{x^3}=x^5$. Power of a power: multiply, $(x^3)^5=x^{15}$.`,
    S`A power applies to every factor inside: $(2x^3)^4=16x^{12}$.`,
    S`$x^0=1$ when $x\neq0$. A negative exponent means "one over": $x^{-2}=\frac{1}{x^2}$.`,
    S`A <b>radical</b> undoes a power: $\sqrt{49}=7$, and $\sqrt[3]{8}=2$. A fraction exponent is a root: $x^{\frac12}=\sqrt{x}$, and $x^{\frac23}=(\sqrt[3]{x})^2$.`,
    S`<b>Simplify a root</b> by pulling out a perfect square: $\sqrt{50}=\sqrt{25\cdot2}=5\sqrt2$. Only matching roots can be added: $5\sqrt2+3\sqrt2=8\sqrt2$.`],
  ex: { q: S`Simplify $\frac{(3x^2)^3}{x^4}$.`, steps: [S`The power 3 applies to both factors: $3^3=27$ and $(x^2)^3=x^6$.`, S`Now divide: $\frac{27x^6}{x^4}$. Subtract the exponents: $6-4=2$.`], ans: S`$27x^2$` },
  fast: 'With letters, use the rules by hand. With numbers, Desmos gives a decimal you can match to a choice.',
  miss: [S`Multiplying exponents when you should add: $x^3x^5$ is not $x^{15}$.`, S`$\sqrt{9+16}$ is 5, not $3+4$. A root does not split over addition.`, S`Leaving the number out: $(3x)^2$ is $9x^2$.`] };
L['m-num'] = {
  why: 'These short questions reward knowing the words: factor, multiple, prime, remainder.',
  say: ['A <b>factor</b> of a number divides it evenly. The factors of 12 are 1, 2, 3, 4, 6, and 12.', 'A <b>multiple</b> is what you get by counting by a number. Multiples of 12 are 12, 24, 36, and so on.',
    'A <b>prime</b> number has exactly two factors, 1 and itself: 2, 3, 5, 7, 11, 13. The number 1 is not prime.',
    'The <b>greatest common factor (GCF)</b> is the largest factor two numbers share. Use it to split things into equal groups. The <b>least common multiple (LCM)</b> is the smallest multiple they share. Use it for "when will they next happen together?"',
    S`<b>Repeating patterns.</b> List the first few results until they repeat. The ones digits of powers of 3 are 3, 9, 7, 1, 3, 9, 7, 1. To find position 50, divide by 4: the remainder is 2, so the digit is 9. A remainder of 0 means the last one in the pattern, which is 1.`],
  ex: { q: 'One light flashes every 8 seconds and another every 12 seconds. They flash together now. In how many seconds will they flash together next?', steps: ['"Next together" means the least common multiple.', 'Multiples of 12: 12, 24. Is 24 a multiple of 8? Yes.'], ans: '24 seconds' },
  fast: 'In Desmos, type gcd(48,60) or lcm(8,12). GCD is another name for GCF.',
  miss: ['Finding the GCF when the question asks for the LCM. A shared time is never smaller than either number.', 'Multiplying the two numbers and stopping. That is a shared multiple, but not always the least.'] };
L['m-complex'] = {
  why: 'You may see one question. It looks strange, but it follows two easy rules.',
  say: [S`No ordinary number gives $-1$ when squared, so math names one: the <b>imaginary unit</b> $i$, with $i^2=-1$.`, S`A <b>complex number</b> has two parts, such as $3+2i$. Add or subtract the matching parts: $(3+2i)+(1-5i)=4-3i$.`,
    S`<b>Multiply</b> the way you multiply two binomials, then replace $i^2$ with $-1$.`,
    S`<b>Powers of $i$ repeat</b> every four: $i,\,-1,\,-i,\,1$. To find $i^{27}$, divide 27 by 4. The remainder is 3, so $i^{27}=-i$. A remainder of 0 means the last one, 1.`,
    S`<b>Divide</b> by multiplying the top and bottom by the <b>conjugate</b>, which has the opposite middle sign. For $2+3i$ it is $2-3i$, and $(2+3i)(2-3i)=4+9=13$.`],
  ex: { q: S`What is $(2+3i)(4-i)$?`, steps: [S`Multiply each pair: $8-2i+12i-3i^2$.`, S`Replace $i^2$ with $-1$: $-3i^2=+3$.`, S`Combine: $8+3=11$ and $-2i+12i=10i$.`], ans: S`$11+10i$` },
  fast: 'By hand. The standard Desmos calculator has a Complex Mode, but ACT does not say whether it is on in the test version, so do not depend on it.',
  miss: [S`Leaving $i^2$ in the answer, or treating it as $+1$.`, 'Changing both signs in the conjugate. Change only the middle one.'] };
L['m-matrix'] = {
  why: 'You may see one matrix question. It is mostly careful arithmetic.',
  say: ['A <b>matrix</b> is a table of numbers in rows (across) and columns (down). A 2 by 3 matrix has 2 rows and 3 columns.', S`<b>Add or subtract</b> numbers in the same position. The sizes must match. A number in front multiplies every entry.`,
    S`<b>Multiply:</b> go across a row of the first and down a column of the second. Multiply the pairs, then add: $\begin{bmatrix}1&2\\3&4\end{bmatrix}\begin{bmatrix}5\\6\end{bmatrix}=\begin{bmatrix}1\cdot5+2\cdot6\\3\cdot5+4\cdot6\end{bmatrix}=\begin{bmatrix}17\\39\end{bmatrix}$.`,
    'You can multiply only if the first has as many columns as the second has rows.', S`The <b>determinant</b> of $\begin{bmatrix}a&b\\c&d\end{bmatrix}$ is $ad-bc$.`],
  ex: { q: S`What is $\begin{bmatrix}2&-1\\0&3\end{bmatrix}\begin{bmatrix}4\\5\end{bmatrix}$?`, steps: [S`Top row: $2\cdot4+(-1)\cdot5=3$.`, S`Bottom row: $0\cdot4+3\cdot5=15$.`], ans: S`$\begin{bmatrix}3\\15\end{bmatrix}$` },
  fast: 'By hand. For a 2 by 2 matrix it takes less time than typing the matrix.',
  miss: ['Multiplying matching positions. That works for adding, not for multiplying.', S`Finding $ad+bc$ for the determinant.`] };
L['m-vector'] = {
  why: 'You may see one vector question. Each one breaks into a right triangle or simple addition.',
  say: [S`A <b>vector</b> has a size and a direction. $\langle3,-2\rangle$ means "3 right and 2 down." The two numbers are its <b>components</b>.`, S`Add the matching components: $\langle3,-2\rangle+\langle1,5\rangle=\langle4,3\rangle$. A number in front multiplies both: $2\langle3,-2\rangle=\langle6,-4\rangle$.`,
    S`The <b>magnitude</b> is the length. Use the Pythagorean theorem: the length of $\langle a,b\rangle$ is $\sqrt{a^2+b^2}$.`, 'Letters in bold, such as <b>u</b>, stand for vectors. You may also see a small arrow over the letter.'],
  ex: { q: S`If $\mathbf{u}=\langle5,1\rangle$ and $\mathbf{v}=\langle2,-3\rangle$, what is the magnitude of $\mathbf{u}-\mathbf{v}$?`, steps: [S`Subtract: $\langle5-2,1-(-3)\rangle=\langle3,4\rangle$.`, S`Length: $\sqrt{3^2+4^2}=\sqrt{25}=5$.`], ans: '5' },
  fast: 'By hand. If the length is not a whole number, type sqrt(a^2+b^2) with your numbers.',
  miss: ['Adding the two components to get the length.', 'Forgetting to multiply both components.'] };
L['m-lineq'] = {
  why: 'Solving for x is the most used skill in the Math section. Word problems, geometry, and functions all lead to it.',
  say: ['An <b>equation</b> says two things are equal. A <b>variable</b> is a letter for a number you do not know. Solving means finding the number that makes the equation true.',
    'Keep the balance: whatever you do to one side, do to the other.', S`<b>Steps.</b> Clear parentheses, combine like terms, collect the $x$ terms on one side, and divide by the number in front of $x$.`,
    S`<b>Distribute</b> to every term: $4(x-3)=4x-12$.`, S`<b>Word problems.</b> "\$20 plus \$5 per hour" is $20+5h$. "Is" means $=$.`,
    '<b>Several letters.</b> If you are asked for one letter in terms of others, treat the others like numbers and undo the steps in reverse.'],
  ex: { q: S`Solve $3(x+2)=5x-8$.`, steps: [S`Distribute: $3x+6=5x-8$.`, S`Subtract $3x$ from both sides: $6=2x-8$.`, S`Add 8: $14=2x$. Divide by 2: $x=7$.`, S`Check: $3(9)=27$ and $5(7)-8=27$.`], ans: S`$x=7$` },
  fast: 'Easy ones by hand. For messy numbers, type the whole equation into Desmos with x as the letter. Desmos draws a vertical line, and the x-value of that line is the answer. Zoom out if you do not see it.',
  miss: ['Distributing to the first term only.', 'Changing one side but not the other.', 'Solving for x when the question asks for something like 2x + 1.'] };
L['m-ineq'] = {
  why: 'Inequalities and absolute values test one rule each. Miss the rule and a wrong choice is waiting.',
  say: [S`$<$ means less than, and $\le$ means less than or equal to. The open side faces the larger number.`, S`Solve an <b>inequality</b> like an equation, with one extra rule: <b>when you multiply or divide by a negative number, flip the sign</b>. From $-2x<6$ you get $x>-3$.`,
    S`<b>Between.</b> $-1<x\le4$ means x is larger than $-1$ and at most 4. Do the same step to all three parts.`,
    S`<b>Absolute value is a distance.</b> $|x|<5$ means within 5 of zero: $-5<x<5$. $|x|>5$ means farther than 5: $x<-5$ or $x>5$.`,
    S`<b>An equation such as</b> $|x-2|=7$ has two solutions, from $x-2=7$ and $x-2=-7$.`],
  ex: { q: S`Solve $|2x-1|\le9$.`, steps: [S`"At most 9 from zero" becomes $-9\le2x-1\le9$.`, S`Add 1 to all three parts: $-8\le2x\le10$.`, S`Divide by 2: $-4\le x\le5$.`], ans: S`$-4\le x\le5$` },
  fast: 'Type the inequality into Desmos. The shaded part shows the solutions.',
  miss: ['Forgetting to flip the sign.', 'Writing only one case for an absolute value.'] };
L['m-systems'] = {
  why: 'Ticket, price, and mixture stories turn into two equations. Desmos can solve them in seconds.',
  say: ['A <b>system</b> is two equations that must both be true. The solution is a pair of numbers that works in both. On a graph, it is the point where the lines cross.',
    S`<b>Elimination.</b> Add or subtract the equations so that one letter disappears. If needed, multiply one equation first.`, S`<b>Substitution.</b> If $y=3x$, replace every $y$ in the other equation with $3x$.`,
    '<b>How many solutions?</b> Lines that cross have one. Parallel lines have none. Two equations for the same line have infinitely many.'],
  ex: { q: S`Solve $2x+y=11$ and $x-y=1$.`, steps: [S`The $y$ terms are opposites, so add the equations: $3x=12$.`, S`$x=4$.`, S`Put it back: $4-y=1$, so $y=3$.`], ans: S`$x=4$, $y=3$` },
  fast: 'Desmos is usually faster. Type both equations and click the crossing point.',
  miss: ['Stopping at x when the question asks for y, or for x + y.', 'Losing a sign when subtracting whole equations.'] };
L['m-poly'] = {
  why: 'Expanding and factoring are tools for quadratics, rational expressions, and graphs.',
  say: [S`A <b>term</b> is a number, a letter, or a product of them, such as $5x^2$. <b>Like terms</b> have the same letter and exponent, so $5x^2+2x^2=7x^2$. But $5x^2+2x$ cannot be combined.`,
    S`<b>Multiply</b> every term by every term: $(x+3)(x-5)=x^2-5x+3x-15=x^2-2x-15$.`, S`<b>Factoring</b> goes backward. For $x^2-2x-15$, find two numbers that multiply to $-15$ and add to $-2$: they are $-5$ and 3.`,
    S`<b>Patterns to know:</b> $a^2-b^2=(a+b)(a-b)$ and $(a+b)^2=a^2+2ab+b^2$.`, S`<b>Factors and zeros.</b> If $x-4$ is a factor, the expression is 0 when $x=4$. This goes both ways.`],
  ex: { q: S`Factor $2x^2+7x-15$.`, steps: [S`The first terms must be $2x$ and $x$: $(2x\ \ )(x\ \ )$.`, S`The last numbers multiply to $-15$. Try $-3$ and 5: $(2x-3)(x+5)$.`, S`Check the middle: $10x-3x=7x$. It works.`], ans: S`$(2x-3)(x+5)$` },
  fast: 'To check a factored form, graph the original and the choice in Desmos. If one lies on top of the other, they are equal.',
  miss: [S`$(x+3)^2$ is $x^2+6x+9$, not $x^2+9$.`, 'Subtracting only the first term of a group.'] };
L['m-quad'] = {
  why: 'Quadratics show up as equations, graphs, and thrown-ball stories.',
  say: [S`A <b>quadratic</b> has an $x^2$ term: $ax^2+bx+c$. Its graph is a U shape called a <b>parabola</b>. It opens up if $a$ is positive and down if $a$ is negative.`,
    S`<b>Solutions</b> (also called zeros, roots, or x-intercepts) are where it equals 0. Move everything to one side, factor, and set each factor to 0.`,
    S`<b>Quadratic formula.</b> It always works: $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.`,
    S`<b>Discriminant.</b> $b^2-4ac$ tells how many real solutions there are: positive means 2, zero means 1, negative means none.`,
    S`<b>Vertex.</b> The highest or lowest point is at $x=-\frac{b}{2a}$. Put that $x$ back in to get the height.`],
  ex: { q: S`Solve $x^2+3x=10$.`, steps: [S`Move everything to one side: $x^2+3x-10=0$.`, S`Factor: $(x+5)(x-2)=0$.`, S`Set each factor to 0: $x=-5$ or $x=2$.`], ans: S`$x=-5$ or $x=2$` },
  fast: 'In Desmos, graph the quadratic and click the zeros or the turning point.',
  miss: ['Reading the solutions straight from the factors. The factor x + 5 gives x = -5.', 'Factoring before one side is 0.', 'Giving the x of the vertex when the question asks for the height.'] };
L['m-rational'] = {
  why: 'These are among the harder algebra questions, and they often include a fake solution as a choice.',
  say: [S`A <b>rational</b> expression is a fraction with a variable in the bottom. The bottom can never be 0, so $\frac{5}{x-2}$ is <b>undefined</b> at $x=2$.`,
    'To solve, multiply both sides by the bottom to clear the fraction.', S`To <b>simplify</b>, factor the top and bottom, then cancel whole factors: $\frac{(x+1)(x-2)}{(x+1)(x+4)}=\frac{x-2}{x+4}$.`,
    S`A <b>radical</b> equation has $x$ under a root. Get the root alone, square both sides, and solve.`, 'Squaring can create an <b>extraneous</b> solution, one that does not work in the original. Always check.'],
  ex: { q: S`Solve $\sqrt{x+6}=x$.`, steps: [S`Square both sides: $x+6=x^2$.`, S`Move everything over: $x^2-x-6=0$, so $(x-3)(x+2)=0$.`, S`Check $x=3$: $\sqrt9=3$. It works.`, S`Check $x=-2$: $\sqrt4=2$, not $-2$. Reject it.`], ans: S`$x=3$` },
  fast: 'Type the equation into Desmos. It shows only the solutions that really work.',
  miss: [S`Canceling pieces that are added: $\frac{x+3}{x+5}$ does not simplify.`, 'Skipping the check after squaring.'] };
}
