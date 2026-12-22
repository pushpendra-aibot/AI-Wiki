---
title: "RSI is the Hottest Thing in AI. Real or Ruse? | Medium"
source: "https://medium.com/@ignacio.de.gregorio.noblejas/rsi-is-the-hottest-thing-in-ai-real-or-ruse-359384d189b6"
domain: "medium.com"
clipped: "2026-04-20"
tags: [RSI, AI Trends, Self-Improvement]
status: ingested
---

# RSI is the Hottest Thing in AI. Real or Ruse? | Medium

> **Wiki Note:** The article discusses the concept of Recursive Self Improvement (RSI) in AI, highlighting both its potential and limitations in true AI advancement.
> **Connects to:** Links to AI trends, Andrej Karpathy's autoresearch, OpenAI's models, Minimax M2.7, and reinforcement learning.
> **Action:** Update: openai.md, reinforcement-learning.md | Create: recursive-self-improvement.md, minimax-m2-7.md

---

1

1

1

1

1

·

Top highlight

1

1

1

1

Member-only story

RSI is the Hottest Thing in AI. Real or Ruse?
Are models really improving themselves?
Ignacio de Gregorio
Following
10 min read
·
Mar 22, 2026

829

22

Press enter or click to view image in full size

If you any AI enthusiast about what they are most excited about, the overwhelming answer right now is ‘RSI’, standing for ‘Recursive Self Improvement’.

Or, in plain English: using AIs to improve themselves.

But this super exciting trend could also be hiding model stagnation, as improving ‘what’s on top of models’ seems to have displaced models themselves as the main driver of progress.

So, trillion-dollar idea or ruse? Let’s find out.

Using AIs to Improve AIs

In a recent interview, Andrej Karpathy, one of the biggest voices in the AI industry, said RSI was the hot topic in AI.

And when he’s saying it, it’s because it’s real, at least as a trend.

The idea is simple and best explained by his own viral project: autoresearch. You give an AI agent a training setting and a compute allowance, and let it run overnight to improve training results.

And as Karpathy himself showed, it works. Agents consistently run experiments, try new stuff, and make progress toward lower and lower error rates.

It’s probably the first public demonstration that you can use an AI to improve other AIs.

Press enter or click to view image in full size
Source: Andrej Karpathy

But this project is hardly the only evidence that this is happening.

For example, Shopify’s CEO, Toby Lutke, used this small project to improve performance on a templating engine that had remained untouched for 20 years by 53%.

He acknowledged the solution was probably overfit (the model likely found a solution that is too good to be true), but it shows the potential of having AIs run experiments at scale.

Nonetheless, most frontier models today have had some sort of RSI embedded in their evolution, acknowledged by OpenAI in the release of GPT-5.4 Codex.

But perhaps no better proof that this works is the recent release of Minimax M2.7, one of China’s top AI models, closely matching the benchmark performance of frontier US models.

Press enter or click to view image in full size
Source: Minimax

And what makes this particular release interesting is that Minimax themselves acknowledge that the biggest driver of progress was the model itself.

They present it as “our first model which deeply participated in its own evolution.”

As shown below, the model's harness autonomously collects feedback, builds evaluation sets for internal tasks, and, based on this, continuously iterates on its architecture, skill/MCP implementation, and memory mechanisms to complete tasks more effectively.

By ‘harness’ we mean the system that gathers context, feeds the models with input, manages memory and updates, sets guardrails… It’s basically the entire code ‘scaffold’ that governs the model’s behavior, turning it from a word predictor to a product.

Press enter or click to view image in full size
Source: Minimax

Therefore, if previously it was up to the human team to evaluate and iterate, this improvement loop involves the model’s participation.

In other words, AIs are literally participating in their own improvement loop.

Of course, it doesn’t take a genius to acknowledge where this could take us: a future in which the human bottleneck (i.e., our own limited bandwidth) is eliminated and AIs endlessly improve to the tune of their own predictions.

Besides the plethora of Hollywood movies this entails, this feels eerily similar to how Google DeepMind achieved superhuman performance in chess and Go with its AlphaGo and AlphaZero models; eventually, what took them to that level was ‘self-play’: AIs playing against slightly weaker versions of themselves.

