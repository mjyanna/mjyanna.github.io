---
layout: profile
permalink: /
title: "Jiayu Ma"
description: "Jiayu Ma studies computational law at Tsinghua University. Her research focuses on large language models in legal settings, post-training, and AI agents."
redirect_from:
  - /about/
  - /about.html
---

<div class="mast">
  <div class="palette-bar">
    <button type="button" class="palette-control" id="profile-theme" aria-label="Switch color theme" hidden>
      <span class="icon" aria-hidden="true">&#xf53f;</span>
    </button>
  </div>
</div>
<main class="profile-home" id="home">
<aside class="profile-card identity">
  <img src="{{ '/images/profile.png' | relative_url }}" alt="Jiayu Ma">
  <h1>Jiayu Ma</h1>
  <p>Master’s Student<br>Tsinghua University</p>
  <div class="contacts">
    <a href="mailto:{{ site.author.email }}" aria-label="Email Jiayu Ma" title="Email"><i class="icon mail" aria-hidden="true"></i></a>
    <a href="https://github.com/mjyanna" aria-label="GitHub" title="GitHub"><i class="icon git" aria-hidden="true"></i></a>
    <a href="https://www.linkedin.com/in/jiayu-ma-5a835a331/" aria-label="LinkedIn" title="LinkedIn"><i class="icon linkedin" aria-hidden="true"></i></a>
  </div>
  <ul class="interests" aria-label="Research interests">
    <li>AI for Social Science</li>
    <li>NLP Applications</li>
    <li>AI Agents</li>
  </ul>
  <div class="hobbies">
  <a class="yu-visit" href="#garden" aria-haspopup="dialog" aria-controls="garden" aria-label="Visit the Garden of Curiosity with Lulu"></a>
  <button class="chess-entry" type="button" hidden aria-haspopup="dialog" aria-controls="chess">
    <span lang="zh">马</span><i class="icon" aria-hidden="true">&#xf441;</i>
    <em>Make your move</em>
  </button>
  <span id="jia-seal" hidden lang="zh" title="Jia · 佳">佳</span>
  <button class="signature" type="button" hidden aria-label="Play badminton with Jiayu" aria-haspopup="dialog" aria-controls="badminton">
    <svg viewBox="0 0 210 76" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <path class="flight" d="M21 48 Q42 3 84 19 M133 26 Q156 0 186 38" stroke-dasharray="2 5" opacity=".32"/>
      <text id="yu-ink" lang="zh" x="105" y="57" text-anchor="middle" fill="currentColor" stroke="none">羽</text>
      <g class="birdie" transform="translate(186 38) rotate(54)" stroke-width="1.25">
        <path d="M-4 -3 L-20 -8 Q-23 -4 -21 0 Q-23 4 -20 8 L-4 3 Z" fill="white"/>
        <path d="M-21 0 H-4 M-20 -4 L-4 -1 M-20 4 L-4 1 M-10 -5 V5"/>
        <path d="M-4 -3.5 H0 A3.5 3.5 0 0 1 0 3.5 H-4 Z" fill="currentColor"/>
      </g>
    </svg>
    <span>Play a rally with me</span>
  </button>
  </div>
  <dialog id="chess" aria-labelledby="chess-title">
    <form method="dialog"><button aria-label="Close puzzle">×</button></form>
    <h2 id="chess-title">Make your move</h2>
    <div class="chess-tools">
      <span id="chess-level"></span>
      <span id="chess-progress" aria-live="polite"></span>
    </div>
    <div id="chess-board" role="group" aria-label="Chessboard"></div>
    <p role="status"></p>
    <p id="ma-story" hidden><span lang="zh">马</span> My family name, Ma (马), means “horse” in Chinese. It’s also what we call the knight in chess.</p>
    <div class="chess-tools">
      <button type="button" id="chess-hint">Hint</button>
      <button type="button" id="chess-reset">Restart</button>
      <button type="button" id="chess-next">Skip</button>
    </div>
  </dialog>
  <dialog id="badminton" aria-labelledby="rally-title">
    <form method="dialog"><button aria-label="Close game">×</button></form>
    <h2 id="rally-title">A rally with Jiayu</h2>
    <p id="rally-goal">Return two shots to discover my name’s story.</p>
    <div class="scoreboard"><span>Jiayu</span><strong>Rally <output id="returns">0</output></strong><span>You</span></div>
    <button type="button" id="play-court" aria-label="Serve or swing" aria-describedby="rally-hint" autofocus>
      <svg viewBox="0 0 600 300" aria-hidden="true">
        <defs>
          <linearGradient id="evening" x2="0" y2="1">
            <stop stop-color="#93c9d4"/><stop offset="1" stop-color="#ffdfae"/>
          </linearGradient>
          <linearGradient id="night-sky" x2="0" y2="1">
            <stop stop-color="#111d48"/>
            <stop offset=".52" stop-color="#50508b"/>
            <stop offset="1" stop-color="#edaaa5"/>
          </linearGradient>
          <radialGradient id="moonlight">
            <stop stop-color="#fff4c9" stop-opacity=".42"/>
            <stop offset="1" stop-color="#fff4c9" stop-opacity="0"/>
          </radialGradient>
          <path id="spark" d="M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6" fill="#fff6ce"/>
          <linearGradient id="blossom-sky" x2="0" y2="1">
            <stop stop-color="#f5bbc9"/><stop offset="1" stop-color="#fff2d6"/>
          </linearGradient>
          <linearGradient id="aurora-sky" x2="0" y2="1">
            <stop stop-color="#101c46"/><stop offset="1" stop-color="#158b91"/>
          </linearGradient>
          <linearGradient id="dunes-sky" x2="0" y2="1">
            <stop stop-color="#c36265"/><stop offset="1" stop-color="#ffdb8e"/>
          </linearGradient>
          <linearGradient id="snow-sky" x2="0" y2="1">
            <stop stop-color="#597aa7"/><stop offset="1" stop-color="#e1edf7"/>
          </linearGradient>
          <g id="bloom" fill="#fff4f4">
            <circle cx="-6" cy="-3" r="6"/><circle cx="6" cy="-3" r="6"/>
            <circle cy="-9" r="6"/><circle cx="-4" cy="5" r="6"/><circle cx="5" cy="5" r="6"/>
            <circle r="3" fill="#f59986"/>
          </g>
          <pattern id="strings" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 5V0H5" stroke="white" stroke-width="1.5" fill="none"/>
          </pattern>
          <g id="racket" stroke-linecap="round">
            <path d="M0 0L24 -26" stroke="#243d48" stroke-width="5"/>
            <ellipse cx="33" cy="-36" rx="16" ry="21" transform="rotate(42 33 -36)" stroke="#253c49" stroke-width="4" fill="url(#strings)"/>
            <path d="M0 0L9 -10" stroke="#ffac58" stroke-width="7"/>
          </g>
          <g id="player">
            <ellipse cy="44" rx="34" ry="5" fill="#153f41" opacity=".23"/>
            <path d="M-10 30L-18 42M9 30L19 42" stroke="#243d48" stroke-width="6" stroke-linecap="round"/>
            <path d="M-26 20Q-43 -15 -13 -35Q-8 -39 -9 -48Q3 -48 5 -38Q32 -34 29 -4Q26 32 -6 34Q-31 35 -40 12Z" fill="#fffaf0" stroke="#254450" stroke-width="3"/>
            <path d="M-24 1Q-6 10 25 1Q24 33 -4 34Q-26 34 -24 1" fill="currentColor"/>
            <path d="M-9 13H-2V25L-5 24M-8 16L-6 18M-9 23L-5 20M1 13H8V25L5 24M2 16L4 18M1 23L5 20" stroke="white" fill="none" stroke-width="1.5"/>
            <circle cx="14" cy="-17" r="3.5" fill="#243d48"/>
            <path d="M28 -15L39 -10L28 -6Z" fill="#ed9244"/>
            <ellipse cx="4" cy="-9" rx="6" ry="3" fill="#f7b4a0"/>
          </g>
        </defs>
        <rect width="600" height="300" fill="url(#evening)"/>
        <circle cx="451" cy="83" r="39" fill="#fff3ca"/>
        <g class="sky night">
          <rect width="600" height="210" fill="url(#night-sky)"/>
          <circle cx="461" cy="66" r="79" fill="url(#moonlight)"/>
          <path d="M470 37A30 30 0 1 0 489 77A29 29 0 0 1 470 37" fill="#fff4ce"/>
          <path d="M20 54h1M64 88h1M90 25h1M147 92h1M187 41h1M207 117h1M259 73h1M328 19h1M376 70h1M405 90h1M487 23h1M546 86h1M580 64h1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
          <g class="glints">
            <use href="#spark" x="49" y="31"/><use href="#spark" x="117" y="64"/>
            <use href="#spark" x="224" y="24"/><use href="#spark" x="352" y="99"/>
            <use href="#spark" x="407" y="36"/><use href="#spark" x="552" y="44"/>
          </g>
          <use href="#yu-ink" x="195" y="65" color="#ffefbc"/>
        </g>
        <g class="sky blossom">
          <rect width="600" height="210" fill="url(#blossom-sky)"/>
          <circle cx="420" cy="83" r="42" fill="#fff8db"/>
          <path d="M-5 4Q65 67 178 42M93 46L135 12M600 20L517 52" fill="none" stroke="#895561" stroke-width="6"/>
          <use href="#bloom" x="30" y="25"/><use href="#bloom" x="68" y="48"/>
          <use href="#bloom" x="107" y="35"/><use href="#bloom" x="137" y="14"/>
          <use href="#bloom" x="154" y="45"/><use href="#bloom" x="526" y="48"/>
          <use href="#bloom" x="562" y="30"/><use href="#bloom" x="580" y="36"/>
          <path class="petals" d="M64 78l6 4M207 49l-6 4M389 81l6 3M505 92l-6 3M123 69l-5 3" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        </g>
        <g class="sky aurora">
          <rect width="600" height="210" fill="url(#aurora-sky)"/>
          <path d="M0 15Q145 155 305 55T600 46V80Q505 0 335 94T0 35" fill="#75f6c7" opacity=".5"/>
          <path d="M0 27Q140 162 320 67T600 60" stroke="#bcffd0" stroke-width="6" fill="none" opacity=".65"/>
          <path d="M0 5Q135 120 280 34T600 22Q450 -58 293 51T0 5" fill="#bc99ef" opacity=".65"/>
          <g class="glints"><use href="#spark" x="58" y="28"/><use href="#spark" x="237" y="53"/><use href="#spark" x="390" y="97"/><use href="#spark" x="524" y="88"/></g>
        </g>
        <g class="sky dunes">
          <rect width="600" height="210" fill="url(#dunes-sky)"/>
          <circle cx="152" cy="84" r="57" fill="#ffecaf"/>
          <path d="M0 106Q138 123 263 91T600 117V210H0Z" fill="#ed995f"/>
          <path d="M394 51q10 -6 18 4q9 -10 19 -5M449 76q8 -4 14 3q8 -7 13 -4M372 83q6 -3 11 3q6 -7 12 -3" fill="none" stroke="#81464a" stroke-width="3"/>
        </g>
        <g class="sky snow">
          <rect width="600" height="210" fill="url(#snow-sky)"/>
          <path d="M0 164L128 40L215 119L328 57L402 119L526 30L600 108V210H0Z" fill="#8da6c2"/>
          <path d="M65 101L128 40L189 96L144 76L129 89L114 72ZM462 76L526 30L585 92L536 65L517 82L500 65Z" fill="#f1f7ff"/>
          <path class="petals" d="M17 30h1M41 62h1M94 10h1M157 24h1M186 60h1M215 28h1M248 86h1M310 32h1M369 21h1M390 56h1M413 83h1M457 21h1M505 44h1M553 19h1M582 67h1" stroke="white" stroke-width="4" stroke-linecap="round"/>
        </g>
        <path class="far-hill" d="M0 137Q90 78 206 148T418 134T600 119V230H0Z" fill="#83b2ab"/>
        <path class="near-hill" d="M0 163Q87 105 228 172T440 154T600 139V240H0Z" fill="#538f88"/>
        <path class="grass" d="M0 208H600V300H0Z" fill="#327e73"/>
        <path d="M0 222H600M0 277H600M300 222V277M72 222L34 277M528 222L566 277" stroke="#e0f4da" stroke-width="2" fill="none"/>
        <path d="M300 251V150" stroke="#284f56" stroke-width="6"/>
        <path d="M292 150H308V205H292Z" fill="url(#strings)"/>
        <path d="M290 150H310" stroke="white" stroke-width="5"/>
        <g id="jiayu-bird">
          <use href="#player" x="75" y="206" color="#3478a2"/>
          <g transform="translate(98 208)"><use id="jiayu-racket" href="#racket"/></g>
        </g>
        <g id="visitor-bird">
          <g transform="translate(525 206) scale(-1 1)" color="#bc543d"><use href="#player"/></g>
          <g transform="translate(502 208) scale(-1 1)"><use id="your-racket" href="#racket"/></g>
          <circle id="hit-zone" cx="469" cy="172" r="32" fill="#fff5af" fill-opacity=".26" stroke="#fff5af" stroke-width="3" opacity="0"/>
        </g>
        <g id="shuttle" transform="translate(131 172) rotate(-45)">
          <path d="M-3 -4L-22 -10L-22 10L-3 4Z" fill="white" stroke="#31536a" stroke-width="1.5"/>
          <path d="M-20 -4L-4 -1M-20 4L-4 1" stroke="#8ca7ae"/>
          <circle r="5" fill="#ffe490" stroke="#264154" stroke-width="2"/>
        </g>
      </svg>
      <span id="rally-hint">Tap to serve</span>
    </button>
    <p class="rally-footer">Tap or press Space when your racket glows. <strong>Best <output id="best-rally">0</output></strong></p>
    <p id="yu-story" hidden role="status">Yu (羽) means “feather.” It’s the last character in my name and the first in 羽毛球 (badminton), my favorite sport.</p>
  </dialog>
