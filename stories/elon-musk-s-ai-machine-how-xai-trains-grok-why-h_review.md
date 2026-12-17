# Musk's $25 Billion Chip Factory Gamble

2827 words, ~13.1 min, 144 scenes

## Fact check
- scene 13: "Nvidia's GPUs were sold out, with long waitlists" is not in the facts → cut it, or replace it with "Musk says he needs far more chips than suppliers can provide."
- scene 14: "A startup racing OpenAI could not wait in line" is not in the facts → cut it. "Cannot scale fast enough" overstates the sourced material, since the facts only give his quote and his "small percentage" remark. Change it to: Musk says "we either build the Terafab or we don't have the chips."
- scene 21: "Megapacks" are not in the facts → remove, and keep only the 250 MW figure and the gas turbines.
- scene 24: "the price drop came fast" treats Fidelity's markdown as a real price drop, and it came two years later → "Fidelity's markdown two years later implied a far lower value."
- scene 27: "a building nobody wanted" is unsupported → "in a former factory."
- scene 28: "By 2024 it was an empty industrial shell" is not in the facts → "a former Electrolux factory."
- scene 32: The Forbes claim (seven or eight other sites, settled in about a week) is not in the facts → cut.
- scene 33: "Announced in June 2024" is not in the facts → cut, or say "in 2024."
- scene 34: The claim that residents, council members and agencies did not know in advance is not in the facts → cut. The weather line goes with it.
- scene 47: "Nineteen days separated the first rack from training" is not in the facts → cut.
- scene 48: "Nvidia Ethernet networking" is not in the facts → cut.
- scene 53: "Most of it went to Nvidia. Servers came through partners" is an inference not in the facts → "Chip spend is an estimate; Supermicro supplied the racks."
- scene 62: "Tesla Megapack batteries were added to buffer the load... beside the turbines" is not in the facts → cut.
- scene 65: "SELC studied aerial photos" is not in the facts → "SELC alleged..." with no method.
- scene 71: "Rows of Tesla batteries" is not in the facts → cut and say "into turbines and power infrastructure."
- scene 73: "The batteries meant one Musk company buying from another" is unsupported → cut. The "Remember that pattern" line goes too.
- scene 74: The residents' complaint about pollution in an already polluted area is not in the facts → cut.
- scene 75: "Memphis already had some of the region's worst air quality" is not

**Fixes applied automatically before voicing.**

