// Stable lesson IDs keep evidence attached when lessons are reordered.
window.engineeringPath = [
  ["Python foundations", "https://docs.python.org/3/tutorial/", [
    ["cli","Build your first Python script","Create a folder and a virtual environment. Write a script that asks for a subject and minutes studied, then prints a summary. Run it from a terminal twice.","Show two runs with different inputs. Explain the difference between a string and an integer."],
    ["flow","Turn repetition into functions","Read a list of study blocks. Use a loop, a dictionary and a function to group minutes by subject. Skip invalid rows.","Test an empty list, a repeated subject and a negative duration. Explain each branch."],
    ["files","Save a study log","Use pathlib and JSON to store sessions between runs. Catch missing files separately from broken JSON. Add type hints.","Restart the program and recover yesterday’s sessions. Demonstrate how a corrupt file is handled."],
    ["tools","Practice Git and the shell","Initialize a repository, ignore the virtual environment, create a feature branch and add command-line flags. Resolve a practice merge conflict.","Show the history, a clean working tree and a README another student could follow."],
    ["tests","Debug with tests","Split the log into modules. Write pytest cases for input parsing and aggregation. Reproduce a failure and inspect its traceback.","Save a failing example and the fix. Run the suite in a clean environment."]
  ]],
  ["Algorithms & computer science", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", [
    ["hash","Compare arrays and hash maps","Solve a pair-sum problem by enumeration and then with a dictionary. Trace duplicates by hand.","Explain the time and space costs and reproduce both solutions from memory."],
    ["pointers","Trace windows and binary search","Write a sliding window for a substring with unique characters and a binary search for the first matching index.","State each loop invariant. Test duplicates and empty inputs."],
    ["graphs","Traverse trees and graphs","Implement stack-based DFS and queue-based BFS. Use a visited set for cycles. Find a shortest path in an unweighted graph.","Draw the queue after each visit and explain why the path is shortest."],
    ["dp","Design a recurrence","Solve a minimum-cost path with recursion, memoization and tabulation. Compare memory use.","Define the state, transitions and base cases on a tiny grid."],
    ["systems","Follow a web request","Sketch DNS, TCP, TLS, HTTP, a server process, disk and memory. Run a local HTTP server and inspect a request.","Explain where a timeout could occur and how a process differs from a thread."]
  ]],
  ["Math & data", "https://www.khanacademy.org/math/linear-algebra", [
    ["vectors","Work with vectors and matrices","Compute dot products, norms and a matrix product by hand. Reproduce them using NumPy and check array shapes.","Illustrate cosine similarity with two related vectors and an orthogonal vector."],
    ["stats","Measure uncertainty","Simulate coin flips with a fixed random seed. Track mean, variance and conditional probability. Compare sample sizes.","Plot sample means from repeated trials and explain the spread."],
    ["grad","Implement gradient descent","Fit a line to ten points. Derive the squared-error gradient and compare it with a finite difference.","Show a loss curve for two learning rates. Explain one divergence."],
    ["clean","Clean a real dataset","Load a public CSV with pandas. Audit nulls, duplicates, units and outliers. Plot a distribution and a relationship.","Publish a data dictionary, three quality checks and one limitation."],
    ["sql","Query relational data","Design students, courses and enrollments tables in a practice database. Write joins, aggregates and a window function.","Find top performers per course and explain a query plan before and after an index."]
  ]],
  ["Backend engineering", "https://fastapi.tiangolo.com/tutorial/", [
    ["api","Design a FastAPI service","Expose the study log through typed request and response models. Implement creation, listing and paging.","Demonstrate valid requests, validation errors and missing records."],
    ["pg","Add PostgreSQL storage","Use a disposable development database for your practice service. Add constraints, transactions and a reversible migration.","Prove duplicate inputs are handled and a failed transaction rolls back."],
    ["async","Handle slow dependencies","Call a fake slow service with an async client. Bound concurrency, timeouts and retries. Log request IDs.","Measure median and tail latency under a repeatable load."],
    ["upstream","Contribute to a shared codebase","Read a Python project’s contribution guide. Reproduce an open issue locally, ask about scope and add a focused regression test.","Save a patch, test command and short explanation of the behavior. Submit for review when it fits the project."],
    ["shipapi","Ship a portfolio API","Add user isolation to the practice service, integration tests, Docker Compose and continuous integration. Document local startup.","Link a public demo or repo with ten passing tests, a diagram and a reproducible setup."]
  ]],
  ["Machine learning", "https://scikit-learn.org/stable/getting_started.html", [
    ["split","Define a prediction task","Pick a target and the exact time a prediction would be made. Reserve a test set before fitting transformations.","Describe the split, a possible leakage source and a naive baseline."],
    ["models","Train and compare models","Build a preprocessing pipeline. Compare linear or logistic regression to a tree ensemble with cross-validation.","Report validation scores and variation across folds against the baseline."],
    ["metrics","Choose an operating threshold","For a classification task, plot precision and recall. Inspect false positives and negatives. Define the cost of each.","Explain a threshold choice and report performance on an overlooked subgroup."],
    ["repro","Package an experiment","Fix seeds, pin dependencies and version your dataset. Evaluate once on held-out data after selection.","Reproduce results with one command and write a model card with limits."]
  ]],
  ["Deep learning", "https://pytorch.org/tutorials/beginner/basics/intro.html", [
    ["tensor","Learn tensors and autograd","Create a linear layer in PyTorch. Trace batches, dimensions and gradients. Compare a derivative by hand.","Explain the shapes and why gradients need clearing between steps."],
    ["train","Train a neural network","Build a tiny image classifier. Overfit one batch, then use a validation loop, regularization and checkpoints.","Plot training and validation curves. Reload the best checkpoint for inference."],
    ["attention","Implement attention","Tokenize a few sentences. Construct queries, keys and values, then apply scaled dot products, masking and softmax.","Visualize weights and check that masked positions have zero probability."],
    ["adapt","Compare adaptation strategies","Use a small pretrained encoder on labeled text. Compare frozen features, fine-tuning and a simple baseline.","Report accuracy, training time, memory and examples where adaptation hurt."]
  ]],
  ["LLMs, retrieval & evaluation", "https://huggingface.co/learn/llm-course/chapter1/1", [
    ["infer","Profile local inference","Run a small model that fits your hardware. Compare context lengths and quantization settings on fixed prompts.","Record peak memory, time to first token, tokens per second and quality tradeoffs."],
    ["struct","Validate model outputs","Define a schema for extracting fields from course notes. Handle missing information, malformed JSON and retries.","Run ten examples and report exact field accuracy and invalid responses."],
    ["retrieve","Build a retrieval benchmark","Index documentation from a public repo. Compare keyword and embedding retrieval across two chunk sizes.","Label relevant sources for 20 questions and measure hit rate at five."],
    ["rag","Build a cited code assistant","Generate answers from retrieved passages with file references. Include questions without answers and test abstention.","Publish example traces, citation checks and an error analysis separating retrieval from generation."],
    ["agent","Constrain tool use","Wrap a read-only search tool in a bounded loop. Validate arguments, limit steps and treat retrieved instructions as untrusted text.","Show a test for tool failure, a conflicting document and a loop that terminates safely."]
  ]],
  ["Production AI & interviews", "https://fullstackdeeplearning.com/course/2022/", [
    ["eval","Automate model evaluations","Create a versioned regression set with easy, ambiguous and unanswerable cases. Compare prompts using a written rubric.","Set pass criteria and show one regression caught before release."],
    ["deploy","Serve and observe the model","Containerize the assistant. Add tracing with redaction, request budgets, monitoring, a fallback and rollback instructions.","Publish a demo with p95 latency, cost per request and a tested failure path."],
    ["monitor","Investigate performance drift","Simulate new traffic with a different mix of questions. Compare retrieval, answer quality and latency by segment against last week’s baseline.","Write an incident report with the first warning signal, a rollback criterion and a follow-up evaluation."],
    ["design","Practice AI system design","Sketch ingestion, indexing, serving and evaluation for a campus search product. Estimate capacity and discuss fresh data and permissions.","Record a ten-minute design review and justify three tradeoffs."],
    ["portfolio","Prepare for interviews","Pin your API and retrieval projects. Write one measurable résumé bullet per project, record short demos and practice a debugging story.","Save both demo links, a one-page résumé and feedback from a mock interview."]
  ]]
];