</aside>
<div class="profile-sections">
<section class="profile-card bio" id="about">
  <h2>About Me</h2>
  <p>I’ve been interested in the intersection of computer science and law since I began doing research as an undergraduate. My research focuses on applications of large language models in legal settings, with a particular interest in post-training and AI agents. I’ve been fortunate to receive guidance from <a href="https://www.law.tsinghua.edu.cn/en/info/1056/1233.htm">Prof. Weixing Shen</a> and <a href="https://zkzx.tsinghua.edu.cn/info/1041/1345.htm">Dr. Yun Liu</a> at the <a href="https://www.iail.tsinghua.edu.cn/">Institute for Studies on Artificial Intelligence and Law (IAIL)</a>, and from <a href="https://huiyuanxie.github.io/">Dr. Huiyuan Xie</a> at the <a href="https://nlp.csai.tsinghua.edu.cn/">Tsinghua Natural Language Processing Group (THUNLP)</a>.</p>
  <h3>Research Interests</h3>
  <ul class="research-interests">
    <li><span aria-hidden="true">⚖️</span> <strong>AI for Social Science.</strong> I’m interested in how AI can help social scientists study human behavior, social interactions, and institutions.</li>
    <li><span aria-hidden="true">💬</span> <strong>NLP Applications.</strong> I explore how language models can draw on domain knowledge to answer questions and explain their reasoning, particularly in law.</li>
    <li><span aria-hidden="true">🤖</span> <strong>AI Agents.</strong> I’m interested in how AI agents use tools, adapt to feedback, and work together, and how to evaluate these abilities on multi-step tasks.</li>
  </ul>
  <section class="pinned" aria-labelledby="projects-heading">
    <h3 id="projects-heading">Featured Projects</h3>
    <ul>
      <li><a href="https://github.com/mjyanna/legal-ai-data">mjyanna/legal-ai-data</a> — This repository brings together data resources for legal AI research.</li>
      <li><a href="https://github.com/thunlp/LexVerse">LexVerse</a> — A universe where legal agents learn, act, and are evaluated.</li>
      <li><a href="https://easyofficer.tech/en">EasyOfficer</a> — Format Word documents using a template, your own instructions, or a reference document.</li>
    </ul>
  </section>