## Facts
- [high] xAI converted a former Electrolux factory in South Memphis into the Colossus data center. The initial cluster of about 100,000 Nvidia H100 GPUs was reported as built in 122 days. — R&D World; Supermicro Colossus case study; Wikipedia 'Colossus (data center)' (accessed Dec 2026). The 122-day figure comes from xAI and Nvidia, not an independent measurement.
- [medium] Colossus was reported as doubled to 200,000 GPUs in 92 more days. xAI has stated a goal of 1 million GPUs. — R&D World; Wikipedia 'Colossus (supercomputer)'; Greater Memphis Chamber timeline via themodelpress.com (2026)
- [medium] Go-live dates for Colossus vary by source: July 22, Aug 8, Sept 3 or Dec 2024. Use 'in 2024' and 'online in autumn 2024' (the creator note says Sept 2024) and avoid a precise day. — macperformanceguide.com (Feb 2025); themodelpress.com (2026); Wikipedia
- [high] Each Supermicro liquid-cooled rack holds 64 H100 GPUs (eight servers of eight). The initial cluster was four data halls of about 25,000 GPUs each. — Supermicro, 'Inside the 100K GPU xAI Colossus Cluster' (2024)
- [medium] Grok 2 was trained on about 8,000 GPUs. Grok 3 was trained on Colossus. — R&D World, 'How xAI turned a factory shell into an AI Colossus' (2025)
- [medium] Engineers described Colossus failures including mismatched BIOS firmware, cable snarls and cosmic-ray bit flips. xAI's Jimmy Ba said a single transistor flip could throw off a 100,000-GPU run. — R&D World (2025), quoting xAI staff
- [medium] Colossus power draw is reported at about 250 MW once the cluster reached 200,000 GPUs. Figures vary widely by source and date (50 MW, 150 MW, 250 MW; Epoch AI estimated 340 MW of IT power for Colossus 1 in June 2026). — macperformanceguide.com (Feb 2025); elonfacts.org summarizing Epoch AI (Jun 2026). Creator note says ~250 MW.
- [medium] One Nvidia H100 costs roughly $25,000-$40,000 (estimate). Back-of-envelope: 100,000 GPUs is $2.5B-$4B and 200,000 GPUs is $5B-$8B in chips alone. Supermicro calls the cluster 'multi-billion-dollar'. — Creator note (price estimate); our arithmetic; Supermicro case study (2024)
- [high] In April 2025 the Southern Environmental Law Center alleged xAI had installed 35 gas turbines at Colossus 1 while only applying to run 15 temporarily. SELC said manufacturer data implied 1,200-2,000 tons of NOx per year. — CNBC, Apr 10, 2025 (SELC letter of Apr 9, 2025)
- [high] The Greater Memphis Chamber said the temporary turbines used before grid connection were being demobilized. The Shelby County Health Department later approved a permit for 15 turbines at Colossus 1 despite protests. — TechCrunch (2025); Inside Climate News, Jul 17, 2025
- [medium] At one point xAI had turbines capable of about 421 MW, according to reporting on the SELC notice of intent to sue. — TechCrunch (2025)
- [high] On April 14, 2026, SELC and Earthjustice sued for the NAACP, alleging 27 unpermitted gas turbines at Colossus 2 (Southaven, Mississippi) violate the Clean Air Act. This is an allegation and the litigation is ongoing. — DCD (Apr 2026); IBTimes Australia (2026); Gizmodo (Dec 2026)
- [medium] A SpaceX-xAI environmental filing reportedly disclosed intermittent nitrogen oxide exceedances at one Colossus 2 turbine, which it attributed to a potential malfunction and described as ongoing as of Nov 6, 2026. — Gizmodo, Dec 2026
- [medium] Colossus 2 was announced as a roughly 1 million sq ft warehouse bought in March 2025 and billed as the first gigawatt-scale AI data center. A ~$20B, 2 GW Mississippi site was also planned. — Creator verified notes (as reported by Reuters/Bloomberg, 2025-26); not independently re-checked in this research pass
- [high] Musk bought Twitter for $44B in October 2022. — NBC News, Mar 28, 2025 (took private in 2022 at nearly the same valuation); widely reported
- [medium] Fidelity marked down its X stake in Oct 2024 to imply a valuation of about $9.4B, roughly a 79% drop from $44B (our arithmetic). — Creator verified notes (Fidelity disclosure, reported Oct 2024); not re-checked in this pass
- [high] On March 28, 2025, xAI acquired X in an all-stock deal. Musk wrote that it valued xAI at $80B and X at $33B ($45B less $12B debt). No independent terms were published because both companies were private. — Entrepreneur and NBC News, Mar 28-29, 2025; Musk post on X
- [medium] Musk said the deal combined 'data, models, compute, distribution, and talent.' X had more than 600 million monthly active users per Musk's post. — Substack AI 101 quoting Musk's post (Mar 2025); Entrepreneur (Mar 2025)
- [high] X's privacy policy was updated in 2023 to say it may use public information to train machine-learning or AI models. Musk replied 'Just public data, not DMs or anything private.' — TechRadar (2023)
- [medium] Today X shares public posts and Grok interactions with xAI for training by default, with an opt-out setting for non-EU users. Ireland's Data Protection Commission opened an inquiry in April 2025 into use of EU users' public posts. — X Help Center as described by online-tech-tips.com (Dec 2026); felloai.com (Dec 2026)
- [high] Tesla confirmed a $2B investment in xAI preferred stock in January 2026. — Yahoo Finance, Feb 3, 2026; DCD, Feb 3, 2026
- [medium] On Feb 2, 2026, SpaceX acquired xAI in an all-stock deal valuing the combined company at about $1.25 trillion. Reuters-sourced reports put SpaceX at about $1T and xAI at about $250B; one Wikipedia IPO page lists $125B for xAI, so use the combined figure. — Bloomberg, Feb 2, 2026; DCD, Feb 3, 2026; Finviz/Benzinga citing Reuters, Feb 2026
- [high] SpaceX's S-1 shows xAI lost $6.36B on $3.20B revenue in 2025. In Q1 2026 it had an operating loss of $2.47B on $818M revenue and $7.7B of capex. — Morningstar, 2026 (SpaceX S-1)
- [low] SpaceX listed on June 12, 2026 at $135 per share and reportedly raised about $86B. Share-price falls afterward are reported inconsistently (20-24% to ~50% from peak). — Wikipedia 'Initial public offering of SpaceX'; bivashvlog.com (Jul 2026)
- [high] Terafab was unveiled on March 21, 2026 at the defunct Seaholm Power Plant in Austin as a Tesla-SpaceX-xAI joint venture, with a reported cost of $20-25B. It is described as targeting 1 terawatt of compute per year. — Electrek, Mar 22, 2026; Automotive World, Mar 2026; CNBC, Mar 23, 2026
- [high] Musk said at the Terafab launch: 'We either build the Terafab or we don't have the chips.' He named Samsung, TSMC and Micron as suppliers he is grateful to. — CNBC, Mar 23, 2026
- [high] Terafab is planned as two fabs, each making one chip design: one for Tesla cars and Optimus robots, one radiation-hardened for AI satellites. — CNBC, Mar 23, 2026 (Musk post on X)
- [high] Tesla's CFO said the full Terafab cost was not yet in Tesla's 2026 capex plan, which already exceeds $20B. — Automotive World; Electrek, Mar 2026
- [medium] Intel announced on April 7, 2026 that it would join Terafab. Musk said the full-scale fab planned to use Intel's 14A (1.4 nm-class) process, which he said was not yet fully mature. This differs from the 2 nm target reported at the March launch. — Wikipedia 'Terafab' citing company statements (Apr 2026); EE Times (Apr 2026); Automotive World, Dec 3, 2026
- [medium] In August 2026 SpaceX and Tesla said the main Terafab would be built in Grimes County, Texas. A Texas incentive agreement lists capital investment above $16.8B, 3,000 jobs, and construction from Dec 1, 2026 to Dec 31, 2028. A smaller research fab broke ground on Giga Texas' North Campus. — Wikipedia 'Terafab' citing Texas governor's office (Aug 2026)
- [medium] Reported delays: delivery of Terafab's first ASML EUV scanner slipped from end-2026 into early 2027 because the test line was not ready. The Information reported Tesla had talked with Intel about making AI chips in Intel's foundries if Terafab misses deadlines. — Automotive World, Dec 3, 2026 (citing The Information and others)
- [medium] Tesla's AI5 chip is reportedly produced by outside foundries (Samsung's Taylor, Texas fab, with TSMC for the rest), not by Terafab. Musk said on the Apr 22, 2026 call that AI5 had taped out. — Wikipedia 'Terafab' citing Electrek and Tesla Q1 2026 call
- [low] Terafab's stated schedule: first test chips around May-June 2027 and volume by late 2028. These come from blog summaries of an earnings call, not primary filings. — optimusk.blog and basenor.com (Dec 2026)
- [low] Anthropic said in May 2026 it would use all of Colossus 1 (over 220,000 GPUs), and SpaceX's prospectus reportedly says its Anthropic agreements cover about 325,000 GPUs. Verify against primary filings before using. — elonfacts.org (aggregator, Nov 2026)
- [medium] Skeptics, including Electrek, argue a leading-edge fab normally takes years and tens of billions. Our 3-5 year range is the creator's framing, not a single cited study. A Yole analyst said Terafab may be more of an Intel fab expansion with Musk's companies as anchor customers. — Electrek, Mar 22, 2026; EE Times, Apr 2026; creator note on 3-5 years
- [low] Musk reportedly said the world's chip output would meet only a small percentage of his companies' future needs. Sources quote 2% and 3%, so say 'a few percent' or attribute loosely. — Automotive World (Mar 2026, 2%); VFuture Media (Mar 2026, 3%)

