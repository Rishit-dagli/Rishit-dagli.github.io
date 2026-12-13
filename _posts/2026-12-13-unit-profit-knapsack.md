---
title: "No Constant Competitive Ratio exists for Online Unit-Profit Knapsack with a Known Number of Items"
date: 2026-12-13
author:
  name: Jason Zhou and Rishit Dagli
  twitter: rishit_dagli
authors:
  - name: Jason Zhou
    url: https://www.linkedin.com/in/jasonzhou24/
  - name: Rishit Dagli
    url: https://rishitdagli.com/
slides: /assets/unit-profit-knapsack/slides.pdf
excerpt: "We know fourteen items will arrive. The first two each fill half the knapsack. Should we take both, or wait for smaller items that might never arrive?"
tags: [online-algorithms, randomized-algorithms]
---

This semester I took [CSC2421: Online and Other Myopic Algorithms](https://www.cs.toronto.edu/~bor/2421f26/) by [Allan Borodin](https://www.cs.toronto.edu/~bor/). He gave us a list of open problems in online algorithms that he found interesting and our assignment was to solve 2 such open problems. Thanks to Allan for explaining this problem to us.

## AI Use

See [here](#diary-of-interactions) for how AI was used.

## The Problem

Suppose we know that fourteen items will arrive, one at a time. We want to pack as many as possible in a knapsack of capacity one. The first two items each have size $1/2$. Do we take them? If the remaining twelve items each have size one, taking both halves is optimal. If eight items of size $1/8$ arrive later, we could have packed four times as many by waiting.

In *unit-profit knapsack*, every item has value one. If we knew all the sizes in advance, we could take the smallest items first. Online, we must decide whether to accept or reject each item when we learn its size. Once we accept an item, we cannot remove it, and once we reject it, we cannot go back for it.

We know the number of items $n\geq 1$ before the first arrival. An adversary fixes the input $I=(s_1,\ldots,s_n)$ before we draw any random bits. Here $s_t \in [0,1]$ is the size of the $t$th item to arrive. The total size we accept must never exceed one.

Let $A(I)$ be the number of items our algorithm accepts and let $\operatorname{OPT}(I)$ be the maximum number that fit. Can we choose a randomized online algorithm $A$ and a constant $C\geq 1$, independent of $n$ and the item sizes, such that for every input $I$

$$
\mathbb E[A(I)] \geq \frac{\operatorname{OPT}(I)}{C}\,?
$$

The expectation is over the algorithm's random choices. For a fixed $n$, the smallest $C$ for which this holds on every input of length $n$ is the **competitive ratio** $C_n(A)$. We set $C_n(A)=\infty$ if no finite $C$ works. A ratio of two, for example, means we pack at least half the optimum in expectation on every input of that length.

**The answer is no.** Even knowing $n$, the best possible randomized competitive ratio is $\Theta(\log(n+1))$. We'll give an algorithm with competitive ratio less than $\log_2 n+1.45$.

## Three Inputs of Length Fourteen

When we don’t know the number of items in advance, even a randomized algorithm cannot achieve a constant competitive ratio.[^fk97] We started with a lower bound cited in *Online Knapsack Revisited*.[^cjs16] The proof is for *dual bin packing*, where the goal is to pack as many items as possible in a fixed number of bins.[^bfln01] With one bin of capacity one, this is unit-profit knapsack with a known lower bound on the item sizes.

Consider the first three blocks of the construction.[^abfln00] We get two halves, followed by four quarters, followed by eight eighths. Each of these three blocks fills the knapsack. If we stop after any block, taking all the items in the last block is optimal.

When we went through this proof, we realized that knowing just the number of items would let us pack optimally on every input in the construction. The three possible lengths are $2$, $6$, and $14$, so the length tells us which block comes last. For instance, if $n=6$, we can skip the halves and take all four quarters.

So we fill the remaining positions with items of size one. Now every input has fourteen items, and even if we have kept the entire knapsack empty, we can take at most one of the extra items. The same padding idea appears in a lower bound on how many bits of advice an online algorithm needs to pack optimally.[^bfl24]

Let's try a simple algorithm on these inputs. We guess how many items we want to pack, say $h$. Any $h$ items of size at most $1/h$ will fit.

<div class="theorem-box" style="padding: 0.75em; border: 1px solid var(--theorem-border); margin-bottom: 1.5rem;" markdown="1">
Before the first arrival, choose $h$ uniformly at random from the powers of two between $1$ and $n$. Accept the first $h$ items of size at most $1/h$.
</div>

For $n=14$, we choose among $1$, $2$, $4$, and $8$. In the [interactive figure]({{ page.url | absolute_url }}#knapsack-inputs), you can change the guess to see what we pack on each input.

{% include knapsack-inputs.html %}

On $I_2$, guessing one gets us the first half, guessing two gets us both halves, and guessing four gets us all four quarters. If we guess eight, we get nothing. We therefore pack $(1+2+4+0)/4=7/4$ items in expectation, while four items fit offline.

Now compare $I_2$ and $I_3$. As long as we make the same guess on both inputs, we make the same decisions on the first six items. The same holds for any randomized online algorithm if we use the same random bits on both inputs.

## The Lower Bound

Fix $n \geq 2$. In each successive block we double the number of items and halve their size. Block $B_i$ contains $2^i$ items of size $2^{-i}$. The number of items in the first $j$ blocks is

$$
N_j = \sum_{i=1}^j 2^i = 2^{j+1}-2.
$$

Let $m$ be the largest number of complete blocks we can give the algorithm in $n$ arrivals. Solving $N_m \leq n$ for the largest integer $m$ gives

$$
m=\lfloor\log_2(n+2)\rfloor-1.
$$

For each $1\leq j\leq m$, form $I_j$ by taking the first $j$ blocks and appending $n-N_j$ items of size one.

**Offline optimum.** For every $j$ from $1$ to $m$, $\operatorname{OPT}(I_j)=2^j$. All $2^j$ items in $B_j$ fit, and every item in $I_j$ has size at least $2^{-j}$. Thus any $2^j+1$ items would exceed capacity one.

### Common Prefixes

Fix any randomized online algorithm $A$ and run it on $I_m$, the input containing every block. Let $X_i$ count the items it accepts from $B_i$ and let $x_i=\mathbb E[X_i]$. On every run, the items we accept from the blocks have total size at most one. Taking expectations gives

$$
\sum_{i=1}^m 2^{-i}x_i \leq 1. \tag{1}
$$

On the third input in {% include figref.html id="knapsack-inputs" %} our four guesses give $x_1=(1+2)/4=3/4$ halves, $x_2=4/4=1$ quarter, and $x_3=8/4=2$ eighths in expectation. The expected space we use is $x_1/2+x_2/4+x_3/8=7/8$.

We can use these same expected counts on the shorter prefixes. Run $A$ on $I_j$ and $I_m$ with the same random bits. We tell it the same $n$ in both runs, and it sees the same first $N_j$ items. So it makes the same decisions through the end of $B_j$. The expected number it accepts up to that point is $x_1+\cdots+x_j$. Each later item on $I_j$ has size one, so

$$
\mathbb E[A(I_j)]\leq \sum_{i=1}^j x_i+1. \tag{2}
$$

### Averaging Over the Last Block

Write $\rho_j=\mathbb E[A(I_j)]/\operatorname{OPT}(I_j)$ for the fraction of the optimum we pack in expectation on $I_j$. For example, our four guesses gave $\rho_2=(7/4)/4=7/16$.

If $A$ were $C$-competitive on all $m$ inputs, each $\rho_j$ would be at least $1/C$. Their sum would be at least $m/C$. We will show that **the sum is less than three**, however many blocks we use. We use the averaging argument for dual bin packing,[^bfln01] which builds on an earlier argument for online routing.[^aap93]

Consider a run in which we accept one particular quarter. That item contributes $1/4$ of the optimum on $I_2$ and $1/8$ on $I_3$. For $n$ large enough to allow a fourth block, an accepted quarter would also contribute $1/16$ on $I_4$. Even the infinite sum $1/4+1/8+1/16+\cdots$ is only $1/2$, twice the space the quarter occupies.

In general, an item from $B_i$ first appears on $I_i$. Each time we add a block, the optimum doubles, so the contribution of this item halves. Summing over the inputs containing it gives

$$
\sum_{j=i}^m 2^{-j} \lt 2\cdot 2^{-i}.
$$

By (2), adding up the fractions and grouping the terms by the block they came from gives

$$
\begin{aligned}
\sum_{j=1}^m \rho_j
&\leq \sum_{j=1}^m 2^{-j}
       \left(\sum_{i=1}^j x_i+1\right) \\
&= \sum_{i=1}^m x_i \sum_{j=i}^m 2^{-j}
   +\sum_{j=1}^m 2^{-j}.
\end{aligned}
$$

The first term is at most twice the expected space used by the items we accepted from the blocks. By (1), this is at most two. The second term allows for one extra item on each input and sums to $1-2^{-m}$. Thus

$$
\sum_{j=1}^m \rho_j \lt 3.
$$

The average of the $m$ fractions is less than $3/m$. Choose $j$ for which $\rho_j$ is smallest. Then

$$
\mathbb E[A(I_j)] \lt \frac{3}{m}\operatorname{OPT}(I_j).
$$

We chose $j$ from the *expected* counts. The adversary can therefore fix this input before the algorithm tosses its first coin. Since the competitive ratio must hold on $I_j$ as well,

$$
C_n(A) \gt \frac{m}{3}
= \frac{\lfloor\log_2(n+2)\rfloor-1}{3}.
$$

Since $m$ grows logarithmically with $n$, no constant $C$ works for all $n$.

## Guessing How Many Items to Pack

How well does the algorithm we tried on the fourteen items do on an arbitrary input? Let $k=\operatorname{OPT}(I)$. Even if someone told us $k$, guessing $h=k$ could be a poor choice. Consider four items of sizes $0.3$, $0.3$, $0.3$, and $0.1$. All four fit. If we guess four, our cutoff is $1/4$ and we take only the last item. If we guess two, we take the first two.

In fact, if four items fit, guessing two always gets us two items. At most one of the four can be larger than a half.

More generally, fix an optimal packing of $k$ items. For any target $h$, at most $h-1$ of these items have size greater than $1/h$, since $h$ such items would exceed capacity one. At least $k-h+1$ items meet our cutoff. Whenever $h\leq k/2$, we have $k-h+1\geq h$, so we pack $h$ items in any arrival order.

For $k\geq 2$, let $h$ be the largest power of two at most $k/2$. Then $k/4 \lt h \leq k/2$. There are $L=1+\lfloor\log_2 n\rfloor$ powers of two to choose from. This one choice alone contributes

$$
\frac{h}{L} \gt \frac{k}{4L}
$$

to our expected count. If $k=1$, we take the first item whenever we guess one. Thus the competitive ratio is at most $4(1+\lfloor\log_2 n\rfloor)$. This already matches the lower bound up to a constant factor.

Another way to get an $O(\log n)$ ratio is to guess a size class, an idea used in call control.[^abfr94] The *Log* algorithm for dual bin packing chooses a size class uniformly at random.[^bfln01] To use it here, we first round every size below $1/n$ up to $1/n$.[^rounding]

## Choosing Among All the Targets

The proof only counted what we packed for one particular guess. On $I_2$, for instance, we used just the two halves we got when we guessed two. We ignored the four quarters we got when we guessed four.

Suppose we want each successful guess to contribute equally to the expectation. When we guess eight and pack eight items, we get twice as many as when we guess four and pack four. So we should guess eight half as often. This suggests choosing among all $n$ targets with probabilities proportional to $1/h$.

<div class="theorem-box" style="padding: 0.75em; border: 1px solid var(--theorem-border); margin-bottom: 1.5rem;" markdown="1">
Let $H_n=\sum_{i=1}^n 1/i$ be the $n$th harmonic number. Choose $h\in\lbrace 1,\ldots,n\rbrace$ with probability $1/(hH_n)$. Accept the first $h$ items of size at most $1/h$.
</div>

Whenever we pack all $h$ items, that choice contributes $h/(hH_n)=1/H_n$ to the expectation. We can also count what we get when we fall short of $h$.

For each $h\leq k$, at least $k+1-h$ items in the optimal packing meet the cutoff. Thus we pack at least $\min\lbrace h,k+1-h\rbrace$ items when we choose $h$. Weighting these counts by their probabilities gives

$$
H_n\,\mathbb E[A(I)]
\geq \sum_{h=1}^k \min\!\left\{1,\tfrac{k+1}{h}-1\right\}.
$$

For $k=4$, the four terms are $1$, $1$, $5/3-1$, and $5/4-1$. The ones cancel, leaving $5(1/3+1/4)$.

In general, put $a=\lceil k/2\rceil$. For $h\leq a$ we have $k+1-h\geq h$, so the first $a$ terms equal one. If $k$ is odd, append the zero term at $h=k+1=2a$. We now have $a$ more terms, each of the form $(k+1)/h-1$. The $a$ copies of $-1$ cancel the first $a$ ones, leaving

$$
H_n\,\mathbb E[A(I)] \geq (k+1)\sum_{h=a+1}^{2a}\frac1h.
$$

We would like to compare the sum with $\int_a^{2a}dx/x=\ln 2$. Since $1/x$ is decreasing, using the right endpoint of each interval *underestimates* the integral. How much do we lose?

By convexity, the graph of $1/x$ on $[h-1,h]$ lies below the line joining its endpoints. The area under this line is the average of the endpoint heights. Hence

$$
\begin{aligned}
\int_{h-1}^{h}\frac{dx}{x}
&\leq \frac12\left(\frac1{h-1}+\frac1h\right)\\
&=\frac1h\left(1+\frac1{2(h-1)}\right)\\
&\leq \frac{1+1/k}{h},
\end{aligned}
$$

where the last inequality uses $2(h-1)\geq 2a\geq k$. Summing from $h=a+1$ to $2a$ and multiplying by $k$ gives

$$
\begin{aligned}
k\ln 2 &\leq (k+1)\sum_{h=a+1}^{2a}\frac1h\\
&\leq H_n\,\mathbb E[A(I)].
\end{aligned}
$$

Since $k=\operatorname{OPT}(I)$ and $H_n\leq 1+\ln n$, the competitive ratio is

$$
C_n(A)\leq\frac{H_n}{\ln 2} \lt \log_2 n+1.45.
$$

Even when we know $n$, the best fraction of the optimum we can always pack in expectation is of order $1/\log(n+1)$. We still have a gap in the coefficient of $\log_2 n$ in the competitive ratio. Our lower bound gives $1/3$ and our algorithm gives $1$.

## Diary of interactions (in short)
{: #diary-of-interactions}

### For multi-pass online bipartite matching

- We asked LLMs to help us write a precise model of $k$-pass algorithms. We settled on a model in which only a bounded summary is carried between passes.
- An LLM pointed out that unlimited memory between passes turns the question into the advice complexity of online matching. We checked this reduction ourselves and saw that the general question is open.
- We moved to labels that the last pass uses as a ranking. With LLM agents we tested candidate rules by exhaustive search on small instances before trying to prove anything.
- We asked separate agents to check each proof. The checks found gaps in wording, and while rereading the baseline we found a false identity in one step of a published proof.
- In the history model, ChatGPT gave the counting rule and adversaries for two and three passes. It also proposed a finite LP characterization and later withdrew it. Claude guessed $2/3$ for three passes, which contradicts the guarantee of the counting rule. We checked the counting rule and the adversaries ourselves before using them.
- We could not show that our four-pass rule was optimal and decided to change problems.
{: style="padding-inline-start: 1.5em; break-inside: avoid;"}

### For online unit-profit knapsack

- We started with the lower bound using two halves, four quarters, eight eighths, and so on.
- We asked an LLM if anyone had done this already. It found a good starting point in the proof of&nbsp;[[BFLN01]](#fn:bfln01).
- We went back to their proof to see where knowing $n$ mattered. In their construction the number of items would tell us which block came last. That is why we put size-one items at the end of ours.
- We wanted to check that the adversary never sees the coin tosses. We wrote down the expected count from each block first and then picked the bad input from those numbers.
- For the algorithm the LLM suggested guessing how many items to pack.
- We tried it with $\operatorname{OPT}$ equal to four. If we guess four, we might pass on a half that belongs in the optimum. If we guess two, at most one of the four is too big.
- The same argument works if we round half of $\operatorname{OPT}$ down to a power of two. Picking the power of two at random gave $O(\log n)$.
- We checked the example with 14 items again. When we guess eight and no eighths come, we get zero, since even the padding is too big.
- For a smaller constant the LLM suggested allowing every target $h$ with weight $1/h$. Its first proof used a convexity inequality in the wrong direction. An independent check caught the error, and we replaced the step with a trapezoid bound.
{: style="padding-inline-start: 1.5em; break-inside: avoid;"}

{% include bibtex.html key="zhoudagli2026knapsack" %}

## References

[^fk97]: Ulrich Faigle and Walter Kern. [Packing a Bin Online to Maximize the Total Number of Items](https://doi.org/10.1007/978-3-642-60744-8_12). *Operations Research Proceedings 1996*, 1997.

[^cjs16]: Marek Cygan, Łukasz Jeż, and Jiří Sgall. [Online Knapsack Revisited](https://doi.org/10.1007/s00224-014-9566-4). *Theory of Computing Systems*, 2016.

[^bfln01]: Joan Boyar, Lene M. Favrholdt, Kim S. Larsen, and Morten N. Nielsen. [The Competitive Ratio for On-Line Dual Bin Packing with Restricted Input Sequences](https://imada.sdu.dk/u/kslarsen/Papers/Resources/BFLN01j/paper.pdf#page=7). *Nordic Journal of Computing*, 2001.

[^abfln00]: Yossi Azar, Joan Boyar, Lene M. Favrholdt, Kim S. Larsen, and Morten N. Nielsen. [Fair versus Unrestricted Bin Packing](https://doi.org/10.1007/3-540-44985-x_18). *SWAT*, 2000.

[^bfl24]: Joan Boyar, Lene M. Favrholdt, and Kim S. Larsen. [Online Unit Profit Knapsack with Predictions](https://doi.org/10.1007/s00453-024-01239-y). *Algorithmica*, 2024.

[^aap93]: Baruch Awerbuch, Yossi Azar, and Serge Plotkin. [Throughput-Competitive On-Line Routing](https://doi.org/10.1109/SFCS.1993.366884). *FOCS*, 1993.

[^abfr94]: Baruch Awerbuch, Yair Bartal, Amos Fiat, and Adi Rosén. [Competitive Non-Preemptive Call Control](https://dl.acm.org/doi/10.5555/314464.314510). *SODA*, 1994. [PostScript](https://www.cs.huji.ac.il/~yair/pubs/ABFR-call-control.ps).

[^rounding]: For $n\geq 2$, we can now apply *Log* with minimum size $1/n$. In an optimal packing for the original input, all the items we rounded still fit together, since there are at most $n$ of them. The remaining items also fit together. Taking the larger group shows that rounding costs at most a factor of two.