</section>
<div class="profile-card education-honors">
  <section>
    <h2><i class="icon degree" aria-hidden="true"></i>Education</h2>
    <div class="school">
      <img src="https://upload.wikimedia.org/wikipedia/commons/e/ec/Tsinghua_University_Logo.svg" width="32" height="32" alt="">
      <div><h3>Tsinghua University</h3><p>Master’s student in Computational Law (CS&amp;Law Program)</p></div>
      <small>2024–present</small>
    </div>
    <div class="school">
      <img src="https://www.urongda.com/images/normal/medium/china-university-of-political-science-and-law-logo-1024px.png" width="32" height="32" alt="">
      <div><h3>China University of Political Science and Law</h3><p>B.E. in Information Management and Information Systems<br>LL.B. in Law</p></div>
      <small>2020–2024</small>
    </div>
  </section>
  <section>
    <h2><i class="icon award" aria-hidden="true"></i>Selected Honors</h2>
    <ul class="honors">
      <li><small>2026</small><span>Tsinghua Outstanding Student Leader <small>(University-level)</small></span></li>
      <li><small>2025</small><span>Tsinghua Comprehensive Excellence Scholarship, First Class <small>(University-level)</small></span></li>
      <li><small>2024</small><span>Beijing Outstanding Undergraduate Thesis <small>(Municipal-level)</small></span></li>
      <li><small>2023</small><span>Baosteel Outstanding Student Award <small>(National-level)</small></span></li>
      <li><small>2022</small><span>National Scholarship <small>(National-level)</small></span></li>
      <li><small>2022</small><span>Beijing Merit Student <small>(Municipal-level)</small></span></li>
      <li><small>2022</small><span>Computer Design Competition, National Second Prize <small>(National-level)</small></span></li>
      <li><small>2022</small><span>Mathematical Contest in Modeling (MCM), Finalist Award <small>(International-level)</small></span></li>
    </ul>
  </section>