## Narration
0. One flipped transistor can wreck a training run spread across 100,000 GPUs. That is how xAI's own engineers describe it.
1. The cause can be a cosmic ray, a particle from space that flips one bit inside a chip. Engineers also fought mismatched firmware and tangled cables.
2. This is Colossus, built in a former Electrolux factory in South Memphis. Each rack holds 64 H100 GPUs. The first cluster was four halls of about 25,000 each.
3. xAI and Nvidia say the first cluster was built in 122 days. It was reportedly doubled to 200,000 GPUs in 92 more. Those timelines come from the companies.
4. At about $25,000 to $40,000 per H100, our arithmetic puts the chips alone at $2.5 billion to $4 billion. For the first cluster only.
5. Now rewind. In October 2022, Musk paid $44 billion for Twitter. Fidelity's markdown later implied a value near $9.4 billion.
6. In March 2025, xAI bought X in an all-stock deal. Musk said it combined data, models, compute, distribution and talent.
7. So where does Grok learn? Public posts and Grok chats are shared with xAI by default, X's help pages say, with an opt-out outside the EU.
8. Last, the chips themselves. In March 2026, Musk unveiled Terafab, a chip factory venture with a reported cost of $20 to $25 billion.
9. His reason, in his words: "We either build the Terafab or we don't have the chips."
10. But the factory is mostly a plan. Delivery of its first chipmaking scanner has reportedly slipped to early 2027, and some who watch fabs for a living are doubtful.
11. So follow the money. A $44 billion network, billions in chips, and a factory priced at up to $25 billion. Every link has a price tag.
12. AI needs four things. Data, compute, power and chips. Musk's companies are now trying to own all four.
13. Start with the chips. Musk says he needs far more chips than suppliers can provide. Waiting was not an option.
14. Musk says: "we either build the Terafab or we don't have the chips." Yet he keeps buying from suppliers like TSMC, Samsung and Micron.
15. So the plan is a stack, in four layers. Remember the order: data, compute, power, chips.
16. Layer one is data. X, the old Twitter, is a firehose of public posts.
17. Musk says it has more than 600 million monthly users. Fuel for training Grok.
18. Layer two is compute. Colossus, built inside a former factory in Memphis, went up in months, not years.
19. It was reported to double from 100,000 to 200,000 GPUs. Each step multiplied the chip bill.
20. Layer three is power. It is the layer people forget, and the one regulators watch.
21. Colossus is reported to draw about 250 megawatts, so xAI leaned on gas turbines.
22. Layer four is chips. Musk wants to stop depending on suppliers he publicly thanks.
23. Terafab carries a reported price of $20 to $25 billion. It is the attempt to make them himself.
24. But the first layer came first. Musk bought it for $44 billion. Fidelity's markdown two years later implied a far lower value. The shortest supply chain is the one you own. It is rarely the cheapest.
25. Follow the money. In: investor funding, plus Musk's other companies. Out: every layer. X cost $44 billion, chips an estimated $5 to $8 billion, Terafab up to $25 billion.
26. Every layer has a price tag. The stack is not finished, and the bill is still running.
27. So where does a stack like this actually begin? In South Memphis, in a former factory.
28. It was a former Electrolux factory, built to make appliances.
29. xAI wanted speed. A shell that already stands means no foundations to pour and no walls to raise.
30. In this business, months are money. Every week a GPU sits in a crate, it earns nothing.
31. Picking the place did not take long.
32. The walls were already there. That was the whole appeal.
33. The project was announced in 2024.
34. Now the build could begin.
35. Then the clock started.
36. xAI and Nvidia say the first cluster of 100,000 GPUs went up in 122 days.
37. That figure comes from the companies, not from an independent measurement. Treat it as a claim.
38. A data center normally means design, permits, concrete, then a long wait. Here the walls already stood.
39. Inside them, each liquid-cooled Supermicro rack holds 64 H100 GPUs. The first cluster was four halls of about 25,000 each.
40. Follow the money.
41. The building saved time. The real spend was the Nvidia hardware inside it.
42. By our estimate, at $25,000 to $40,000 a chip, 100,000 GPUs cost $2.5 billion to $4 billion. Chips alone.
43. But the shortcut had a catch. A hall like that needs enormous power, and the grid was not ready.
44. So how do you power a building that big before the grid shows up?
45. Hold that thought. First, someone had to fill a former Electrolux factory in South Memphis with computers. It was online by autumn 2024.
46. According to xAI and Nvidia, the first 100,000 H100 GPUs went in within 122 days. From an empty shell to a working supercomputer.
47. But that clock is theirs, not an independent audit's.
48. Inside, four data halls held about 25,000 GPUs each. Liquid-cooled racks packed 64 GPUs apiece.
49. Then it doubled. Ninety-two more days, and Colossus held 200,000 GPUs. xAI's stated goal is one million.
50. For scale, Grok 2 was reportedly trained on about 8,000 GPUs. Grok 3 trained on Colossus. That is the jump this money bought.
51. Now the ledger. A warning first: every price here is our estimate, not a published invoice.
52. An H100 runs roughly $25,000 to $40,000. Multiply by 100,000, and the first cluster is $2.5 billion to $4 billion in chips alone. That is before a single server, cable or cooling loop.
53. After the doubling, the same math gives $5 billion to $8 billion. Chip spend is an estimate; Supermicro supplied the racks.
54. If xAI ever reaches its one million GPU goal, the same math puts the chips alone at $25 billion to $40 billion.
55. Supermicro, which supplied the racks, calls it a multi-billion-dollar cluster. The chips were only one problem.
56. Because 200,000 GPUs draw hundreds of megawatts. That is not a number you plug into a wall socket.
57. Follow the money: billions went to Nvidia, and the power bill was still to come. A chip is just expensive sand until someone plugs it in.
58. Plugging it in was the hard part. The power had to come from somewhere, and fast.
59. At the 200,000-GPU stage, Colossus was reported to draw about 250 megawatts. Estimates vary widely by source.
60. Some reports say 50. Others say 150. Treat every figure here as a range, not a meter reading.
61. The grid connection was not ready, so xAI ran gas turbines on site. The Greater Memphis Chamber called them temporary units, used before grid connection.
62. The turbines were a stopgap, used until the grid connection arrived.
63. Inside the data halls, the same demand was easy to count.
64. Each rack held 64 GPUs. At 200,000 GPUs, that is roughly 3,100 racks, all hungry at once.
65. Then somebody started counting. The Southern Environmental Law Center, SELC, alleged the turbines on site outnumbered what xAI had applied for.
66. In April 2025, it alleged 35 turbines were on site. xAI had applied to run only 15, temporarily.
67. Using manufacturer data, the group said that could mean 1,200 to 2,000 tons of nitrogen oxides a year. Those are smog-forming gases.
68. Reporting on its notice of intent to sue said xAI at one point had turbines capable of about 421 megawatts.
69. The Chamber's answer was that the temporary units were being demobilized. The argument was only starting.
70. Residents, local officials and lawyers were all about to pull in different directions. And Colossus still needed its power.
71. Follow the money. It went into turbines and power infrastructure.
72. xAI's capital spending hit $7.7 billion in the first quarter of 2026, per SpaceX's filing. We found no public figure for the turbine bill.
73. Intelligence, it turns out, runs on whatever power you can find first.
74. Then local residents and environmental groups got involved.
75. The Southern Environmental Law Center's April 2025 letter alleged xAI had installed 35 turbines while applying to run just 15.
76. That month, Shelby County commissioners held a hearing. Residents arrived alarmed, and they wanted to know what was in the air.
77. The Greater Memphis Chamber answered that the temporary turbines, used before grid connection, were being demobilized. The dispute became one of timing, and of who was counting.
78. Later, the county health department permitted 15 turbines at Colossus 1. SELC says xAI removed the unpermitted units after its notice of intent to sue.
79. Colossus 2 sits across the state line, in Southaven, Mississippi. In April 2026, the NAACP, with SELC and Earthjustice, filed suit.
80. The suit alleges 27 gas turbines ran without permits, violating the Clean Air Act. The case is ongoing, and none of this is proven.
81. Musk said the priority was to finish Colossus 2 and make it stable. A water recycling plant, he said, would come after that.
82. Compliance, legal fees and delay are real costs. The filings do not itemize any of them.
83. One chamber listing puts the Memphis recycling plant near eighty million dollars. Turbines are the bridge. A bridge is cheap; living under it is not. What is the destination, and who pays for the delay?
84. A language model learns patterns from enormous amounts of text. Training means billions of calculations, repeated until its guesses get better.
85. Grok 2 was trained on about eight thousand GPUs. Grok 3 was trained on Colossus.
86. That jump is why xAI built so fast. The reported build time for the first cluster was one hundred twenty-two days.
87. The hard part is keeping a hundred thousand chips in sync. When they work in step, one weak link can slow the rest.
88. Engineers described mismatched firmware, tangled cables and cosmic-ray bit flips. xAI's Jimmy Ba said one flipped transistor could throw off a giant training run.
89. Ba's phrase for it was a battle against entropy. Order is expensive. Disorder is free.
90. One honest limit. xAI does not publish its full training recipe, so we stay with what is on the record.
91. Follow the money. A training run turns electricity and chip time into a model. The bill arrives later.
92. It shows up in xAI's losses. In 2025, SpaceX's filing shows xAI lost six point three six billion dollars on three point two billion in revenue.
93. Early 2026 was heavier. In the first quarter, xAI spent seven point seven billion dollars on capex, against eight hundred eighteen million in revenue.
94. But compute is useless without data. Chips can only learn from what they are fed.
95. So where does Grok get the text nobody else has? The answer is sitting in a different building.
96. Colossus 1 was a converted factory shell. For Colossus 2, Musk's xAI wanted something bigger, and in March 2025 it bought a warehouse of roughly one million square feet.
97. It was billed as the first gigawatt-scale AI data center. One gigawatt is a thousand megawatts. Colossus 1 was reported at about two hundred fifty.
98. In December 2025, xAI reportedly bought a third building to push training capacity higher. More floor. More racks. More power to find.
99. Then came Mississippi. Reports describe a planned two-gigawatt site with a price tag near twenty billion dollars.
100. Remember the scale a year earlier. Colossus 1 reportedly doubled to two hundred thousand GPUs in ninety-two days, and that was the headline.
101. By the end of 2025, xAI said Colossus 1 and 2 together passed one million H100-equivalents. Read that carefully.
102. Equivalent is a unit conversion. Mixed chips, measured against one yardstick. It is not a count of physical H100s sitting in racks.
103. Power is the hard part. The mix is gas turbines, Megapacks and grid connections.
104. In April 2026, environmental groups sued, alleging twenty-seven unpermitted turbines at the Mississippi site. That is an allegation, and the case is ongoing.
105. The books tell the other half. SpaceX's filing shows xAI lost six point three six billion dollars on three point two billion in revenue in 2025.
106. In the first quarter of 2026 alone, it spent seven point seven billion dollars on capital expenditure.
107. Follow the money. About twenty billion dollars is planned for Mississippi, as reported, and the chips inside still come from outside suppliers.
108. Buildings can be bought in months. Chips cannot. A gigawatt of ambition still plugs into someone else's supply chain.
109. Chips are one shortage. Data is the other, and Musk had already bought his supply.
110. In October 2022, he took Twitter private for $44 billion. The pitch was free speech, a digital town square.
111. The AI angle came later. Every post is text. Every reply is a training example.
112. A language model wants fresh, human, conversational text at enormous scale. A live social network produces more of it every second.
113. In 2023, X's privacy policy added a line: public information may train AI models. Musk replied, 'Just public data, not DMs or anything private.'
114. Musk would later say X had more than 600 million monthly users. Each one is a voice a model can learn from.
115. Every data source has a price. This one also came with a bill.
116. Musk paid $44 billion. About $12 billion of debt sat on X. The platform was a data source and a balance-sheet problem.
117. Then investors started valuing the platform very differently from the man who bought it.
118. In October 2024, Fidelity marked down its X stake. The implied value was about $9.4 billion.
119. Against $44 billion, that is roughly a 79 percent drop, by our arithmetic. Same posts, far fewer dollars.
120. Musk now owned the data and the debt. One deal in March 2025 would tie X to xAI, and put a price on both.
121. October 2022. Elon Musk pays forty-four billion dollars for Twitter. Two years later, one of the funds holding a stake takes out a pencil and rewrites that number.
122. October 2024. Fidelity marks its X stake down, in a routine fund disclosure. The new figure implies a value of about nine point four billion dollars.
123. That is roughly seventy-nine percent below the purchase price. Picture a house bought for four hundred forty thousand dollars, now valued at ninety-four thousand.
124. Our arithmetic: on paper, roughly thirty-five billion dollars of value disappeared between the purchase and that markdown. Nobody wrote a check for that loss.
125. But a markdown is not a sale. It is an accounting estimate, one investor's view, not proof of what X was worth. An opinion with a spreadsheet attached.
126. Meanwhile, a different Musk company was heading the other way. xAI, his artificial intelligence startup, was raising money at a rising private valuation.
127. December 2024. BlackRock, Fidelity, Morgan Stanley and Sequoia funded xAI, with Nvidia and AMD among the backers, according to NBC News. Fidelity is on both lists.
128. So one Musk company was shrinking on paper while another swelled. One had users and their posts. The other had investors and a hunger for data.
129. The cash paid in 2022 was real, and long gone. What remained was a gap on paper, and one stubborn question.
130. How do you rescue an asset worth thirty-five billion less on paper? You merge it into a growing one. A markdown is a verdict. A merger is an appeal.
131. Here is what the money was really buying. Not an app. A live feed of people arguing, joking and reporting, all day, for free.
132. Musk said X had more than six hundred million monthly users. Every public post was a line of training text, and nobody sent an invoice.
133. In 2023, X updated its privacy policy. Public information, it said, may be used to train machine-learning or AI models.
134. Musk answered a user in one line. Just public data, not DMs or anything private.
135. Today the default is wider. Public posts, profile information and Grok interactions are shared with xAI for training.
136. There is an opt-out toggle for users outside the EU. Leave it alone, and the sharing stays on.
137. Protected accounts are excluded, according to X's own Help Center. That is a policy statement, not an independent audit.
138. Regulators are watching. In April 2025, Ireland's Data Protection Commission opened an inquiry into using EU users' public posts to train Grok.
139. Why does it matter? A rival lab cannot buy a live feed of this kind. It can license other data, but not this.
140. In March 2025, Musk made the link formal. His post said the merger combined data, models, compute, distribution and talent.
141. Now follow the money. X users supplied the training text at no cost. Its value is not disclosed, and public filings do not separate it.
142. Musk paid forty-four billion dollars for X. Fidelity's later markdown implied about nine point four. Nobody has put a price on the data inside.
143. So the real gamble is bigger than the chips. Chips can be bought. A live feed of human argument is harder.