But before you just assume we’re about to get superhuman LLMs, think twice; the difference between having a superhuman chess AI and a superhuman writer, mathematician, or coder is massive; chess is a bounded, clearly delimited game where deciding right or wrong (the signal models use to learn) is relatively simple.

Sadly, the real world is messier and more complicated; determining how each individual action an AI model takes, also known as credit assignment, is incredibly difficult. And without that signal, there’s no progress.

For example, imagine you want to create a superhuman AI writer; how do you evaluate whether paragraph three out of the 40-paragraph essay contributed to superhumanness? You can’t.

And this leads us to my skepticism about all this: have we really cracked RSI, or are we actually stagnating?

This is based on reflections I previously posted on TheWhiteBox, where I explain AI in first principles for those allergic to hype but hungry for knowledge. For investors, executives, and enthusiasts alike.

Join today for free.

Subscribe | TheWhiteBox by Nacho de Gregorio
The newsletter to stay ahead of the curve in AI

thewhitebox.beehiiv.com

Deciding Right from Wrong

As I have explained multiple times, our capacity to push AIs to human or even superhuman levels, or even just to teach them at all, is directly determined by the amount of available data and, perhaps most importantly, the verifiability of the task at hand.

The reason is that AIs can really only learn in two ways: imitation and reinforcement.

In imitation, we show them the data they have to learn and make them imitate it. Here, the more data we have, the better. It’s not surprising that LLMs are the most popular AI model form factor today; natural language is one of the largest corpora of human text available.
In reinforcement, we don’t give them the “thought process” directly; instead, we usually use outcome verification: if we can determine whether the model’s final answer is right or wrong, we reinforce those instances in which the model reached the correct answer.

But tracing back to our superhuman AI writer, do we have a dataset of superhuman writing to imitate? No.

Do we have a way to determine if a given essay is superhumanly written? No.

At best, we can determine whether a writing is good or bad; perhaps there are some writing characteristics that appear in all ‘great’ writing. But even today, we have famous writers who are passionately, almost zealously revered by some while excruciatingly boring to others.

There’s no such thing as universally accepted great writing. And if that’s the case, what makes you think AIs can provide that signal themselves, especially when they were trained to behave like us by imitating what’s basically humanity’s entire writing?

In other words, RSI, AIs using other AIs to evolve, can only be applied today in iterative and completely verifiable experiments; iterative experiments where we can judge right from wrong, so we can have the AIs just throw stuff at a wall and see what sticks.

This is why reinforcement learning is often likened to ‘trial-and-error learning’.

When all those conditions are met, in areas like maths, AIs can very well improve the status quo; they can test stuff at speeds far beyond what humans can, and considerably speed up the rate of progress.

If you care to know what the greatest living mathematician, Terence Tao, thinks of AI and how he uses it, listen to this podcast.

Which leads me to my main conclusion: don’t be fooled.

You are going to see rivers of ink flow from Silicon Valley or Hangzhou (China’s equivalent AI hub), that AI Labs have finally cracked RSI, and that the acceleration is inevitable.

In reality, what we now have is incumbents hiding the real truth: most progress today is coming from the harness, not the models.

In simple terms, for the same model, we are seeing that crafting a better system around it makes a gigantic difference. We’ve seen it with the OpenClaw mania; models with better memory and better tool access can do amazing things, but the same models, without the harness, simply can’t.

Importantly, what we are seeing now is that this harness can be iteratively improved by the models themselves, what Minimax has done, making it the perfect hype narrative to keep the choo-choo hype train going.

But why is this bad?

Let’s be cynical for a moment about the sole existence of a harness: do humans need harnesses to think better? To be clearer, the equivalent of a harness in human terms would be, besides the tools (e.g., a calculator), a set of external-to-your-brain mental models and resources that let you think better about the given task.

For instance, if the task is related to maths, it would be equivalent to getting a book filled with maths knowledge and similar examples, as well as a set of mental algorithms about how to approach the problem given to you just before you tackle the problem.

