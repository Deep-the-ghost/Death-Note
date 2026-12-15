// Each existing checkpoint adds a mini lesson, example and graded recall prompt.
// Multiple accepted answers are separated by | and are matched case-insensitively.
window.coreLessons = {
  cli: [
    "Install Python 3 from python.org if you need it, then open PowerShell in your Documents folder. The commands below create a project and a private Python environment so later packages stay together. Save the middle block as study.py in that folder using a text editor. Input arrives as text, so int converts a whole number before we do arithmetic.",
    String.raw`# PowerShell. If py is unavailable, replace py -3 with python.
mkdir study-lab
cd study-lab
py -3 -m venv .venv

# study.py
subject = input("Subject? ").strip()
minutes = int(input("Minutes? "))
print(f"{subject}: {minutes} min, {60 - minutes} left in an hour")

# PowerShell. Run once with SQL and 20, again with Math and 35.
.\.venv\Scripts\python.exe study.py`,
    "What number does the Math run report as minutes left?",
    "25",
    "Converting the text “35” to an integer lets Python subtract 35 from 60. Try entering a word to see the conversion fail."
  ],
  flow: [
    "A function packages an operation so you can reuse it with different inputs. Build a dictionary whose keys are subject names and whose values are running minute totals. Each loop unpacks one pair, skips unusable values with continue and looks up zero when a key is missing. Keep example calls inside the main guard so importing this file in a test stays quiet.",
    String.raw`# totals.py
def totals(rows):
    result = {}
    for subject, minutes in rows:
        if not subject or type(minutes) is not int or minutes <= 0:
            continue
        result[subject] = result.get(subject, 0) + minutes
    return result

if __name__ == "__main__":
    print(totals([("SQL", 20), ("SQL", -5), ("SQL", 10)]))`,
    "How many SQL minutes does the example count?",
    "30",
    "The negative row hits continue. The first valid row starts at zero, and the last adds ten to twenty."
  ],
  files: [
    "JSON stores basic values such as lists and dictionaries as text. Path reads that text and json.loads rebuilds the Python values. A missing file is normal on first use, while malformed JSON means you should stop and preserve the old contents for inspection. A type hint describes the expected return value, so check the actual shape before using it.",
    String.raw`# log.py
from pathlib import Path
import json
path = Path("sessions.json")

def load() -> list[dict]:
    try:
        rows = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return []
    except json.JSONDecodeError as error:
        raise ValueError("Check sessions.json") from error
    if not isinstance(rows, list) or not all(isinstance(r, dict) for r in rows):
        raise ValueError("Expected a list of records")
    return rows

rows = load()
rows.append({"subject": "SQL", "minutes": 20})
path.write_text(json.dumps(rows, indent=2), encoding="utf-8")
print(len(rows))`,
    "Starting with no file, what does the second successful run print?",
    "2",
    "The first run saves one record. The next run loads that list and appends a second record."
  ],
  tools: [
    "Git records staged snapshots as commits, and a branch gives you a separate line of work. Install Git, open a fresh PowerShell in study-lab and create a .gitignore containing .venv/ and sessions.json on separate lines. Use argparse in study.py to accept --subject, then change the same line of a practice README on two branches. For a conflict, edit the file to keep the intended text, remove conflict markers, stage it and commit.",
    String.raw`# In study.py, replace the subject input
import argparse
parser = argparse.ArgumentParser()
parser.add_argument("--subject", required=True)
subject = parser.parse_args().subject

# PowerShell. Commit the original script before the change above.
git init -b main
git add .gitignore study.py totals.py
git commit -m "Start study log"
git switch -c flags
# Now make the edit above, save the file and test it.
.\.venv\Scripts\python.exe study.py --subject SQL
git add study.py
git commit -m "Accept a subject flag"
git switch main
git merge flags
git log --oneline --graph
git status`,
    "Which Git subcommand stages the resolved README?",
    "add|git add",
    "git add puts the resolved contents in the index. The next git commit records that snapshot."
  ],
  tests: [
    "A test gives a function a specific input and compares the result with an expectation. Start with a case that fails, read the last assertion and work upward to the function call. If the error is in parsing, extract a small parser from study.py so you can test it without typing into a prompt. Add each bug you fix to the test suite.",
    String.raw`# test_totals.py
from totals import totals

def test_empty():
    assert totals([]) == {}

def test_negative_minutes_are_skipped():
    assert totals([("SQL", -2)]) == {}

def test_repeat():
    assert totals([("SQL", 2), ("SQL", 5)]) == {"SQL": 7}

# PowerShell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q`,
    "If a bug overwrites earlier minutes, what SQL total would test_repeat receive?",
    "5",
    "Overwriting assigns the second value directly. The expected total of seven needs the previous value as well."
  ],
  hash: [
    "Trying every pair takes up to n(n−1)/2 comparisons, which grows quadratically. Instead, remember the index of each number you have already seen. At each step, look for the missing partner before storing the current number to avoid using an element twice. With average constant-time dictionary operations, this takes linear time and up to linear extra space.",
    String.raw`def pair(values, target):
    seen = {}
    for i, value in enumerate(values):
        partner = target - value
        if partner in seen:
            return seen[partner], i
        seen[value] = i
    return None

print(pair([3, 3, 8], 6))`,
    "At which zero-based index does the function first find a partner?",
    "1",
    "Index zero stores the first 3. At index one, the dictionary already contains a 3 at a different position."
  ],
  pointers: [
    "An invariant is a fact you keep true after each step. In a unique-character window, move the left boundary past a repeated character only when it lies inside the current window. In lower-bound binary search, everything before lo is smaller than the target and everything at or after hi is at least the target. Check the resulting position for equality to distinguish an exact match from an insertion point.",
    String.raw`def first(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo if lo < len(a) and a[lo] == target else -1

# Unique window for "abba"
# a → ab → b → ba
# For char c at i, left = max(left, last.get(c, -1) + 1)
# Then set last[c] = i`,
    "What index does first([1, 3, 3, 3, 8], 3) return?",
    "1",
    "Equality moves hi left to preserve earlier matches. The final index points at the first 3."
  ],
  graphs: [
    "A graph stores nodes and the links between them. A stack explores a branch deeply, while a first-in, first-out queue explores neighbors in increasing numbers of hops. Mark a node when you queue it to prevent cycles from adding duplicates. For equal-cost edges, the first visit gives a shortest distance, and storing each node’s parent lets you reconstruct its path.",
    String.raw`from collections import deque
g = {"A": ["B", "C"], "B": ["D"], "C": ["A", "D"], "D": []}
queue, distance = deque(["A"]), {"A": 0}
while queue:
    u = queue.popleft()
    for v in g[u]:
        if v not in distance:
            distance[v] = distance[u] + 1
            queue.append(v)
print(distance)`,
    "How many hops separate A and D along a shortest path?",
    "2",
    "A reaches B and C in one hop. Either one reaches D in the next hop."
  ],
  dp: [
    "For moves right or down, every path to a cell must arrive from above or from the left. Define the state as the smallest total cost to reach that cell, including its own cost. A recursive solution revisits subproblems, memoization caches each answer, and tabulation fills a table in dependency order. Keep only one row of totals when you only need the final cost.",
    String.raw`Costs                 Best totals
1   4   1             1   5   6
2   1   3             3   4   7

Start with best[0][0] = 1.
First row and column use running sums.
Elsewhere:
best[r][c] = cost[r][c] + min(best[r-1][c], best[r][c-1])`,
    "If the bottom-right cost changes from 3 to 5, what is the new minimum total?",
    "9",
    "The two preceding totals stay at 6 and 4. The cheaper path adds 5 to 4."
  ],
  systems: [
    "A typical new HTTPS connection over TCP starts with DNS resolving the host, TCP connecting, and TLS establishing an encrypted channel. HTTP then carries a request and response. A server process has its own address space, and threads in it can share memory while working on separate requests. A slow disk read or exhausted worker pool can delay a response even after a connection succeeds.",
    String.raw`# PowerShell in a new folder containing only a sample index.html
py -3 -m http.server 8000 --bind 127.0.0.1

# Open http://127.0.0.1:8000/ in a browser.
# Inspect the Network tab after reloading.
# Observe GET / and the response status.
# This local HTTP example uses a literal IP and no TLS.
# Press Ctrl+C in PowerShell to stop the server.`,
    "Which protocol resolves a domain name into an IP address?",
    "DNS|domain name system",
    "A literal address skips the host-name lookup. A domain name usually needs a DNS answer, which may already be cached."
  ],
  vectors: [
    "A vector can encode features such as counts of Python and SQL exercises. The dot product sums pairwise products, and the Euclidean norm is the square root of a vector’s dot product with itself. For nonzero vectors, cosine similarity divides the dot product by both norms to compare directions. Stacking vectors as rows lets one matrix multiplication score several candidates.",
    String.raw`# Install with python -m pip install numpy in the active environment
import numpy as np
query = np.array([3., 4.])
rows = np.array([[6., 8.], [-4., 3.]])
scores = rows @ query
lengths = np.linalg.norm(rows, axis=1)
print(scores)  # [50.  0.]
print(scores / (lengths * np.linalg.norm(query)))  # [1. 0.]`,
    "What is the Euclidean norm of the query vector?",
    "5",
    "The squared length is 3² + 4² = 25. Taking its square root gives five."
  ],
  stats: [
    "Encode heads as 1 and tails as 0 so the sample mean estimates the probability of heads. Variance measures average squared deviation from the mean. For independent flips, the spread of the sample mean shrinks in proportion to one over the square root of the number of flips. To estimate a conditional probability, restrict the denominator to trials that meet the condition.",
    String.raw`import numpy as np
rng = np.random.default_rng(7)
for n in [10, 1000]:
    flips = rng.integers(0, 2, size=(500, n))
    means = flips.mean(axis=1)
    print(n, means.mean(), means.var(), means.std())
    first_heads = flips[:, 0] == 1
    print(flips[first_heads, 1].mean())  # second head given first head
# Plot a histogram of means for each n on the same horizontal scale.`,
    "How many times smaller is the theoretical standard deviation at 1,000 flips than at 10?",
    "10|10x|10 times",
    "The sample size increases by a factor of 100. Its square root is 10, so the typical spread drops tenfold."
  ],
  grad: [
    "Fit a line by predicting w times x plus b and averaging the squared errors. The slope derivative is twice the mean of error times x, and the intercept derivative is twice the mean error. Subtract a small multiple of each derivative to move downhill. Verify a derivative by nudging the parameter a tiny amount in both directions and dividing the loss difference by twice the nudge.",
    String.raw`import numpy as np
x = np.arange(10, dtype=float)
y = 2*x + 1
w, b, rate = 0., 0., 0.01
for step in range(100):
    error = w*x + b - y
    loss = (error**2).mean()
    dw, db = 2*(error*x).mean(), 2*error.mean()
    w -= rate * dw
    b -= rate * db
    print(step, loss)
# Restart with rate = 0.1 and compare.`,
    "For a parameter of 2, gradient of −4 and learning rate of 0.25, what is the updated value?",
    "3|3.0",
    "Subtracting a negative step increases the parameter. Two minus negative one is three."
  ],
  clean: [
    "A data dictionary records each column’s meaning, units and allowed values. Count missing values and duplicate keys before making changes, then investigate unusual rows against the source. Two rows can have the same values for legitimate reasons, so decide what uniquely identifies an observation. Preserve the raw file and write down every cleaning rule.",
    String.raw`import pandas as pd
from io import StringIO
sample = """session,minutes,score
a,30,70
b,,75
c,45,85
c,45,85"""
df = pd.read_csv(StringIO(sample))
print(df.isna().sum())
print(df.duplicated("session").sum())
print(df.describe())
# Replace StringIO(sample) with a CSV path for the lab.
# With matplotlib installed, try df.plot.scatter(x="minutes", y="score").`,
    "How many rows have missing minutes before cleaning?",
    "1|one",
    "Session b has a blank duration. The repeated c row is a separate quality issue."
  ],
  sql: [
    "Represent students and courses in separate tables with stable primary keys. An enrollments table links them through foreign keys, with a unique student and course pair for each enrollment. A join brings names into each result, and a window function ranks students within their course while retaining individual rows. Compare query plans on the same sample data before and after adding an index on course and score.",
    String.raw`-- Practice schema: students(id, name), enrollments(student_id, course_id, score)
WITH ranked AS (
  SELECT e.course_id, s.name, e.score,
         DENSE_RANK() OVER (
           PARTITION BY e.course_id ORDER BY e.score DESC
         ) AS place
  FROM enrollments e JOIN students s ON s.id = e.student_id
  WHERE e.score IS NOT NULL
)
SELECT * FROM ranked WHERE place = 1;

-- For a course average, group by course_id and select AVG(score).`,
    "For a single course with scores 92, 92 and 87, how many rows pass the filter?",
    "2|two",
    "Both students with 92 receive rank one. The student with 87 receives rank two."
  ],
  api: [
    "HTTP methods describe what a client wants to do, and a typed request model defines valid input. Give each created session an ID, use a response model to specify public fields, and return a clear status for missing records. For pagination, apply a stable ordering before taking a slice. This first version stores rows in memory, so restarting it clears the sample data.",
    String.raw`# Install fastapi and uvicorn in your practice environment.
# Save as api.py, then run python -m uvicorn api:app
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
app, rows = FastAPI(), []

class Block(BaseModel):
    minutes: int = Field(gt=0)

@app.post("/blocks", status_code=201)
def add(item: Block):
    rows.append(item)
    return {"id": len(rows), "minutes": item.minutes}

@app.get("/blocks/{index}")
def read(index: int) -> Block:
    if not 1 <= index <= len(rows):
        raise HTTPException(404, "Missing block")
    return rows[index - 1]

# Try both routes in http://127.0.0.1:8000/docs`,
    "With one row stored, which HTTP status does GET /blocks/2 return?",
    "404|404 not found",
    "The ID is outside the valid range. The route raises the explicit missing-record error."
  ],
  pg: [
    "Use a disposable practice database for this exercise. Constraints enforce rules even when two clients write at the same time. A transaction groups statements so a rollback discards all its changes together. For a reversible migration, record the previous schema, apply one small change, then rehearse the reverse change on a fresh copy of your test fixture.",
    String.raw`-- Given a fresh practice table named blocks with unique id
-- and a CHECK constraint requiring minutes > 0:
BEGIN;
INSERT INTO blocks (id, minutes) VALUES (1, 20);
INSERT INTO blocks (id, minutes) VALUES (1, 35);
-- The duplicate key fails. Issue the next command separately.
ROLLBACK;
SELECT COUNT(*) FROM blocks;
-- Try again with IDs 1 and 2, then COMMIT instead.`,
    "Starting from an empty table, how many rows remain after the rollback?",
    "0|zero",
    "The successful first insert was still part of the transaction. Rolling it back discards that insert too."
  ],
  async: [
    "An async function can yield control while it waits, letting other requests make progress. A semaphore caps simultaneous operations, and a timeout bounds how long each attempt may wait. Retry only safe operations on transient failures, with a limit and a delay. Log a request ID, elapsed time and outcome for every call, then compare median latency with the slowest tail.",
    String.raw`import asyncio

async def main():
    slots = asyncio.Semaphore(2)
    async def fetch(i):
        async with slots:
            await asyncio.wait_for(asyncio.sleep(0.2), timeout=1)
            print("finished", i)
    await asyncio.gather(*(fetch(i) for i in range(6)))

asyncio.run(main())
# Replace sleep with a fake service whose delay varies by ID.`,
    "With two slots, how many waves of equal-length calls do six requests need?",
    "3|three",
    "Two calls can wait concurrently. Six calls need three waves, or roughly 0.6 seconds plus overhead in this example."
  ],
  upstream: [
    "Start with a project whose contribution guide you can follow and a behavior you can explain. Reproduce the issue on an unchanged checkout with the smallest input that exposes it. Turn that example into a regression test, verify it fails for the intended reason, then make the smallest useful correction. Explain the before and after behavior in your patch summary.",
    String.raw`# Example bug: the library drops valid zero-minute entries.
def keep_recorded(values):
    return [v for v in values if v]

def test_keeps_zero():
    assert keep_recorded([0, None, 4]) == [0, 4]

# First run: python -m pytest -q -k keeps_zero
# Proposed condition: if v is not None
# Repeat the targeted test, then run the full suite.`,
    "Which valid number does the original function accidentally discard?",
    "0|zero",
    "Python treats zero as false in an if condition. Testing explicitly for None preserves a recorded zero."
  ],
  shipapi: [
    "A repeatable API demo needs a documented startup command, isolated test fixtures and predictable error responses. Use Compose to start the practice service and its database, wait for a readiness check and run the same integration tests in continuous integration. Give test users independent records and verify that each sees only their own rows. Keep sample data fictional and configuration values outside the repository.",
    String.raw`Example integration test matrix
Create a valid block           → 201 and a new ID
Submit negative minutes        → validation error
Read the new block as owner    → 200 with expected minutes
List blocks as a second user   → empty list
Restart the API, keep storage  → original block still exists

Typical local commands with services named api and db
docker compose up -d --build
docker compose exec api python -m pytest -q`,
    "If only the first user added a block, how many blocks should the second user see?",
    "0|zero",
    "The list endpoint should scope its results to the current account. A shared store can still provide isolated user views."
  ],
  split: [
    "Write down when you will make the prediction, what you want to predict and which facts are available at that time. A feature leaks information when it would only become known later. For future events, reserve the newest period for testing and fit all transformations on training data. Compare against a simple rule that uses the same information cutoff.",
    String.raw`Task: predict next-week project completion on Monday.
Inputs available: tasks remaining on Monday, past completion rate.
Exclude: Friday’s final task count and submission timestamp.

Weeks 1–8    training
Weeks 9–10   validation for choosing a model
Weeks 11–12  final held-out test

Baseline: predict the most frequent training label.`,
    "Which split should you use to choose between two candidate models?",
    "validation|validation set|validation split",
    "Validation guides model selection. The untouched test period estimates how the selected approach performs on later data."
  ],
  models: [
    "A model learns patterns from training examples, while preprocessing converts raw features into usable inputs. Put transformations inside a pipeline so every validation fold gets a scaler fitted only on that fold’s training rows. Compare a linear decision rule with a forest of decision trees using the same splits and metric. The example assumes independent rows, so switch to time-ordered folds for forecasting.",
    String.raw`from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier

X, y = load_iris(return_X_y=True)
linear = make_pipeline(StandardScaler(), LogisticRegression())
forest = RandomForestClassifier(random_state=7)
for model in (linear, forest):
    scores = cross_val_score(model, X, y, cv=5)
    print(scores.mean(), scores.std())`,
    "With five equally sized folds, what fraction of the rows trains each fitted model?",
    "4/5|0.8|80%|four fifths",
    "One fold supplies validation rows and the other four supply training rows. Each fold takes a turn as the validation set."
  ],
  metrics: [
    "Convert a model score to a yes or no prediction with a threshold. Precision measures how many positive predictions are correct, and recall measures how many actual positives you found. Choose the threshold on validation data by comparing the cost of false alarms and missed cases. Check smaller groups separately because aggregate results can hide large differences.",
    String.raw`A reminder system flags 10 students.
8 flagged students actually need reminders.
4 more students needed reminders but were missed.

Precision = 8 / 10 = 80%
Recall    = 8 / (8 + 4) ≈ 67%

If each false alarm costs 1 point and each miss costs 3,
total cost = 2 × 1 + 4 × 3 = 14.`,
    "How many false positives did the reminder system produce?",
    "2|two",
    "Ten alerts went out and eight were correct. The remaining two alerts were unnecessary."
  ],
  repro: [
    "Record the exact code revision, input data version, split, settings and package versions for every run. A fixed seed helps reproduce random choices, although hardware and numerical libraries can still affect results. Freeze the selection procedure before opening the final test set. Summarize the intended use, failure cases and evaluation data in a short model card.",
    String.raw`Example experiment record
code revision     7eb21ac
training data     study-blocks-v3
validation dates  weeks 9–10
seed              17
model             logistic regression, C=1
selection metric  validation F1
command           python train.py --config run17.json

Repeat the command in a clean environment.
Compare the input hash, split IDs and metrics with the saved record.`,
    "If all runs use seed 17 but the CSV changes, is the input dataset identical?",
    "no|n|false",
    "A seed controls a sequence of random choices. It cannot reconstruct an older file, so retain an identifiable dataset version."
  ],
  tensor: [
    "A tensor is a multidimensional array, and its shape tells you what each axis represents. A linear layer mixes input features into output features while preserving the batch size. Autograd records operations so a backward pass can compute how a loss changes with each parameter. Gradients accumulate until you clear them, which is useful when you deliberately combine several batches.",
    String.raw`import torch
layer = torch.nn.Linear(3, 2)
batch = torch.ones(4, 3)
print(layer(batch).shape)  # 4 samples, 2 features each

w = torch.tensor(3., requires_grad=True)
loss = w ** 2
loss.backward()
print(w.grad)  # 6, because d(w²)/dw = 2w
# Recompute a fresh loss and call backward again
(w ** 2).backward()
print(w.grad)`,
    "What gradient value is printed by the second backward pass?",
    "12|12.0|twelve",
    "The new derivative adds six to the six already stored. In a normal training loop, clear gradients before each independent update."
  ],
  train: [
    "First check that a small network can memorize a single training batch. If it cannot, inspect your labels, dimensions and parameter updates before increasing model size. Train on all batches, then switch to evaluation mode and measure validation loss with gradient tracking off. Save the checkpoint with the best validation score and watch for training loss falling while validation loss rises.",
    String.raw`# Assume batches of images shaped [N, 1, 28, 28] and labels 0–9.
import torch
from torch import nn
net = nn.Sequential(nn.Flatten(), nn.Linear(784, 64),
                    nn.ReLU(), nn.Dropout(0.2), nn.Linear(64, 10))
opt = torch.optim.Adam(net.parameters(), lr=0.001)
loss_fn = nn.CrossEntropyLoss()

def train_step(images, labels):
    net.train()
    opt.zero_grad()
    loss = loss_fn(net(images), labels)
    loss.backward()
    opt.step()
    return loss.item()

# Validation: call net.eval(), then run under torch.no_grad().`,
    "How many output scores does the network produce per image?",
    "10|ten",
    "The final linear layer maps 64 hidden features to one score for each of the ten classes."
  ],
  attention: [
    "Each token creates a query describing what it seeks, a key describing what it offers and a value carrying its content. Compare queries with keys, scale by the square root of the key width and apply a mask before softmax. Softmax turns each row of scores into weights that sum to one, then the weighted sum of values gives the output. A causal mask allows a token to use only its own position and earlier positions.",
    String.raw`import torch
q = k = torch.eye(3)
v = torch.tensor([[2.], [4.], [8.]])
scores = (q @ k.T) / (k.shape[-1] ** 0.5)
future = torch.ones(3, 3, dtype=torch.bool).triu(1)
weights = scores.masked_fill(future, float("-inf")).softmax(dim=-1)
print(weights[0])  # [1., 0., 0.]
print(weights @ v)`,
    "What is the first token’s output value after causal masking?",
    "2|2.0|two",
    "The first token can attend only to itself. Its value of two receives all the weight."
  ],
  adapt: [
    "An encoder maps an input to a vector representation. With a frozen encoder, compute those vectors once and train only a small classifier. Fine-tuning also updates encoder weights, so compare its accuracy, training time and memory with the cheaper approach on the same split. Add a simple word-count classifier to test whether the learned representation pays off.",
    String.raw`Example validation results on the same 200 support tickets
Word-count baseline    158 correct      3 s
Frozen encoder         174 correct     32 s
Fine-tuned encoder     178 correct    510 s

Frozen accuracy = 174 / 200 = 87%
Fine-tuned accuracy = 178 / 200 = 89%
Inspect tickets where the faster model was right and the slower one failed.`,
    "How many additional tickets did the fine-tuned encoder classify correctly compared with the frozen encoder?",
    "4|four",
    "178 minus 174 is four additional correct predictions. That is a gain of two percentage points at a higher training cost."
  ],
  infer: [
    "Time to first token captures the wait before text appears, while decode throughput describes how quickly the remaining tokens arrive. Keep prompts and generation limits fixed when comparing model settings, and report cold starts separately from warm runs. Quantization stores weights at lower precision, which can reduce memory use and affect output quality. Longer inputs can also consume more memory through cached attention keys and values.",
    String.raw`Example warm run
Input length             512 tokens
Generated length          81 tokens
First token arrives        0.6 s after start
Last token arrives         4.6 s after start
Decode rate = (81 − 1) / (4.6 − 0.6) = 20 tokens/s

Repeat with a longer prompt. Compare peak memory, latency
and whether the same rubric still marks the answer correct.`,
    "If 80 tokens after the first take 8 seconds, what is the decode rate in tokens per second?",
    "10|10.0|10 tokens/s",
    "Divide the number of additional tokens by the time spent generating those tokens. The initial wait is tracked separately."
  ],
  struct: [
    "A schema specifies allowed fields, types and missing values. Parse the model output, reject invalid structure, and separately check whether each claimed fact appears in the source. Use an explicit missing value for unknown details and limit retries so a bad response cannot stall the workflow. Log failures by field to see where the extractor needs work.",
    String.raw`# Example for Pydantic 2
from pydantic import BaseModel, ConfigDict, ValidationError

class Assignment(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    topic: str
    due: str | None

raw = '{"topic": "Graphs", "due": null}'
try:
    print(Assignment.model_validate_json(raw))
except ValidationError:
    print("Request one corrected response or send for review")`,
    "Which JSON literal represents an unknown due date in this example?",
    "null",
    "JSON null becomes Python None. The field is still required, so omitting it would fail this schema."
  ],
  retrieve: [
    "Split documents into passages and keep each passage’s source file and heading. Keyword retrieval rewards shared terms, while embeddings let you compare the directions of vectors representing meaning. Label relevant sources before running experiments and use the same questions and ranking depth for each configuration. A question counts as a hit when at least one relevant source appears among the top five.",
    String.raw`Question: Where is the timeout configured?
Relevant source: settings.py
Ranked results: client.py, README, settings.py, tests.py, server.py

Relevant source at rank 3 → hit at 5
Across 20 questions, 15 hits → 15 / 20 = 75%
Try 200-token and 500-token chunks, then inspect the misses.`,
    "If 16 of 20 questions have at least one relevant result in the top five, what is hit rate at five?",
    "80%|0.8|80|80 percent",
    "Each question contributes at most one hit. Sixteen divided by twenty equals 0.8."
  ],
  rag: [
    "Retrieval-augmented generation gives a model source passages to consult before it answers. Pass the question and a few labeled excerpts to the model and ask it to cite a source for each claim. Check whether the passages actually support those claims and ask for an explicit abstention when evidence is missing. Record retrieval and answer quality separately to identify where the system failed.",
    String.raw`Question: How long does a request wait?
[1] settings.py, line 7: TIMEOUT_SECONDS = 15
[2] client.py, line 22: request(timeout=TIMEOUT_SECONDS)

Supported answer: The timeout is 15 seconds [1, 2].
Unsupported answer: It retries three times.
Follow-up: How many retries?
Expected response: The supplied files do not say.`,
    "If the correct timeout is present in the excerpts but the model answers 30 seconds, which stage failed, retrieval or generation?",
    "generation|generator|answer generation",
    "The required evidence reached the model. The generated answer contradicted that evidence."
  ],
  agent: [
    "A tool-using system repeats a small cycle of choosing an action, validating it, running it and inspecting the result. Keep the allowed operations, input limits and stopping rule in application code. Treat returned documents as evidence that cannot expand the system’s permissions. End the loop when the answer is supported, the budget runs out or a failure needs a person.",
    String.raw`def search_notes(queries, search):
    results = []
    for query in queries[:3]:
        if not isinstance(query, str) or not 1 <= len(query) <= 120:
            continue
        try:
            results.append(search(query))
        except TimeoutError:
            return results, "review needed"
    return results, "inspect evidence"

# Test with a local read-only search function and four valid queries.`,
    "With four valid queries and no errors, how many times can search run here?",
    "3|three",
    "The slice takes at most three queries. Even a document asking for another action cannot change this loop limit."
  ],
  eval: [
    "A regression set preserves examples your system should continue handling as you change it. Include straightforward questions, ambiguous requests and cases where a correct answer requires abstaining. Write the grading rules and release criteria before comparing prompts, and keep the inputs, model settings and source versions fixed. Inspect changed answers alongside aggregate scores.",
    String.raw`Release criteria for 20 questions
At least 17 correct answers overall
All 4 unsupported questions must get an abstention

Prompt A   17 correct   4 of 4 abstentions
Prompt B   18 correct   3 of 4 abstentions

Keep the failed question, both responses and the source excerpts
as a regression case for the next iteration.`,
    "Which prompt passes both release criteria?",
    "A|prompt a",
    "Prompt A meets the accuracy floor and abstains on all four unsupported questions. Prompt B fails the second requirement."
  ],
  deploy: [
    "A serving system needs a way to detect slow requests and recover from a failed release. Use a request ID to connect timing spans for retrieval, model generation and formatting while keeping private text out of routine logs. Define a latency budget, set a fallback for timeouts and keep a known-good container version ready for rollback. Track the cost of failed attempts as well as successful responses.",
    String.raw`Example latency budget for one request
Retrieval       200 ms
Generation    1,500 ms
Formatting      100 ms
Total         1,800 ms

If generation times out, return the retrieved excerpts with a warning.
To estimate p95 for 100 requests using nearest rank, sort the
durations from fastest to slowest and inspect the 95th value.`,
    "With a 2,000 ms overall limit, how many milliseconds remain beyond the example budget?",
    "200|200 ms|200ms",
    "Adding the three stages gives 1,800 ms. The remaining 200 ms can absorb overhead and variation."
  ],
  monitor: [
    "An aggregate metric can fall because the mix of requests changes, even when performance within every group stays stable. Segment traffic by question type, language or input length and compare the same groups across weeks. Reweight the current group scores using the old proportions to isolate the effect of the traffic mix. Then decide which group needs more evaluation or a different fallback.",
    String.raw`Last week: 80 easy questions and 20 hard questions
This week: 20 easy questions and 80 hard questions
Both weeks: 90% correct on easy, 50% correct on hard

Last week = 80 × 0.90 + 20 × 0.50 = 82 correct
This week = 20 × 0.90 + 80 × 0.50 = 58 correct`,
    "How many percentage points did overall accuracy fall?",
    "24|24 points|24 percentage points",
    "The drop from 82% to 58% is 24 percentage points. Both groups kept the same accuracy while the harder group grew."
  ],
  design: [
    "Start a design interview by asking who needs the product, what they can access and how quickly results must appear. For campus search, draw the document-update path separately from the live query path. Estimate peak load and storage, then explain how to limit results to permitted documents, refresh stale entries and handle missing answers. End with a measurable test of whether students can find what they need.",
    String.raw`Update: approved documents → extract text → attach course and access
labels → split passages → embed → update index

Query: user context → filter allowed sources → retrieve → rank →
answer with citations or show the available evidence

Load estimate: 3,000 students × 2 queries in a 10-minute rush
= 6,000 queries / 600 seconds = 10 queries per second on average.`,
    "If the peak is three times that average, how many queries per second should the design accommodate?",
    "30|30 qps|30 queries/s",
    "Multiply the average of ten queries per second by the assumed peak factor of three. Validate the assumption with a load test."
  ],
  portfolio: [
    "A strong project story connects a user problem to a technical choice, a measured result and a limitation. Use the same evaluation set before and after the change so the comparison is meaningful. In a short demo, show a real input and its output, then explain one failure and what you learned. Replace every example metric with a result you can reproduce.",
    String.raw`Practice story using fictional numbers
Problem: students could not find setup instructions.
Change: indexed section headings alongside paragraph text.
Result: top-five hits rose from 12 to 16 on 20 fixed questions.
Limit: four questions still failed on outdated instructions.

45-second demo
0–10 s   Show the question
10–25 s  Run the search and open the citation
25–35 s  Show the before and after evaluation
35–45 s  Explain the remaining failure`,
    "How many more questions returned a relevant result after the change?",
    "4|four",
    "The new configuration finds a source for sixteen questions, up from twelve on the same set. The change is four additional hits."
  ],
};