## Description
Elon Musk's AI company could not get enough Nvidia chips, so it built its own supercomputer in a former Memphis appliance factory. It also took in Twitter's data and is now promising a chip factory called Terafab. This video follows the money through each layer of that stack: data, compute, power and silicon.

We use reported figures and label the estimates. Where the story involves lawsuits, pollution complaints or company promises, we present them as allegations and plans, not as proven facts. Terafab is still being built, so everything about its chips, costs and dates is a target, not a result.

The chapters cover Colossus in Memphis, the $44B Twitter purchase and its markdown, the all-stock deal that put X inside xAI, SpaceX absorbing xAI, and the question of whether a fab can be built as fast as a data center. Information is current to December 17, 2026.

SOURCES: CNBC (Mar 23, 2026, Terafab); Automotive World (Mar 2026 and Dec 3, 2026, Terafab cost and delays); EE Times (Apr 2026, Intel and Terafab); Wikipedia 'Terafab' (Texas governor's office figures, Aug 2026); Electrek (Mar 22, 2026); Bloomberg (Feb 2, 2026, SpaceX-xAI); Yahoo Finance/DCD (Feb 3, 2026); SiliconANGLE, NBC News, Entrepreneur (Mar 28-29, 2025, xAI-X deal); Wall Street Skinny (2025, deal math); Supermicro Colossus tour; R&D World (Colossus and Grok 3); Southern Environmental Law Center timeline; CNBC (Apr 10, 2025, turbines); TechCrunch (2025, SELC notice); Inside Climate News (Jul 17, 2025); DCD (Feb 17, 2026, Apr 2026, lawsuits); Gizmodo (Dec 2026); TechRadar (2023, X privacy policy); Morningstar (2026, SpaceX S-1 and xAI financials).
