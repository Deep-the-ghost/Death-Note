// App-independent lessons. Keep IDs stable when updating labs and examples.
// Fields: id, title, lab, evidence, concept, example, question, accepted answers, feedback.
window.softwareLabs = [
  ["HTML, CSS & accessibility", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core", [
    [
      "swpage",
      "Create a study dashboard from scratch",
      "Create a practice folder called study-board. Save the example in index.html, open it in your browser, then add a second topic under the main heading.",
      "Show the browser tab, both topics and the element tree in Inspect.",
      "HTML gives a document structure. The browser turns nested tags into a tree called the DOM. The title names the browser tab, while the h1 identifies the page for readers. The viewport instruction lets small screens use their actual layout width.",
      "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>Study board</title>\n</head>\n<body>\n  <main>\n    <h1>Today's plan</h1>\n    <h2>Linear algebra</h2>\n    <p>Draw two vectors.</p>\n  </main>\n</body>\n</html>",
      "Which HTML tag sets the label on the browser tab?",
      "title|<title>",
      "The title element in the head names the document. Changing the h1 alone changes the visible heading."
    ],
    [
      "swsemantic",
      "Make the page navigable by meaning",
      "Add a navigation link to your topic list. Use a heading for the group, a list for the tasks and a real button for each action.",
      "Use Tab to reach the link and activate it with Enter. Check the button’s accessible name in the browser inspector.",
      "Choose tags by what a person needs to do. A link takes the reader somewhere. A native button can trigger an action by keyboard, touch or mouse. The fragment after # matches a unique element ID on the page.",
      "<nav><a href=\"#tasks\">Skip to tasks</a></nav>\n<section id=\"tasks\">\n  <h2>Tasks</h2>\n  <ul>\n    <li>Vectors <button type=\"button\">Start vectors</button></li>\n  </ul>\n</section>",
      "Which attribute on the destination must match the text after #?",
      "id",
      "The link points to #tasks because the destination has id=\"tasks\"."
    ],
    [
      "swform",
      "Capture a valid study block",
      "Add a form for the subject and minutes. Set the duration range to 5–120 minutes and test blank fields, 0, 25 and 125.",
      "List which inputs the browser rejected. Confirm that clicking each label focuses the correct field.",
      "A label connects visible text to a control through for and id. The name attribute supplies the key used when submitting the form. Browser validation gives fast feedback, and a server still has to validate any data it receives.",
      "<form id=\"study\">\n  <label for=\"topic\">Subject</label>\n  <input id=\"topic\" name=\"topic\" required>\n  <label for=\"duration\">Minutes</label>\n  <input id=\"duration\" name=\"minutes\" type=\"number\"\n         min=\"5\" max=\"120\" required>\n  <button type=\"submit\">Add block</button>\n</form>",
      "What key carries the number in this form submission?",
      "minutes",
      "The submitted key comes from name=\"minutes\". The ID duration is used by the label."
    ],
    [
      "swbox",
      "Debug a card that overflows",
      "Link a file called board.css from the head. Put class=\"card\" on the form. Compare its measured width before and after applying border-box.",
      "Record the measured border-to-border width in both cases and explain the difference.",
      "A CSS selector chooses elements and its declarations style them. The default content-box sizing adds padding and borders outside a declared width. Under border-box sizing those parts fit inside the declared width. Use the inspector’s box model to check the arithmetic.",
      "/* In the HTML head use <link rel=\"stylesheet\" href=\"board.css\"> */\n.card {\n  width: 280px;\n  padding: 12px;\n  border: 2px solid #5946af;\n  box-sizing: border-box;\n}",
      "With content-box and the same numbers, how wide is the outer box in pixels?",
      "308|308px|308 px",
      "280 + 2 × 12 + 2 × 2 = 308 pixels. Margins would sit outside that measurement."
    ],
    [
      "swgrid",
      "Fit one layout to phones and laptops",
      "Wrap the plan and form in a grid. Start with one column, add a second at 48rem, then try a long unbroken topic name.",
      "Capture the page at 320px and 1280px. Both should show complete labels without sideways scrolling.",
      "CSS Grid places content into tracks. A fraction unit shares the remaining space after fixed sizes and gaps. The minimum in minmax(0, 1fr) lets a track shrink beneath the natural width of its contents. Wrapping long text keeps it inside that track.",
      ".board { display: grid; gap: 1rem; }\n.card { width: 100%; overflow-wrap: anywhere; }\n@media (min-width: 48rem) {\n  .board { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}",
      "With 816px available and a 16px gap, how many pixels wide is each equal column?",
      "400|400px|400 px",
      "The two tracks share 800 pixels once the single 16px gap is deducted."
    ],
    [
      "swfocus",
      "Complete the keyboard route",
      "Walk through the dashboard with Tab, Shift+Tab and Enter. Give each focused control a clear outline, use text for status and inspect the page at 200% zoom.",
      "Write the focus order, show one visible focus state and document one issue you corrected.",
      "Keyboard focus identifies the control that will receive the next action. With native controls, tab order generally follows the document even when CSS visually reorders cards. Keeping both orders aligned prevents surprising jumps. Status text also helps people who cannot distinguish two colors.",
      "button:focus-visible, input:focus-visible, a:focus-visible {\n  outline: 3px solid #6333be;\n  outline-offset: 4px;\n}\n/* Test on a light background. */",
      "What keyboard shortcut moves focus to the previous control?",
      "shift+tab|shift tab|shift + tab",
      "Holding Shift reverses the usual Tab direction."
    ],
    [
      "swstatic",
      "Ship a readable semester planner",
      "Build a weekly overview from your dashboard. Add a table of courses and deadlines, a mobile task list and a printable summary. Use fictional course data.",
      "Hand a classmate the page. Record how they found the next deadline and revise one confusing detail.",
      "A table preserves relationships among rows and columns. A caption names its purpose, and column headers label each value below. A print stylesheet lets you remove controls that have no purpose on paper. The same content can serve both a daily screen and an exam-week handout.",
      "<table>\n  <caption>Deadlines this week</caption>\n  <tr><th scope=\"col\">Course</th><th scope=\"col\">Due</th></tr>\n  <tr><td>Networks</td><td>Friday</td></tr>\n</table>\n\n/* In board.css */\n@media print { nav, form, button { display: none; } }",
      "Which element gives this table its visible title?",
      "caption|<caption>",
      "The caption describes the entire table. Each th names a particular row or column."
    ]
  ]],
  ["JavaScript, TypeScript & browser APIs", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", [
    [
      "swjs",
      "Compute your daily study total",
      "Create board.js beside index.html. Load it from the head with a deferred script element. Reproduce the calculation, then change the data to cover an empty plan and four blocks.",
      "Show the totals in the browser console and explain what the initial zero does.",
      "An array stores an ordered sequence. A function names a calculation that can run on many inputs. The reduce method passes each array value and a running result to a function, starting from the supplied initial value. A deferred script runs after the HTML is parsed.",
      "// In the HTML head:\n// <script defer src=\"board.js\">\u003c/script>\n\nfunction total(minutes) {\n  return minutes.reduce((sum, n) => sum + n, 0);\n}\nconsole.log(total([15, 30, 10]));",
      "What number does total([]) return?",
      "0|zero",
      "An empty array has no items to process. The initial total of zero becomes the result."
    ],
    [
      "swobjects",
      "Prioritize unfinished tasks",
      "Represent each study block as an object with an ID, a topic, a duration and a done flag. Write a function that returns the minutes left today.",
      "Show that marking one block complete changes the total and leaves the other items untouched.",
      "Objects group named values into one record. The filter method selects records that pass a test and map transforms each selected record. Keep one source of truth for completion so the visible list and its summary always agree.",
      "const blocks = [\n  { id: 1, topic: 'SQL', minutes: 20, done: true },\n  { id: 2, topic: 'CSS', minutes: 35, done: false }\n];\nconst remaining = blocks.filter(b => !b.done);\nconsole.log(remaining.map(b => b.minutes));",
      "Which array method in the example decides which records stay?",
      "filter|filter()",
      "The predicate passed to filter keeps the unfinished blocks. Map then extracts the minutes."
    ],
    [
      "swevent",
      "Make the form update the page",
      "Add an output element with id=\"summary\". Read the form from the HTML module, reject whitespace-only topics, then append a block and redraw the total on each submission.",
      "Add two blocks by pressing Enter. Confirm that the page stays open and the numbers add correctly.",
      "An event listener runs a function when a browser event occurs. Handling submit on the form supports the Enter key and the button. Form values arrive as strings, so convert numeric input before arithmetic. Use textContent to display typed text literally.",
      "const form = document.querySelector('#study');\nconst summary = document.querySelector('#summary');\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  const values = new FormData(form);\n  const topic = String(values.get('topic')).trim();\n  const minutes = Number(values.get('minutes'));\n  if (topic) summary.textContent = topic + ' · ' + minutes + ' min';\n});",
      "Which method prevents the form’s normal navigation?",
      "preventdefault|preventdefault()|event.preventdefault()",
      "Calling preventDefault on the submit event lets your handler update the current page."
    ],
    [
      "swstorage",
      "Recover a plan after a reload",
      "Run python -m http.server 8000 --bind 127.0.0.1 inside the practice folder. Visit http://127.0.0.1:8000, save blocks after each change and reload them on startup. Use a dedicated practice key.",
      "Test the first visit, a saved plan and a malformed practice value. Preserve the unreadable value until the learner chooses how to recover.",
      "Browser local storage associates string values with an origin, which includes the host and port. JSON turns an array into a string and back. Reading can fail if storage is unavailable, or a saved string may no longer match the expected structure. Give the learner a visible warning before replacing an unreadable plan.",
      "const key = 'study-demo:v1';\nfunction readBlocks() {\n  const raw = localStorage.getItem(key);\n  const parsed = raw === null ? [] : JSON.parse(raw);\n  if (!Array.isArray(parsed)) throw Error('Unexpected format');\n  return parsed;\n}\n// Call readBlocks in a try/catch before enabling saves.\n// On a later edit: localStorage.setItem(key, JSON.stringify(blocks));",
      "Which JSON method converts an array into a string?",
      "stringify|stringify()|json.stringify|json.stringify()",
      "JSON.stringify serializes a JavaScript value. JSON.parse reconstructs a value from the string."
    ],
    [
      "swfetch",
      "Load course data over HTTP",
      "Create courses.json containing an array of two course names. Fetch it from the running practice server and display loading, empty, success and failure states.",
      "Capture a successful request and a missing-file response in the Network panel. Add a working Retry button.",
      "A promise represents a future result. Await pauses an async function until the promise settles while the rest of the interface remains available. A server can return an HTTP error as a normal response, so inspect the response before reading its body.",
      "async function courses() {\n  const response = await fetch('./courses.json');\n  if (!response.ok) throw Error('HTTP ' + response.status);\n  const names = await response.json();\n  if (!Array.isArray(names)) throw Error('Expected a list');\n  return names;\n}\ncourses().then(console.log).catch(console.error);",
      "For a 404 response, what Boolean value does response.ok hold?",
      "false",
      "A 404 falls outside the successful 200–299 range. The explicit check routes it to error handling."
    ],
    [
      "swrace",
      "Keep the latest search result",
      "Build a practice course search. Simulate a slow response for the first query and a fast response for the second. Guard the results and error message against an older request finishing last.",
      "Show two queries that finish out of order while the results still match the newest query.",
      "A race occurs when outcomes depend on which asynchronous operation finishes first. Give each search an increasing request number. Before changing the screen, compare that number with the most recent one. Apply the same check to any loading indicator.",
      "let newest = 0;\nasync function search(term, delay) {\n  const mine = ++newest;\n  await new Promise(resolve => setTimeout(resolve, delay));\n  if (mine === newest) console.log(term);\n}\nsearch('Python', 500);\nsearch('Python typing', 50);",
      "Which term reaches the console?",
      "python typing",
      "The second search gets ID 2. When the first finishes, its ID is 1 and the latest ID is still 2."
    ],
    [
      "swtypes",
      "Check the shape of a response",
      "Use a TypeScript playground or a local TypeScript project with strict checks enabled. Model a search result and reject records missing a title before rendering.",
      "Compare a compile-time error from a wrong property name with a runtime rejection of malformed JSON.",
      "A type describes what values may be used at a point in a program. Data from the network begins as unknown because the server can return a different shape. Runtime checks narrow unknown to a supported type. A type assertion alone cannot inspect the downloaded data.",
      "type Course = { title: string };\nfunction isCourse(x: unknown): x is Course {\n  return typeof x === 'object' && x !== null &&\n    'title' in x && typeof x.title === 'string';\n}\nconst result: unknown = { title: 42 };\nif (isCourse(result)) console.log(result.title.toUpperCase());",
      "Does isCourse return true or false for the example?",
      "false",
      "The object has a title key but its value is a number. The final typeof check fails."
    ]
  ]],
  ["React & full-stack AI interfaces", "https://react.dev/learn", [
    [
      "swreact",
      "Build the React study desk",
      "With Node.js and npm installed, scaffold a React TypeScript practice app. Replace src/App.tsx with the example component and open the local URL printed by the development server.",
      "Show two instances of the same component with different topic names and unique headings.",
      "A React component is a function that describes part of the interface. JSX puts markup beside the logic that chooses what to display. Props are values supplied by the parent. The TypeScript annotation says every Topic needs a string called name.",
      "# Terminal\nnpm create vite@latest study-desk -- --template react-ts\ncd study-desk\nnpm install\nnpm run dev\n\n// src/App.tsx\nfunction Topic({ name }: { name: string }) {\n  return <h2>{name}</h2>;\n}\nexport default function App() {\n  return <main><Topic name=\"Vectors\" /><Topic name=\"SQL\" /></main>;\n}",
      "What prop carries the text SQL into Topic?",
      "name",
      "The name attribute supplies the value, and the expression inside the h2 displays it."
    ],
    [
      "swstate",
      "Keep a question in sync with the screen",
      "Build a labeled question field. Display the remaining character count and enable Ask only after the user enters a nonblank question of at most 200 characters.",
      "Try an empty string, three spaces and a short question. Show how the button changes.",
      "State stores information the component must remember between renders. A controlled input displays a value from state and reports edits through onChange. Calculate the remaining length and button status from the current string so they can never drift apart.",
      "import { useState } from 'react';\n\nexport default function App() {\n  const [question, setQuestion] = useState('');\n  return <main>\n    <label>Question\n      <input value={question} maxLength={200}\n        onChange={e => setQuestion(e.target.value)} />\n    </label>\n    <p>{200 - question.length} left</p>\n    <button disabled={!question.trim()}>Ask</button>\n  </main>;\n}",
      "How many characters remain after typing SQL?",
      "197",
      "SQL uses three characters. The interface derives 200 − 3 from the current state."
    ],
    [
      "swmessages",
      "Give each answer a stable identity",
      "Render a transcript using a typed message array. Append a new user question, then a sample answer. Add a button to remove the first message.",
      "Verify that removing the first item leaves the remaining messages paired with their original IDs.",
      "Each message should have a unique ID assigned when it is created. React uses keys to associate list entries across renders. A new array signals an update, and a functional setter reads the latest state when multiple messages arrive together.",
      "type Message = { id: string; text: string };\n// Inside the component:\nconst [log, setLog] = useState<Message[]>([]);\nfunction append(text: string) {\n  const item = { id: crypto.randomUUID(), text };\n  setLog(prev => [...prev, item]);\n}\n// In JSX:\n<ol>{log.map(item => <li key={item.id}>{item.text}</li>)}</ol>",
      "Which JSX attribute identifies each list entry across renders?",
      "key",
      "A stable key follows the message when another item disappears. A position in the array can change."
    ],
    [
      "swservice",
      "Connect an assistant to a local service",
      "Stop earlier practice servers and run npm run build. Inside study-desk, create main.py as shown. In a Python virtual environment install fastapi and uvicorn, then run python -m uvicorn main:app and visit http://127.0.0.1:8000.",
      "Make /api/answer?q=vector return a cited answer. Show the fallback for an unrelated question. Keep this scripted fixture labeled in your demo.",
      "A scripted response makes the product testable before connecting a model. Serving the built UI and API at the same origin lets the browser call a relative path. Register the API route before the static file mount. Rebuild the frontend after changing it and restart Python after server edits.",
      "# main.py\nfrom fastapi import FastAPI\nfrom fastapi.staticfiles import StaticFiles\n\napp = FastAPI()\n\n@app.get(\"/api/answer\")\ndef answer(q: str):\n    if \"vector\" in q.lower():\n        return {\"text\": \"A vector has components.\", \"sources\": [\"Notes §1\"]}\n    return {\"text\": \"No matching notes.\", \"sources\": []}\n\napp.mount(\"/\", StaticFiles(directory=\"dist\", html=True))",
      "How many sources does the response contain for q=databases?",
      "0|zero",
      "That question misses the only matching rule. Returning an empty list makes missing evidence visible."
    ],
    [
      "swground",
      "Make evidence easy to check",
      "Call /api/answer from Ask. Show loading, failure and answer states. For this fixture, add a note labeled Notes §1 containing the sentence ‘A vector has components.’ Let a reader expand the source and compare.",
      "Demonstrate a supported claim, an unsupported question and a retry after a failed request.",
      "A citation is useful when a reader can inspect the passage behind it. Treat the response as unverified until its shape is checked. Render text through JSX and look up passages from known source IDs. A network error and a successful answer with no supporting passage need different messages.",
      "async function ask(q: string) {\n  const url = '/api/answer?' + new URLSearchParams({ q });\n  const res = await fetch(url);\n  if (!res.ok) throw Error('Request failed');\n  const body = await res.json();\n  if (typeof body?.text !== 'string' ||\n      !Array.isArray(body.sources) ||\n      !body.sources.every((v: unknown) => typeof v === 'string'))\n    throw Error('Unexpected answer');\n  return body as { text: string; sources: string[] };\n}",
      "What response field should the UI inspect to list the supporting notes?",
      "sources|body.sources",
      "The text field contains the proposed answer. The sources array identifies the passages the reader should check."
    ],
    [
      "swstream",
      "Stream an answer without corrupting text",
      "Add a practice endpoint before the static mount that yields pieces of a sentence. Decode and append the pieces in the browser. Try spaces, a Hindi word and a mathematical symbol.",
      "Compare the final text character for character with the original. Explain why the number of browser chunks can vary.",
      "A stream transports bytes. A browser can split or combine data independently of words, tokens and server writes. TextDecoderStream buffers incomplete UTF-8 sequences between reads. Accumulate decoded text with a functional state setter to preserve all earlier pieces.",
      "# Python, before app.mount\nimport asyncio\nfrom fastapi.responses import StreamingResponse\n\n@app.get(\"/api/stream\")\ndef stream():\n    async def pieces():\n        for part in [\"Study \", \"गणित\", \" → vectors\"]:\n            yield part\n            await asyncio.sleep(0.3)\n    return StreamingResponse(pieces(), media_type=\"text/plain\")\n\n// Inside an async React handler with a setText state setter:\nconst r = await fetch('/api/stream');\nif (!r.ok || !r.body) throw Error('Stream unavailable');\nconst reader = r.body.pipeThrough(new TextDecoderStream()).getReader();\nfor (;;) {\n  const { value, done } = await reader.read();\n  if (done) break;\n  setText(prev => prev + value);\n}",
      "Which browser class in the example turns streamed bytes into text?",
      "textdecoderstream|textdecoderstream()",
      "TextDecoderStream preserves decoding state across chunks. A fresh decoder for each piece can lose a split character."
    ],
    [
      "swstop",
      "Deliver a study assistant people can interrupt",
      "Add Stop and Retry to the streamed response. Keep partial text labeled Incomplete, clear the pending state on exit and block duplicate requests. Compare the scripted assistant with a local retrieval service if you have one.",
      "Record a one-minute demo covering a cited answer, missing evidence, Stop and Retry. Explain which behavior comes from a fixture.",
      "A ref retains a controller between renders without triggering a render when its value changes. Pass the signal into fetch and call abort to cancel the browser request. Handle cancellation separately from network failure and guard cleanup with request identity. Stopping model computation on the server requires separate cancellation support.",
      "// Import useRef from React. Inside the component:\nconst active = useRef<AbortController | null>(null);\nfunction stop() { active.current?.abort(); }\n\n// Inside the async handler:\nif (active.current) return;\nconst controller = new AbortController();\nactive.current = controller;\ntry {\n  const r = await fetch('/api/stream', { signal: controller.signal });\n  if (!r.ok || !r.body) throw Error('Stream unavailable');\n  // Continue with the reader loop from the streaming lab.\n} catch (err) {\n  if (!controller.signal.aborted) throw err;\n  // Mark this response incomplete.\n} finally {\n  if (active.current === controller) active.current = null;\n}",
      "Which controller method does Stop call?",
      "abort|abort()",
      "Calling abort signals cancellation to fetch and response-body reads that use this controller."
    ]
  ]],
  ["Software design, testing & reliability", "https://playwright.dev/docs/intro", [
    [
      "swcontract",
      "Specify the assistant’s behavior",
      "Write a short issue for adding course filters to the study assistant. Include an example request, response, empty result and failure. Agree on what the reader sees in each case.",
      "Ask a peer to implement the empty-state message from the issue alone. Record the ambiguity you removed.",
      "An interface contract states what data crosses a boundary and what each side promises. Examples make edge cases testable before anyone writes code. Keep optional fields backward compatible so an existing client can continue reading the response during a rollout.",
      "Request   GET /api/answer?q=vector&course=math\nFound     200 {\"text\":\"A vector has components.\",\"sources\":[\"Notes §1\"]}\nNo match  200 {\"text\":\"No matching notes.\",\"sources\":[]}\nOffline   503 {\"detail\":\"Notes unavailable\"}\n\nAcceptance test\nGiven the notes service is offline\nWhen the student asks a question\nThen the UI offers Retry and preserves the question",
      "Which status code does this contract use when the notes service is offline?",
      "503|http 503",
      "The contract reserves 503 for an unavailable dependency. A valid search with no matches still returns 200."
    ],
    [
      "swadapter",
      "Separate retrieval from presentation",
      "Extract a pure function that formats an answer. Pass in a lookup function, then swap a tiny dictionary for a different implementation without changing the output shape.",
      "Run the same three examples against two implementations. Describe which code would change when a model replaces the fixture.",
      "A pure calculation produces its result from its inputs without editing external state. Dependency injection passes a component the function it needs, which lets tests supply a predictable substitute. The HTTP handler can focus on request parsing while a separate function owns the response format.",
      "# answers.py\ndef present(hit):\n    if hit is None:\n        return {\"text\": \"No matching notes.\", \"sources\": []}\n    text, source = hit\n    return {\"text\": text, \"sources\": [source]}\n\ndef answer(q, lookup):\n    return present(lookup(q.strip().lower()))\n\nnotes = {\"vector\": (\"A vector has components.\", \"Notes §1\")}\nprint(answer(\" VECTOR \", notes.get))",
      "Which function in this example formats the response?",
      "present|present()",
      "The present function constructs both response shapes. The supplied lookup can change independently."
    ],
    [
      "swunit",
      "Write a regression test before a fix",
      "In the practice environment install pytest. Create test_answers.py beside answers.py. Add a test that reproduces a bug when a search contains repeated spaces, then fix normalization in answer.",
      "Capture a failing test and the passing rerun with python -m pytest -q. Keep a test for missing evidence.",
      "A regression test preserves a concrete bug as an example future changes must still handle. Arrange the inputs, exercise one behavior and assert the visible result. A small test localizes the failure before a browser or real model enters the picture.",
      "from answers import answer\n\ndef test_internal_spaces():\n    lookup = {\"dot product\": (\"A scalar.\", \"Math §2\")}.get\n    result = answer(\"Dot   product\", lookup)\n    assert result[\"sources\"] == [\"Math §2\"]\n\ndef test_missing():\n    assert answer(\"unknown\", {}.get)[\"sources\"] == []\n\n# After seeing a failure, try this normalization in answer:\n# normalized = \" \".join(q.lower().split())",
      "Which string method turns a phrase into a list of words when called without arguments?",
      "split|split()",
      "Calling split without an argument groups consecutive whitespace. Joining those words with one space produces the desired key."
    ],
    [
      "swbrowser",
      "Test a real learner journey",
      "In the practice app, initialize Playwright with npm init playwright@latest. Add an assistant.spec.ts test in the tests directory. Start the built app on port 8000 and run npx playwright test assistant.spec.ts.",
      "Show passing checks for both a sourced response and an unknown question. Rename the Ask button and inspect which check fails.",
      "A browser test verifies that the rendered interface and service work together. Locators based on visible labels and roles exercise the controls people use. A retrying assertion waits for the expected outcome within its time limit, which makes it less sensitive to machine speed.",
      "import { test, expect } from '@playwright/test';\n\ntest('a student can inspect evidence', async ({ page }) => {\n  await page.goto('http://127.0.0.1:8000');\n  await page.getByLabel('Question').fill('vector');\n  await page.getByRole('button', { name: 'Ask' }).click();\n  await expect(page.getByText('Notes §1')).toBeVisible();\n});",
      "Which locator in this test finds the field through its label?",
      "getbylabel|getbylabel()|page.getbylabel",
      "getByLabel follows the association between the visible Question label and its form control."
    ],
    [
      "swreview",
      "Hand off a change for review",
      "In a practice Git repository, prepare a focused branch for the whitespace fix. Write a draft pull request with the original failure, the design choice and the command a reviewer can run.",
      "Show a small diff containing the fix and test. Write one reviewer question and a response supported by the test results.",
      "A focused change helps another person verify its intent. Compare your branch with its starting point to spot accidental edits. A useful review checks the behavior, names a risk and suggests an example that would expose it. Keep unrelated formatting changes in a separate branch.",
      "git switch -c fix/topic-spacing\n# Edit the two files.\ngit add answers.py test_answers.py\ngit diff --cached\npython -m pytest -q\ngit commit -m \"Normalize spacing in topic queries\"\ngit diff main...HEAD\n\nReviewer question\nDoes a tab between words work too?\nEvidence\nAdd \"dot\\tproduct\" to the normalization test.",
      "Which git diff option shows the changes staged for the next commit?",
      "--cached|--staged|cached|staged",
      "Both --cached and --staged compare the staged changes against the last commit."
    ],
    [
      "swbudget",
      "Measure the slowest study sessions",
      "Collect 20 response times from the fixture, including a slow scenario. Measure time to first visible text and time to completion separately. Add a timeout and a manual Retry action.",
      "Report both p95 values, the number of timeouts and how the UI recovers. Explain why a short sample needs caution.",
      "A median describes the middle observation, while a high percentile exposes delays that a minority experience. The nearest-rank p95 selects the value at the ceiling of 0.95 times the sample size in sorted order, counting from one. A timeout bounds waiting. Keep retry attempts limited because repeated model calls can consume additional resources.",
      "from math import ceil\n\ndef p95(values):\n    if not values:\n        raise ValueError(\"Need at least one timing\")\n    return sorted(values)[ceil(0.95 * len(values)) - 1]\n\nms = [110] * 18 + [440, 900]\nprint(p95(ms))",
      "What p95 in milliseconds does the worked example print?",
      "440|440 ms|440ms",
      "With 20 observations the selected rank is 19. The 19th value is 440 and the maximum is 900."
    ],
    [
      "swrelease",
      "Run a release rehearsal",
      "Create a repeatable local release check for the assistant. Build the UI, run Python tests, start the fixture and run the browser tests. Simulate a broken response, then restore the previous working build in a separate practice directory.",
      "Keep a release note with the commit ID, test results, latency sample, one known limitation and a verified rollback step. Record a short portfolio walkthrough.",
      "Continuous integration runs repeatable checks on proposed changes. A release candidate should be traceable to its source revision and dependency versions. Keep a known working build available so a failed check has a clear recovery path. Distinguish simulated model behavior from measured model quality in the demo.",
      "# Terminal A, with the practice environment active\ngit rev-parse --short HEAD\nnpm ci\nnpm run build\npython -m pytest -q\npython -m uvicorn main:app\n\n# Terminal B, after the service is ready\nnpx playwright test assistant.spec.ts\n\nDecision rule\nIf the cited-answer test fails, hold the release.\nRun the same check against the previous build.",
      "Under this rule, should a candidate with a failing citation test ship or be held?",
      "held|hold|be held",
      "The test protects the central promise of the assistant. Rechecking a known working version verifies that recovery still works."
    ]
  ]]
];
