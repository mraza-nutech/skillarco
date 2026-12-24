/* ==========================================================================
   SkillArco — Rich Course Curriculum, Embedded Videos, Articles, Tasks & Quizzes
   ========================================================================== */

window.SKILLARCO_DATA = {
  courses: [
    {
      id: "python-ai-foundations",
      title: "Applied Python & AI Foundations",
      instructor: "Dr. Hannah Lin",
      instructorRole: "Lead AI Systems Engineer",
      level: "Beginner",
      category: "AI & Python",
      duration: "4 Weeks · 3 Modules",
      price: "Free",
      image: "images/course-python-ai.jpg",
      alt: "Python PyTorch code and neural network blueprint on a sunlit workspace",
      tags: ["Python", "JSON APIs", "AI Logic"],
      shortDesc: "Write clean Python scripts, parse structured JSON data, and connect safely to modern AI models.",
      overview:
        "Master Python from core data structures to real API automation. Every module combines a curated video walkthrough, an editorial reading brief, a hands-on coding exercise, an interactive task checklist, and an instant Smart Check.",
      lessons: [
        {
          id: "py-l1",
          title: "1. Python Core: Variables, Lists & Dictionaries",
          duration: "25 min",
          videoId: "rfscVS0vtbw",
          videoTitle: "Learn Python — Full Course for Beginners (freeCodeCamp)",
          summary: "Model real-world entities cleanly using Python lists, dictionaries, and list comprehensions.",
          article: [
            "Clean Python starts with choosing the right data structure. Use lists when order matters (such as a sequence of quiz questions) and dictionaries when you need fast key-value lookups (such as mapping a user ID to their score).",
            "List comprehensions let you filter and transform collections in a single readable line: <code>passed = [s['name'] for s in scores if s['pct'] &gt;= 80]</code>. Always prefer clear variable names over overly clever one-liners."
          ],
          exercise: "Create a list of 5 student dictionaries with name and score keys, then compute the average score and filter out everyone scoring 80 or above.",
          tasks: [
            { id: "py-l1-t1", text: "Watch the Python data structures segment in the embedded video" },
            { id: "py-l1-t2", text: "Write a dictionary representing a course with title, level, and lessons" },
            { id: "py-l1-t3", text: "Filter high-scoring items using a list comprehension" },
            { id: "py-l1-t4", text: "Pass the Module 1 Smart Check below" }
          ],
          smartCheck: {
            q: "Which Python structure provides O(1) average lookup by key name?",
            options: ["Dictionary (dict)", "Tuple", "Plain string", "Unindexed list scan"],
            answer: 0,
            explain: "Dictionaries use hash tables internally, enabling constant-time average key lookup."
          }
        },
        {
          id: "py-l2",
          title: "2. Working with JSON & Resilient API Calls",
          duration: "30 min",
          videoId: "eWRfhZUzrAc",
          videoTitle: "Python for Beginners — Structured Data & Functions",
          summary: "Parse API JSON payloads safely using try/except, timeouts, and schema validation.",
          article: [
            "Modern AI and web apps exchange data almost exclusively in JSON. In Python, the built-in <code>json</code> module converts API strings into native dictionaries with <code>json.loads()</code> and serializes them back with <code>json.dumps()</code>.",
            "Never assume an external API response is guaranteed to succeed. Wrap network calls in <code>try/except</code>, set explicit request timeouts, and verify required keys with <code>.get()</code> before accessing nested fields."
          ],
          exercise: "Write a function parse_quiz(raw_json) that safely parses a JSON string and returns an empty list instead of crashing if the JSON is malformed.",
          tasks: [
            { id: "py-l2-t1", text: "Parse a sample JSON response into Python dictionaries" },
            { id: "py-l2-t2", text: "Add try/except error handling for invalid JSON inputs" },
            { id: "py-l2-t3", text: "Validate required keys using .get() defaults" }
          ],
          smartCheck: {
            q: "Why should you use dict.get('score', 0) instead of dict['score'] on external API data?",
            options: [
              "It prevents a KeyError crash if the field is missing",
              "It automatically sorts the dictionary",
              "It converts integers to strings",
              "It bypasses JSON parsing"
            ],
            answer: 0,
            explain: ".get() safely returns a fallback default instead of raising a KeyError."
          }
        },
        {
          id: "py-l3",
          title: "3. Prompting LLMs for Structured JSON Outputs",
          duration: "25 min",
          videoId: "_ZvnD73m40o",
          videoTitle: "Structured Prompting & LLM Outputs",
          summary: "Design deterministic prompts that return strict JSON ready for interactive UIs.",
          article: [
            "When integrating Gemini or any LLM into an app, free-form paragraphs are hard to render reliably. Instead, request a strict JSON schema (for example, an array of quiz objects with question, options, answer index, and explanation).",
            "Always combine schema instructions in your prompt with JSON mode (<code>responseMimeType: 'application/json'</code>) and a defensive parser on the client so your UI stays rock-solid."
          ],
          exercise: "Draft a system prompt that forces an AI model to output exactly 5 flashcards as a valid JSON array with front and back keys.",
          tasks: [
            { id: "py-l3-t1", text: "Define a strict JSON schema with exact field names and types" },
            { id: "py-l3-t2", text: "Test your prompt in the SkillArco Quiz Arena AI Builder" },
            { id: "py-l3-t3", text: "Complete the Applied Python course quiz" }
          ],
          smartCheck: {
            q: "What is the biggest advantage of requesting JSON output from an AI model in a web app?",
            options: [
              "Your frontend can parse and render interactive UI components predictably",
              "It removes the need for an API key",
              "It doubles the video resolution",
              "It skips network requests"
            ],
            answer: 0,
            explain: "Structured JSON maps cleanly onto UI cards, quizzes, and database records."
          }
        }
      ]
    },
    {
      id: "modern-web-dev",
      title: "Modern Web Dev: HTML, CSS & JS",
      instructor: "Marcus Sterling",
      instructorRole: "Principal Frontend Architect",
      level: "Beginner",
      category: "Web Development",
      duration: "5 Weeks · 3 Modules",
      price: "Free",
      image: "images/course-web-dev.jpg",
      alt: "HTML CSS Grid editor alongside a responsive website and mobile preview",
      tags: ["HTML5", "CSS Grid", "JavaScript"],
      shortDesc: "Build fast, accessible, mobile-first web apps with semantic HTML, CSS Grid, and modern JavaScript.",
      overview:
        "Go beyond static pages. Learn how real product teams structure semantic HTML, mobile-first CSS design systems, dual Light/Dark themes, and interactive browser-native JavaScript.",
      lessons: [
        {
          id: "web-l1",
          title: "1. Semantic HTML5 & Accessible Landmarks",
          duration: "25 min",
          videoId: "UB1O30fR-EE",
          videoTitle: "HTML Crash Course For Absolute Beginners (Traversy Media)",
          summary: "Structure pages using header, nav, main, section, article, and footer for accessibility and SEO.",
          article: [
            "Replacing generic <code>&lt;div&gt;</code> soup with semantic landmarks (<code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code>) immediately improves screen-reader navigation, keyboard focus, and search indexing.",
            "Always pair every form input with a matching <code>&lt;label for='...'&gt;</code> and provide concise, descriptive <code>alt</code> text on meaningful images."
          ],
          exercise: "Refactor a 4-section landing page so it uses zero unnecessary wrapper divs and passes a semantic heading hierarchy (one h1, clean h2/h3).",
          tasks: [
            { id: "web-l1-t1", text: "Watch the HTML5 semantic landmarks walkthrough" },
            { id: "web-l1-t2", text: "Build a clean header + main + article + footer skeleton" },
            { id: "web-l1-t3", text: "Verify every form field has a linked label element" }
          ],
          smartCheck: {
            q: "Why should a page use semantic tags like <main> and <nav> instead of only <div>?",
            options: [
              "They improve accessibility for screen readers and clarity for search engines",
              "They automatically add CSS animations",
              "Browsers refuse to render <div> tags",
              "They compress image file sizes"
            ],
            answer: 0,
            explain: "Semantic landmarks convey page structure to assistive technologies and crawlers."
          }
        },
        {
          id: "web-l2",
          title: "2. Mobile-First CSS Grid, Flexbox & Theme Tokens",
          duration: "35 min",
          videoId: "yfoY53QXEnI",
          videoTitle: "CSS Crash Course For Absolute Beginners (Traversy Media)",
          summary: "Design fluid layouts starting at 360px and scaling cleanly with CSS custom properties.",
          article: [
            "Mobile-first CSS means writing your default styles for small single-column screens first, then enhancing multi-column grids upward with <code>@media (min-width: 768px)</code>.",
            "Store colors and spacing in CSS variables (<code>:root { --bg-canvas: #F9F8F4; }</code>) so switching between Light and Dark mode is a single <code>data-theme</code> attribute toggle."
          ],
          exercise: "Create a 1-column card stack on mobile that smoothly expands to 2 columns at 640px and 3 columns at 1024px with zero horizontal scroll.",
          tasks: [
            { id: "web-l2-t1", text: "Watch the CSS layout & styling crash course" },
            { id: "web-l2-t2", text: "Define Light and Dark CSS custom properties on :root" },
            { id: "web-l2-t3", text: "Test your grid at 360px mobile width for zero overflow" }
          ],
          smartCheck: {
            q: "In mobile-first CSS, which media query pattern enhances layouts for larger screens?",
            options: ["@media (min-width: 768px)", "@media (max-width: 320px)", "@import screen-only", "@media (color-only)"],
            answer: 0,
            explain: "min-width queries progressively layer desktop enhancements onto a mobile base."
          }
        },
        {
          id: "web-l3",
          title: "3. Interactive DOM State & IndexedDB Persistence",
          duration: "30 min",
          videoId: "UB1O30fR-EE",
          videoTitle: "Interactive Front-End Architecture",
          summary: "Wire interactive event delegation, animated feedback states, and structured browser persistence.",
          article: [
            "Great web apps feel instant. Update the DOM immediately on user interaction, animate state transitions smoothly with CSS keyframes, and persist structured user records in browser-native IndexedDB so progress survives page reloads."
          ],
          exercise: "Build an interactive checklist widget that persists checked items across browser refreshes and displays a live completion percentage bar.",
          tasks: [
            { id: "web-l3-t1", text: "Attach event listeners cleanly without inline onclick strings" },
            { id: "web-l3-t2", text: "Persist user state across browser reloads" },
            { id: "web-l3-t3", text: "Take the Modern Web Dev quiz in Quiz Arena" }
          ],
          smartCheck: {
            q: "Which browser API is purpose-built for storing large structured records locally?",
            options: ["IndexedDB", "document.title", "window.alert", "CSS calc()"],
            answer: 0,
            explain: "IndexedDB is a transactional, indexed browser database for structured client data."
          }
        }
      ]
    },
    {
      id: "prompt-ai-workflows",
      title: "Prompt Engineering & AI Workflows",
      instructor: "Sana Tariq",
      instructorRole: "AI Product Strategist",
      level: "Intermediate",
      category: "AI & Python",
      duration: "3 Weeks · 2 Modules",
      price: "Free",
      image: "images/course-prompt-ai.jpg",
      alt: "Laptop and tablet displaying an AI workflow node builder and blueprint notebook",
      tags: ["Prompting", "Automation", "Evaluation"],
      shortDesc: "Design reliable multi-step AI prompts, few-shot templates, and verifiable automation pipelines.",
      overview:
        "Move past one-off chat prompts. Learn systematic prompt architecture, few-shot grounding, output verification, and reusable AI workflows that save hours every week.",
      lessons: [
        {
          id: "ai-l1",
          title: "1. Role, Constraints & Few-Shot Grounding",
          duration: "25 min",
          videoId: "_ZvnD73m40o",
          videoTitle: "Prompt Engineering Tutorial (freeCodeCamp)",
          summary: "Eliminate vague AI replies using explicit roles, output formats, and 2-3 crisp examples.",
          article: [
            "Unstructured prompts produce generic answers. Anchor every production prompt with four blocks: Role (who the model acts as), Context (exact input data), Constraints (length, tone, forbidden assumptions), and Format (exact JSON or Markdown structure).",
            "Adding just two high-quality few-shot examples dramatically improves formatting consistency across tricky edge cases."
          ],
          exercise: "Rewrite a generic 'summarize this article' prompt into a 4-block structured prompt that outputs a 1-sentence thesis, 3 bullet metrics, and 1 action item.",
          tasks: [
            { id: "ai-l1-t1", text: "Watch the Prompt Engineering fundamentals video" },
            { id: "ai-l1-t2", text: "Write a 4-block structured prompt with explicit constraints" },
            { id: "ai-l1-t3", text: "Add two few-shot input/output examples" }
          ],
          smartCheck: {
            q: "What does 'few-shot prompting' mean?",
            options: [
              "Providing a few concrete input-output examples inside the prompt",
              "Sending the same prompt 50 times",
              "Using only 3 words in a prompt",
              "Disabling model parameters"
            ],
            answer: 0,
            explain: "Few-shot examples demonstrate the exact pattern and tone you expect."
          }
        },
        {
          id: "ai-l2",
          title: "2. Chaining Multi-Step AI Workflows & Checks",
          duration: "30 min",
          videoId: "2BpCk4d2Cc0",
          videoTitle: "Prompt Engineering Full Course — Structured Workflows",
          summary: "Break complex tasks into draft → critique → refine chains for higher accuracy.",
          article: [
            "Asking one prompt to research, outline, draft, and fact-check at once often degrades quality. Split complex jobs into focused stages: Step 1 extracts structured facts, Step 2 drafts from those facts, and Step 3 audits against your checklist."
          ],
          exercise: "Design a 3-step prompt chain that turns raw study notes into a cleaned outline, 5 quiz questions, and a 60-second revision script.",
          tasks: [
            { id: "ai-l2-t1", text: "Map a 3-stage workflow with clear handoff formats" },
            { id: "ai-l2-t2", text: "Add a verification step that flags missing facts" },
            { id: "ai-l2-t3", text: "Complete the Prompt Engineering quiz" }
          ],
          smartCheck: {
            q: "Why does chaining smaller prompts outperform one giant overloaded prompt?",
            options: [
              "Each stage stays focused and can be validated before the next step runs",
              "It removes the need for clear instructions",
              "It eliminates all token usage",
              "It only works offline"
            ],
            answer: 0,
            explain: "Modular stages reduce reasoning errors and make outputs easy to verify."
          }
        }
      ]
    },
    {
      id: "sql-data-essentials",
      title: "SQL & Data Essentials for Builders",
      instructor: "David Okafor",
      instructorRole: "Staff Data Engineer",
      level: "Intermediate",
      category: "Data & SQL",
      duration: "4 Weeks · 2 Modules",
      price: "Free",
      image: "images/course-sql-data.jpg",
      alt: "SQL JOIN queries, database schema diagram, and analytics charts",
      tags: ["SQL", "Schemas", "Analytics"],
      shortDesc: "Model clean relational schemas, write analytical JOINs and aggregations, and protect user data.",
      overview:
        "Understand how real databases power modern web applications. Practice primary/foreign keys, INNER/LEFT JOINs, GROUP BY analytics, and strict per-user data isolation.",
      lessons: [
        {
          id: "sql-l1",
          title: "1. Relational Tables, Keys & Core SELECT Queries",
          duration: "30 min",
          videoId: "HXV3zeQKqGY",
          videoTitle: "SQL Tutorial — Full Database Course for Beginners (freeCodeCamp)",
          summary: "Normalize entities into linked tables using primary and foreign keys.",
          article: [
            "Relational databases prevent duplicate, out-of-sync records by splitting data into focused tables—such as <code>users</code>, <code>courses</code>, and <code>enrollments</code>—connected through Primary Keys and Foreign Keys.",
            "Always filter with indexed columns in your <code>WHERE</code> clause and use <code>ORDER BY</code> + <code>LIMIT</code> to keep dashboard queries fast."
          ],
          exercise: "Design a 3-table schema (users, courses, quiz_attempts) with clear primary keys, foreign keys, and timestamps.",
          tasks: [
            { id: "sql-l1-t1", text: "Watch the relational keys & SELECT fundamentals segment" },
            { id: "sql-l1-t2", text: "Sketch 3 linked tables with primary and foreign keys" },
            { id: "sql-l1-t3", text: "Write a SELECT query filtering scores >= 80 ordered newest first" }
          ],
          smartCheck: {
            q: "What is the purpose of a Foreign Key in a relational table?",
            options: [
              "It links a row to a valid Primary Key in another table to preserve referential integrity",
              "It encrypts the entire database automatically",
              "It deletes duplicate CSS files",
              "It sorts rows alphabetically"
            ],
            answer: 0,
            explain: "Foreign keys enforce valid relationships between parent and child tables."
          }
        },
        {
          id: "sql-l2",
          title: "2. JOINs, GROUP BY Aggregations & Data Privacy",
          duration: "30 min",
          videoId: "KBDSJU3cGkc",
          videoTitle: "SQL For Web Developers — Joins & Aggregations",
          summary: "Combine tables with INNER/LEFT JOIN and compute per-user KPIs cleanly.",
          article: [
            "Use <code>INNER JOIN</code> when you only want matching rows across both tables, and <code>LEFT JOIN</code> when you want to keep every record from the left table even if no match exists yet (such as listing all courses alongside a student's optional completion count).",
            "Pair <code>GROUP BY</code> with <code>COUNT()</code> and <code>AVG()</code> to power real-time progress dashboards."
          ],
          exercise: "Write a query joining users and quiz_attempts to return each user's total quizzes taken and average accuracy percentage.",
          tasks: [
            { id: "sql-l2-t1", text: "Compare INNER JOIN vs LEFT JOIN behavior on unmatched rows" },
            { id: "sql-l2-t2", text: "Write a GROUP BY aggregation using COUNT and AVG" },
            { id: "sql-l2-t3", text: "Complete the SQL & Data Essentials quiz" }
          ],
          smartCheck: {
            q: "Which JOIN keeps all rows from the left table even when there is no matching row on the right?",
            options: ["LEFT JOIN", "INNER JOIN", "CROSS DROP", "STRICT JOIN"],
            answer: 0,
            explain: "LEFT JOIN preserves every left-table row and fills unmatched right columns with NULL."
          }
        }
      ]
    },
    {
      id: "freelancing-side-hustle",
      title: "Freelancing & Side-Hustle Launchpad",
      instructor: "Nadia Al-Mansoor",
      instructorRole: "Independent Product Consultant",
      level: "Beginner",
      category: "Career & Business",
      duration: "3 Weeks · 2 Modules",
      price: "Free",
      image: "images/course-freelancing.jpg",
      alt: "Freelancer working on a digital portfolio and client proposal at a sunlit cafe",
      tags: ["Portfolio", "Proposals", "Pricing"],
      shortDesc: "Package your skills into proof-of-work case studies, win first clients, and price projects confidently.",
      overview:
        "Turn technical skills into real income. Build a crisp 3-project portfolio, write high-converting client proposals, and manage milestones like a seasoned pro.",
      lessons: [
        {
          id: "fr-l1",
          title: "1. Proof-of-Work Portfolios That Convert",
          duration: "25 min",
          videoId: "PoFkd42WvQA",
          videoTitle: "Freelance Web Developer Roadmap (Traversy Media)",
          summary: "Structure case studies around Problem → Solution → Measurable Outcome.",
          article: [
            "Clients rarely hire based on a long list of buzzwords—they hire proof that you can solve their specific problem. Present 2 to 3 focused projects showing the real problem, your technical approach, live visuals, and measurable impact.",
            "Keep your portfolio fast, mobile-friendly, and include one clear call-to-action to book a discovery call."
          ],
          exercise: "Write a crisp 120-word Problem → Solution → Result case study for one project you have built.",
          tasks: [
            { id: "fr-l1-t1", text: "Watch the Freelance Roadmap walkthrough video" },
            { id: "fr-l1-t2", text: "Draft 1 Problem-Solution-Result case study" },
            { id: "fr-l1-t3", text: "List 3 clear deliverables you can offer to starter clients" }
          ],
          smartCheck: {
            q: "What makes a freelance portfolio stand out fastest to a busy client?",
            options: [
              "2–3 concise case studies showing the problem solved and live results",
              "Listing 40 unrelated skills with no links",
              "Hiding contact details behind 5 pages",
              "Using generic stock text everywhere"
            ],
            answer: 0,
            explain: "Concrete proof-of-work case studies build immediate client trust."
          }
        },
        {
          id: "fr-l2",
          title: "2. Winning Proposals, Scope & Milestone Pricing",
          duration: "25 min",
          videoId: "0M7SaSsGCMQ",
          videoTitle: "Getting Started with Freelancing (freeCodeCamp)",
          summary: "Write tailored proposals, define clear milestones, and avoid scope creep.",
          article: [
            "A winning proposal spends 70% of its space on the client's goal and only 30% on you. Open by restating their core problem clearly, propose 2–3 concrete milestones with delivery dates, and attach a relevant work sample."
          ],
          exercise: "Draft a 1-page milestone proposal with a clear 50% kickoff / 50% delivery payment schedule and revision limit.",
          tasks: [
            { id: "fr-l2-t1", text: "Create a reusable 3-milestone project scope template" },
            { id: "fr-l2-t2", text: "Define clear revision limits to prevent scope creep" },
            { id: "fr-l2-t3", text: "Complete the Freelancing Launchpad quiz" }
          ],
          smartCheck: {
            q: "What is the best way to prevent scope creep on a client project?",
            options: [
              "Agree on written milestones, deliverables, and revision limits before starting",
              "Skip written agreements to save time",
              "Work without deadlines",
              "Avoid communicating until the final day"
            ],
            answer: 0,
            explain: "Written milestones and revision terms keep both client and freelancer aligned."
          }
        }
      ]
    }
  ],

  quizzes: {
    "python-ai-foundations": {
      title: "Applied Python & AI Foundations Quiz",
      questions: [
        {
          q: "Which Python data structure stores key-value pairs for fast O(1) lookup?",
          options: ["Dictionary (dict)", "Tuple", "Integer", "Boolean"],
          answer: 0,
          explain: "Python dictionaries map unique keys to values using a hash table."
        },
        {
          q: "Which built-in Python module parses a JSON string into native dictionaries?",
          options: ["json", "math", "turtle", "random"],
          answer: 0,
          explain: "json.loads() converts a JSON string into Python dicts and lists."
        },
        {
          q: "What happens when you call data.get('score', 0) and 'score' is missing?",
          options: ["It returns 0 safely", "It crashes with KeyError", "It deletes the dictionary", "It prints None forever"],
          answer: 0,
          explain: "dict.get(key, default) returns the provided fallback instead of raising KeyError."
        },
        {
          q: "Why should AI prompts for web apps request strict JSON output?",
          options: [
            "So the frontend can reliably parse and render interactive components",
            "So CSS files are no longer needed",
            "To disable error handling",
            "To slow down rendering"
          ],
          answer: 0,
          explain: "Strict JSON ensures predictable structure for cards, quizzes, and dashboards."
        }
      ]
    },
    "modern-web-dev": {
      title: "Modern Web Dev Quiz",
      questions: [
        {
          q: "Which HTML5 element represents the primary unique content of a page?",
          options: ["<main>", "<marquee>", "<font>", "<blink>"],
          answer: 0,
          explain: "<main> identifies the primary content landmark for assistive tech and SEO."
        },
        {
          q: "Which CSS rule pattern is standard for mobile-first responsive design?",
          options: [
            "Base styles for mobile, enhanced upward with @media (min-width: ...)",
            "Desktop-only fixed 1400px widths",
            "Inline styles on every tag",
            "Horizontal scrollbars on phones"
          ],
          answer: 0,
          explain: "Mobile-first starts with clean single-column mobile styles and expands with min-width."
        },
        {
          q: "What makes Light/Dark theme switching clean and maintainable in CSS?",
          options: [
            "CSS custom properties (variables) toggled via a data-theme attribute",
            "Duplicating every HTML page twice",
            "Hardcoding hex colors inline",
            "Using giant PNG backgrounds for text"
          ],
          answer: 0,
          explain: "CSS variables update every component's palette instantly when data-theme changes."
        },
        {
          q: "Which browser storage engine supports indexed structured records asynchronously?",
          options: ["IndexedDB", "alert()", "console.log()", "navigator.vibrate()"],
          answer: 0,
          explain: "IndexedDB stores structured objects and indexes natively inside the user's browser."
        }
      ]
    },
    "prompt-ai-workflows": {
      title: "Prompt Engineering & AI Workflows Quiz",
      questions: [
        {
          q: "What is few-shot prompting?",
          options: [
            "Including 2–3 concrete input/output examples inside the prompt",
            "Using zero instructions",
            "Repeating one word ten times",
            "Turning off JSON formatting"
          ],
          answer: 0,
          explain: "Few-shot examples anchor the model to your exact tone and structure."
        },
        {
          q: "Why split a complex AI workflow into draft → audit → refine steps?",
          options: [
            "Each focused step reduces errors and allows verification between stages",
            "It removes the need for prompts",
            "It only works on desktop screens",
            "It prevents structured output"
          ],
          answer: 0,
          explain: "Multi-step chaining improves accuracy and makes quality checks straightforward."
        },
        {
          q: "Which setting helps Gemini return parseable JSON directly?",
          options: [
            "responseMimeType: 'application/json'",
            "fontFamily: 'serif'",
            "borderRadius: '12px'",
            "display: 'grid'"
          ],
          answer: 0,
          explain: "Setting responseMimeType to application/json instructs the API to emit valid JSON."
        }
      ]
    },
    "sql-data-essentials": {
      title: "SQL & Data Essentials Quiz",
      questions: [
        {
          q: "Which SQL clause groups rows to compute COUNT() or AVG() per category?",
          options: ["GROUP BY", "DELETE FROM", "ALTER VIEW", "TRUNCATE"],
          answer: 0,
          explain: "GROUP BY aggregates rows sharing a column value so aggregate functions work per group."
        },
        {
          q: "Which JOIN preserves all rows from the left table even without a right-side match?",
          options: ["LEFT JOIN", "INNER JOIN", "DROP JOIN", "NULL JOIN"],
          answer: 0,
          explain: "LEFT JOIN retains every left row and fills unmatched right columns with NULL."
        },
        {
          q: "What ensures a child record references an existing parent record in SQL?",
          options: ["Foreign Key constraint", "CSS Grid", "Random string", "Comment block"],
          answer: 0,
          explain: "Foreign Key constraints enforce referential integrity across related tables."
        }
      ]
    },
    "freelancing-side-hustle": {
      title: "Freelancing & Launchpad Quiz",
      questions: [
        {
          q: "Which case-study format converts prospective clients most effectively?",
          options: [
            "Problem → Solution → Measurable Outcome",
            "A wall of unlinked buzzwords",
            "Raw screenshots with zero context",
            "A 10-page autobiography"
          ],
          answer: 0,
          explain: "Clients want fast proof of the problems you solve and the results you deliver."
        },
        {
          q: "How do experienced freelancers avoid mid-project scope creep?",
          options: [
            "Written milestones, clear deliverables, and defined revision limits upfront",
            "Never discussing price until the end",
            "Accepting unlimited unpriced changes",
            "Avoiding project briefs"
          ],
          answer: 0,
          explain: "Clear upfront milestones protect both client expectations and your timeline."
        },
        {
          q: "What should take up most of a winning freelance proposal?",
          options: [
            "The client's specific problem and your actionable plan to solve it",
            "Generic copy-pasted greetings",
            "Unrelated hobbies",
            "Excuses for slow replies"
          ],
          answer: 0,
          explain: "Client-focused proposals show immediate understanding and professionalism."
        }
      ]
    }
  },

  badges: [
    { id: "course-enrolled", title: "First Enrollment", xp: 100, criteria: "Enroll in your first SkillArco course." },
    { id: "lesson-finisher", title: "Hands-On Builder", xp: 150, criteria: "Complete at least 2 course modules or task checklists." },
    { id: "first-quiz", title: "Quiz Challenger", xp: 120, criteria: "Complete your first timed quiz in Quiz Arena." },
    { id: "honor-roll", title: "Honor Roll (80%+)", xp: 250, criteria: "Score 80% or higher on any timed quiz." },
    { id: "streak-master", title: "Streak Master", xp: 200, criteria: "Achieve a 3x or higher answer streak in Quiz Arena." },
    { id: "hybrid-ai-explorer", title: "AI Explorer", xp: 150, criteria: "Use SkillArco AI Mentor or generate an AI Quiz." }
  ]
};