Instead, our brains are generalizable and adaptable enough that a harness isn't needed at all. We can use tools to be more efficient, like a calculator to work out maths problems faster, but you aren’t using a ‘magical maths-expert helmet’ that automatically makes you better at maths, which is what we are doing with models.

It’s like having a cheat sheet that “guides” you through problems, teaches you how to compress memory, and sets guardrails of what you can or cannot do.

If that existed, wouldn’t that hide the limitations of the human?

Which is to say, if models were truly incredibly smart, human-level intelligent, the harness would be minimal, if not totally unnecessary.

It’s not like humans go, “I need to solve this maths problem, hold on, let me get my ‘magical maths helmet’ first!”

Yes, we can use frameworks and techniques unique to a given science to improve our performance, but we can internalize those learnings. And more importantly, you don’t have additional “brain tools and tricks” specifically for each task; you have one single brain for all tasks, and you have no problem generalizing to thousands of wildly different ones.

Instead, AIs simply “forget” how to do proper maths if you don’t run them in the appropriate harness.

François Chollet, a very equally popular and skeptical researcher, said it best:

One big candidate that explains the huge “jaggedness” or “spikiness” of AI models is that we rely heavily on reinforcement learning to train models on specific tasks, as such a learning technique is known to improve performance on the task at the expense of decreasing performance elsewhere.

If by interacting with AI models you can sometimes feel like you’re talking to a math PhD and a ten-year-old simultaneously, that’s the primary reason.

Don’t get me wrong: I’ll take and celebrate whatever makes AI models better.

But once again, this industry is stretching narratives to a level that feels dishonest and, quite frankly, almost scammy.

I don’t blame them. In the absence of hundreds of billions in revenue required to justify the huge investments AI requires, we cling to highly appealing narratives that keep the train going just a little bit longer.

However, the fact that AI models can improve their own harnesses is not true RSI; it’s a way to scale engineering faster, but by no means a sign that AIs now have all it takes to self-improve to infinity.

The singularity, as people call this event, is not here just because we can run a prompt through an AI 100 times and keep the system that produces the best response.

I myself leaned a bit too much into this excitement in my newsletter yesterday, but the more I think about what this RSI looks like right now, the less impressed I am.

In fact, a more problematic thought emerges once we realize this: Is it really positive that most progress lately is not coming from the AIs? Is it positive that Claude Code, Claude’s harness, generates a bigger edge over other AIs than the underlying model itself, Opus 4.6?

This raises the question of ‘how many legs does this have?’ If most new improvements start at the harness and engineering/product levels, rather than models getting fundamentally better, is this really progress?

When Opus 4.5 and GPT-5.3 dropped last December, it felt like AI had reached a new “intelligence” milestone. But seeing late news and progress with the release of the next models, Opus 4.6 and GPT-5.4, it seems like progress is now primarily driven by ‘what’s done on top of these models’.

To put it more clearly, true AI progress occurs when harnesses are less needed and less important, not more, and what we are starting to see is the blatant opposite.

Nonetheless, if you look at Anthropic and OpenAI’s latest acquisitions, like Promptfoo, Astral, or Bun, these are clearly not AI acquisitions but harness acquisitions: hiring engineers from these companies who have unlocked new capabilities by creating better harnesses on top of AI models.

Despite pure AI progress being when models just generalize without additional support from the harness, not because of it, this is not what’s going on right now.

Celebrating progress without gaslighting

Recursive self-improvement is what many believe truly kickstarts the acceleration. Once AIs can improve AIs, human imagination and time are no longer the bottleneck; the bottleneck is compute.

But in my view, what we have right now is a poor man’s RSI; we have sufficiently smart AIs that are adaptable enough to work well on tasks with the appropriate harness.

This is a matter of celebration. Progress is progress. A win is a win. But we should be paying close attention to newer AI models and seeing whether the harness is becoming more or less important.

Because if the harness becomes the main driver of progress, are we truly progressing at all?

If you enjoyed the article, I share similar thoughts in a more comprehensive and simplified manner on my LinkedIn (don’t worry, no hyperbole there either). As a reminder, you can also subscribe to my newsletter.
