/* Review cards: formulas, grammar rules, test facts. id must never change; progress is keyed on it. */
window.ACT = window.ACT || {};
{
const R = String.raw; const c = (id, skill, f, b) => ({ id, skill, f, b });
ACT.CARDS = [
c('c01','m-arith',R`What is $-5^2$? What is $(-5)^2$?`,R`$-5^2=-25$ and $(-5)^2=25$. The exponent touches the minus sign only when parentheses hold it.`),
c('c02','m-arith','What is the order of operations?','Parentheses, exponents, multiplication and division from left to right, then addition and subtraction from left to right.'),
c('c03','m-frac','How do you divide by a fraction?',R`Multiply by its flip: $\frac{a}{b}\div\frac{c}{d}=\frac{a}{b}\cdot\frac{d}{c}$.`),
c('c04','m-frac','What must you do before adding fractions?',R`Rewrite them with the same denominator: $\frac12+\frac13=\frac36+\frac26=\frac56$.`),
c('c05','m-ratio',R`Red to blue is $2:3$. What fraction of the whole is red?`,R`$\frac{2}{2+3}=\frac25$. The whole is the sum of the parts.`),
c('c06','m-pct','A price goes up 30%. What do you multiply by?','1.30. For a 30% decrease, multiply by 0.70.'),
c('c07','m-pct','What is the formula for percent change?',R`$\frac{\text{new}-\text{old}}{\text{old}}\cdot100\%$. Always divide by the old value.`),
c('c08','m-rate','How are distance, rate, and time related?',R`Distance = rate × time. So time = distance ÷ rate.`),
c('c09','m-avg','You know the mean and how many values there are. How do you get the sum?','Sum = mean × number of values.'),
c('c10','m-avg','How do you find the median of an even number of values?','Put them in order, then average the two middle values.'),
c('c11','m-area','What is the area of a triangle?',R`$\frac12bh$. The height must be perpendicular (at a right angle) to the base.`),
c('c12','m-area','What are the area and circumference of a circle?',R`Area $\pi r^2$ and circumference $2\pi r$. The radius is half the diameter.`),
c('c13','m-area','What is the area of a trapezoid?',R`$\frac{b_1+b_2}{2}\cdot h$: the average of the two parallel sides times the height.`),
c('c14','m-exp',R`What is $x^a\cdot x^b$? What is $(x^a)^b$?`,R`$x^{a+b}$ and $x^{ab}$. Multiply powers: add. Power of a power: multiply.`),
c('c15','m-exp',R`What do $x^{-2}$ and $x^{1/2}$ mean?`,R`$x^{-2}=\frac{1}{x^2}$ and $x^{1/2}=\sqrt{x}$.`),
c('c16','m-num','GCF or LCM: two lights blink every 6 and 8 seconds. When do they next blink together?','LCM. The least common multiple of 6 and 8 is 24, so in 24 seconds.'),
c('c17','m-num','Is 1 a prime number?','No. A prime has exactly two factors, and 1 has only one. The smallest prime is 2.'),
c('c18','m-complex',R`What are $i^2$, $i^3$, and $i^4$?`,R`$i^2=-1$, $i^3=-i$, and $i^4=1$. Then the pattern repeats.`),
c('c19','m-matrix','When can you multiply two matrices?','When the number of columns in the first equals the number of rows in the second.'),
c('c20','m-vector',R`What is the magnitude (length) of $\langle a,b\rangle$?`,R`$\sqrt{a^2+b^2}$`),
c('c21','m-ineq','When does an inequality sign flip?','When you multiply or divide both sides by a negative number.'),
c('c22','m-ineq',R`Rewrite $|x|>5$ without absolute value.`,R`$x<-5$ or $x>5$. ("Greater than" splits into two parts.)`),
c('c23','m-poly',R`Factor $a^2-b^2$.`,R`$(a-b)(a+b)$, called the difference of squares.`),
c('c24','m-poly',R`Expand $(a+b)^2$.`,R`$a^2+2ab+b^2$. Do not forget the middle term.`),
c('c25','m-quad','What is the quadratic formula?',R`$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$ for $ax^2+bx+c=0$.`),
c('c26','m-quad',R`What does the discriminant $b^2-4ac$ tell you?`,'Positive: two real solutions. Zero: exactly one. Negative: none.'),
c('c27','m-quad',R`Where is the vertex of $y=ax^2+bx+c$?`,R`At $x=-\frac{b}{2a}$. Put that back into the equation to find $y$.`),
c('c28','m-linefn','What is the slope formula?',R`$m=\frac{y_2-y_1}{x_2-x_1}$, or rise over run.`),
c('c29','m-linefn','How do slopes of parallel and perpendicular lines compare?',R`Parallel: equal. Perpendicular: negative reciprocals, such as $2$ and $-\frac12$.`),
c('c30','m-func',R`What does $f(3)$ mean?`,R`Put 3 in place of $x$ in the rule for $f$. It does not mean $f$ times 3.`),
c('c31','m-trans',R`How does $f(x-4)$ move the graph of $f(x)$?`,'4 units to the right. Inside the parentheses, the shift goes opposite to the sign.'),
c('c32','m-explog',R`Rewrite $\log_b a=c$ as an exponent.`,R`$b^c=a$`),
c('c33','m-explog',R`What is $\log x+\log y$?`,R`$\log(xy)$. Subtracting logs gives $\log\frac{x}{y}$.`),
c('c34','m-seq',R`What is the $n$th term of an arithmetic sequence?`,R`$a_n=a_1+(n-1)d$, because it takes $n-1$ steps to get there.`),
c('c35','m-seq',R`What is the $n$th term of a geometric sequence?`,R`$a_n=a_1r^{n-1}$`),
c('c36','m-angle','What do the angles of a triangle add up to? A four-sided shape?',R`$180^\circ$ and $360^\circ$. For $n$ sides: $180(n-2)$ degrees.`),
c('c37','m-pyth','What are the side ratios of a 45-45-90 and a 30-60-90 triangle?',R`$1:1:\sqrt2$ and $1:\sqrt3:2$.`),
c('c38','m-sim','Lengths double. What happens to area? To volume?','Area is multiplied by 4 and volume by 8.'),
c('c39','m-circle','What is the equation of a circle?',R`$(x-h)^2+(y-k)^2=r^2$, with center $(h,k)$ and radius $r$.`),
c('c40','m-coord','What are the midpoint and distance formulas?',R`Midpoint $\left(\frac{x_1+x_2}{2},\frac{y_1+y_2}{2}\right)$. Distance $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.`),
c('c41','m-solid','What are the volumes of a cylinder and a cone?',R`$\pi r^2h$ and $\frac13\pi r^2h$.`),
c('c42','m-trig','What does SOH-CAH-TOA stand for?','Sine = opposite/hypotenuse. Cosine = adjacent/hypotenuse. Tangent = opposite/adjacent.'),
c('c43','m-trigfn',R`What are the amplitude and period of $y=a\sin(bx)$, in degrees?`,R`Amplitude $|a|$ and period $\frac{360^\circ}{b}$ (for positive $b$).`),
c('c44','m-prob','How do you find the probability of "at least one"?','1 minus the probability of none.'),
c('c45','m-count','Permutation or combination: choosing 3 people for one committee?','Combination, because order does not matter.'),
c('c46','m-data','An outlier is added. Which moves more, the mean or the median?','The mean. The median depends only on the middle.'),
c('c47','m-cond','How do you find an expected value?','Multiply each value by its probability, then add.'),
c('c48','e-frag','What does a complete sentence need?','A subject, a main verb, and a finished thought.'),
c('c49','e-runon','Name three correct ways to join two complete sentences.','A period, a semicolon, or a comma plus for, and, nor, but, or, yet, or so.'),
c('c50','e-comma','When does a phrase in the middle of a sentence need two commas?','When you can lift it out and the sentence still works.'),
c('c51','e-comma','Should one comma ever separate a subject from its verb?','No. Either no commas or a pair around extra information.'),
c('c52','e-semi','What must come before a colon?','A complete sentence. A list, example, or explanation follows.'),
c('c53','e-semi','What must be on each side of a semicolon?','A complete sentence. (Semicolons can also separate long list items that contain commas.)'),
c('c54','e-apos','"Its" or "it\'s"?','"It\'s" means "it is" or "it has". "Its" shows ownership.'),
c('c55','e-apos','Where does the apostrophe go for several dogs that own something?',"After the s: the dogs' bowls. For one dog: the dog's bowl."),
c('c56','e-sva','"The list of names (is/are) long." Which one, and why?','"Is". The subject is "list". Ignore the phrase "of names".'),
c('c57','e-pron','How do you choose between "who" and "whom"?','Try "he" or "him". "He" matches "who", and "him" matches "whom".'),
c('c58','e-mod','After an opening phrase and a comma, what must come next?','The person or thing that the phrase describes.'),
c('c59','e-par','What does parallel structure mean?','Items in a list or comparison have the same grammatical form.'),
c('c60','e-concise','All four choices are correct and mean the same thing. Which one do you pick?','Usually the shortest, as long as no needed meaning is lost.'),
c('c61','e-trans','What do you do first on a transition question?','Name the relationship between the two sentences: contrast, cause, example, or sequence.'),
c('c62','e-adddel','What do you ask when deciding whether to add a sentence?','Does it support the one main point of this paragraph?'),
c('c63','r-infer','What makes an inference right?','You can point to the lines that prove it, and it is only a small step from them.'),
c('c64','r-vocab','What is the first step on a vocabulary-in-context question?','Cover the word and put your own word in the blank.'),
c('c65','r-main','What are the two standard traps on main-idea questions?','Too narrow (one detail) and too broad (more than the passage covers).'),
c('c66','r-pair','In what order should you handle paired passages?','Read A and answer its questions, then B and its questions, then the questions about both.'),
c('c67','s-design','Independent or dependent variable: which one do they measure?','Dependent. The independent variable is the one they change.'),
c('c68','s-control','How do you test the effect of one factor?','Compare two trials that differ only in that factor.'),
c('c69','s-know','On the pH scale, what is acidic and what is neutral?','Below 7 is acidic, 7 is neutral, and above 7 is basic.')
];
/* Desmos cards. dz names the Academy lesson that must be finished before the card appears. */
const z = (id, dz, skill, f, b) => ACT.CARDS.push({ id, dz, skill, f, b });
z('c70','d02','m-arith','Desmos: how do you type the square of negative 5?','<kbd>(-5)^2</kbd>, with parentheses. Without them you get -25.');
z('c71','d02','m-exp','Desmos: you typed an exponent, and now you want to add 1 to the whole thing. What do you press first?','The right arrow, to leave the exponent.');
z('c72','d04','m-quad','Desmos: the graph is not on the screen. What should you try?','Zoom out, or type a window under the wrench (Graph Settings). An empty screen does not mean "no answer."');
z('c73','d05','m-systems','Desmos: how do you read the point where two graphs cross?','Click one of the graphs, then click the gray dot where they meet.');
z('c74','d06','m-quad','Desmos: where are the zeros of a graph?','Where the curve meets the x-axis. Click the curve, then the gray dots there.');
z('c75','d07','m-quad','Desmos: a question asks for the greatest value. Which number of the top point is it?','The y-value. The x-value tells you when it happens.');
z('c76','d08','m-rational','Desmos: how can you solve any equation in x without algebra?','Graph the left side and the right side as two <kbd>y=</kbd> lines. The x-value of the crossing point is the solution.');
z('c77','d10','m-func',R`Desmos: how do you test the choices 1, 2, 3, and 4 in one line, if your rule is $f(x)$?`,'<kbd>f([1,2,3,4])</kbd>');
z('c78','d11','m-poly','Desmos: how do you know that two expressions are equivalent?','Their graphs lie exactly on top of each other everywhere.');
z('c79','d12','m-ineq','Desmos: what does a dashed edge on shading mean?','Points on the edge are not included. The sign is < or >.');
z('c80','d14','m-func',R`Desmos: how do you find $f(g(2))$?`,'Type <kbd>f(x)=</kbd> and <kbd>g(x)=</kbd> with their rules, then <kbd>f(g(2))</kbd>.');
z('c81','d15','m-func','Desmos: how do you draw a rule only for x less than 3?','Put the condition in curly braces after it: <kbd>y=x^2{x&lt;3}</kbd>.');
z('c82','d16','m-quad','Desmos: a question has an unknown constant k. What can you use?','A slider. Drag it to see roughly where the answer is, then type the choices for k to check exactly.');
z('c83','d17','m-circle','Desmos: how do you find the center of a circle from its graph?','Click its highest and lowest points. The center is halfway between them, and the radius is half the distance.');
z('c84','d18','m-seq','Desmos: how do you add 5 + 8 + 11 and so on up to 50?','<kbd>total([5,8...50])</kbd>');
z('c85','d19','m-avg','Desmos: how do you find the median of a list?','<kbd>median([</kbd>, the numbers, <kbd>])</kbd>. They do not have to be in order.');
z('c86','d20','m-count','Desmos: groups of 3 from 10 people. What do you type?','<kbd>nCr(10,3)</kbd>. Use nPr only when order matters.');
z('c87','d21','m-num','Desmos: which functions give the greatest common factor and the least common multiple?','<kbd>gcd(a,b)</kbd> and <kbd>lcm(a,b)</kbd>');
z('c88','d22','m-linefn','Desmos: what do you type to fit a line to a table?','<kbd>y_1~mx_1+b</kbd>. Use the wavy sign, not an equals sign.');
z('c89','d23','m-quad','Desmos: how many points do you need to find a quadratic by regression?','Three. A line needs two.');
z('c90','d24','m-trig','Desmos on the ACT: is it in degrees or radians when it opens?','Degrees. To check, type <kbd>sin(30)</kbd>. You should get 0.5.');
z('c91','d24','m-trig','Desmos on the ACT: sec, csc, and cot are turned off. How do you find sec 40°?','<kbd>1/cos(40)</kbd>. Use 1/sin for csc and 1/tan for cot.');
z('c92','d25','m-trigfn','Desmos: a sine graph looks like a straight line. What is wrong?','The window is too narrow. In degrees, set x from 0 to 360.');
z('c93','d26','m-lineq','About how long do you have for each Math question?','About 67 seconds: 50 minutes for 45 questions.');
}