</div>
<section class="profile-card publications" id="publications">
  <h2><i class="icon book" aria-hidden="true"></i>Publications</h2>
  <ul class="papers">
    <li>
      <h3><a href="https://doi.org/10.1145/3769126.3769213">Multi-agent Cooperative Mechanisms for Legal Adjudication: The Crucial Role of Automatic Prompt Optimization</a></h3>
      <p><strong>Jiayu Ma</strong>, Shengran Wang, Yun Liu<sup title="Corresponding author">†</sup></p>
      <div class="citation"><span class="paper-type conference">Conference Paper</span> <em>ICAIL 2025.</em> <a href="https://doi.org/10.1145/3769126.3769213" aria-label="Read Multi-agent Cooperative Mechanisms for Legal Adjudication: The Crucial Role of Automatic Prompt Optimization">[Paper]</a></div>
    </li>
    <li>
      <h3><a href="https://aclanthology.org/2025.emnlp-main.188/">JUREX-4E: Juridical Expert-Annotated Four-Element Knowledge Base for Legal Reasoning</a></h3>
      <p>Huanghai Liu<sup title="Equal contribution">*</sup>, Quzhe Huang<sup title="Equal contribution">*</sup>, Qingjing Chen, Yiran Hu, <strong>Jiayu Ma</strong>, Yun Liu, Weixing Shen<sup title="Corresponding author">†</sup>, Yansong Feng<sup title="Corresponding author">†</sup></p>
      <div class="citation"><span class="paper-type conference">Conference Paper</span> <em>EMNLP 2025.</em> <a href="https://aclanthology.org/2025.emnlp-main.188/" aria-label="Read JUREX-4E: Juridical Expert-Annotated Four-Element Knowledge Base for Legal Reasoning">[Paper]</a></div>
    </li>
    <li>
      <h3><a href="https://doi.org/10.11896/jsjkx.241100100">Research on Intelligent Judgment of Criminal Cases Based on Large Language Models</a></h3>
      <p>Yingnan Cong, Linrui Han, <strong>Jiayu Ma</strong>, Jinqing Zhu<sup title="Corresponding author">†</sup></p>
      <div class="citation"><span class="paper-type journal">Journal Article</span> <em>Computer Science</em>, 2025 <a href="https://www.jsjkx.com/CN/article/openArticlePDF.jsp?id=23172" aria-label="Read Research on Intelligent Judgment of Criminal Cases Based on Large Language Models">[Paper]</a></div>
    </li>
    <li>
      <h3><a href="https://files.chinaaet.com/files/2023/07/24/20230724144355-28602.pdf">Computationalism: the realistic ancestry of legal quantitative research in China</a></h3>
      <p>Zhiwei Zhang, <strong>Jiayu Ma</strong></p>
      <div class="citation"><span class="paper-type journal">Journal Article</span> <em>Cyber Security and Data Governance</em>, 2023 <a href="https://files.chinaaet.com/files/2023/07/24/20230724144355-28602.pdf" aria-label="Read Computationalism: the realistic ancestry of legal quantitative research in China">[Paper]</a></div>
    </li>
  </ul>
</section>
<section class="profile-card teaching-service">
  <h2><i class="icon teaching" aria-hidden="true"></i>Teaching &amp; Service</h2>
  <section>
    <h3><span>Graduate Moral Education Assistant <span class="affiliation">@ Tsinghua University</span></span><small>Jun 2025 – Present</small></h3>
  </section>
  <section>
    <h3><span>Teaching Assistant <span class="affiliation">@ China University of Political Science and Law</span></span></h3>
    <ul>
      <li>MATLAB and Mathematical Experiment <small>Sep 2022 – Jan 2023</small></li>
      <li>Linear Algebra <small>Sep 2021 – Jun 2022</small></li>
    </ul>
  </section>
</section>
</div>
</main>
