// Each tuple holds a stable checkpoint ID, title, lab, evidence, lesson, example,
// retrieval question, accepted answers separated by |, and an explanation.
window.advancedLabs = [
  ["Data engineering", "https://beam.apache.org/documentation/programming-guide/", [
    [
      "aicontract", "Define a contract for incoming data",
      "Invent five study events. Give each an ID, course, UTC timestamp and duration. Write a Python validator that returns accepted rows and rejected rows with reasons.",
      "Show a missing field, a wrong unit and a valid event. Explain which errors a type check alone could miss.",
      "A data contract gives each field a meaning, unit and allowed range. A source can change minutes to seconds while keeping every value an integer. Use explicit field names and preserve rejected inputs separately so a correction is possible.",
      "def minutes(row):\n    if \"duration_s\" in row:\n        seconds = row[\"duration_s\"]\n        if row.get(\"duration_min\", seconds / 60) != seconds / 60:\n            raise ValueError(\"conflicting units\")\n        return seconds / 60\n    return row[\"duration_min\"]\n\nprint(minutes({\"duration_s\": 1200}))  # 20.0",
      "How many minutes should duration_s = 2700 become?",
      "45|45 minutes",
      "Divide 2700 seconds by 60 seconds per minute. Carry the unit in the output field name."
    ],
    [
      "aireplay", "Replay an interrupted import",
      "Assign event IDs before sending a batch. Stop the importer halfway through and replay the full batch. Reject any repeated ID whose content changed.",
      "Compare the first successful import with the replay. Save a test that catches a conflicting ID.",
      "Delivery can succeed even when its acknowledgement gets lost. Retrying an idempotent operation leaves the result unchanged. Keep a durable map from event ID to the accepted event so duplicate deliveries do not inflate totals.",
      "events = [(\"A\", 15), (\"A\", 15), (\"B\", 15)]\nseen = {}\nfor key, minutes in events:\n    if key in seen and seen[key] != minutes:\n        raise ValueError(\"conflicting ID\")\n    seen[key] = minutes\n\nprint(sum(seen.values()))  # 30",
      "IDs P, Q, P, R and Q each carry 10 minutes. How many minutes survive deduplication?",
      "30|30 minutes",
      "Three distinct IDs survive. A repeated duration is allowed, while a repeated delivery of the same ID counts once."
    ],
    [
      "aiwindows", "Handle events that arrive late",
      "Group events by the UTC hour when they happened. Simulate a disconnected device and decide how long to accept corrections to an earlier hour.",
      "Trace three out-of-order events and show how a late arrival changes a published total.",
      "Event time records when the activity occurred. Processing time records when your system saw it. A watermark estimates how far event time has progressed. A late-data policy determines whether to revise an earlier window or route the event for later reconciliation.",
      "An event stamped 09:59 arrives at 10:04. Under a ten-minute correction policy, update the 09:00–10:00 total. An event at exactly 10:00 belongs to the next window.",
      "A six-minute correction window closes at 11:06. A 10:55 event arrives at 11:08. Is it within the window?",
      "no",
      "Arrival is two minutes past the correction deadline. Keep a separate record of that event if you plan a later repair."
    ],
    [
      "aiasof", "Build features using only past information",
      "Create a mock quiz table with attempt and publication times. For each prediction time, find the latest score already visible to the learner.",
      "Include a grade published after its quiz and a learner with no previous score. Save the expected output for both.",
      "A historical training row must use information that was available when a prediction would have been made. An as-of join selects the latest matching record at or before a cutoff. Availability can lag behind the event itself.",
      "# Hours since midnight. Yesterday is hour -24 to -1.\nresults = [(-4, 72), (12, 85)]\ncutoff = 10\nvisible = [(t, score) for t, score in results if t <= cutoff]\nlatest = max(visible, default=(None, None))\nprint(latest[1])  # 72",
      "Scores 60, 82 and 90 were first available at 08:00, 10:00 and 14:00. Which score is visible at 11:00?",
      "82",
      "The latest available score at the cutoff is 82. Using 90 would leak future information into training."
    ],
    [
      "aipartition", "Design a dataset for cheap reads",
      "Generate a month of mock events. Save a single CSV and daily Parquet files. Read two columns from one week and compare rows scanned, bytes and time.",
      "Show that both queries return the same result. Explain why a small dataset might favor the simpler layout.",
      "A partition groups rows by a key such as date. A columnar file groups values of each column together. A reader that understands both can skip unrelated dates and columns. Tiny partitions add file-opening overhead.",
      "For a 30-day dataset with one file per date, a query for the final three dates can skip 27 files. Reading just course and duration also avoids loading the notes column.",
      "With one file per day, how many daily files can a seven-day query skip in a 28-day month?",
      "21",
      "The query needs seven of 28 files. The remaining 21 are outside the requested date range."
    ],
    [
      "ailineage", "Rebuild a broken pipeline",
      "Connect validation, deduplication and aggregation in a small command-line pipeline. Write a manifest with input hashes, code version, parameters and output counts. Correct one day of source events.",
      "Demonstrate a targeted rebuild and compare the result against a clean run. Trace one weekly total back to its source events.",
      "A dependency graph records which outputs depend on each input. Lineage preserves the versions actually used. A backfill recomputes affected historical outputs. Traversing downstream dependencies lets you repair a subset without silently leaving stale summaries.",
      "Monday’s events feed Monday’s total, which feeds a weekly report. A correction requires recomputing both summaries. Tuesday’s independent total can be reused.",
      "A daily total feeds one weekly report and one monthly report directly. How many reports depend on the corrected daily total?",
      "2|two",
      "Both reports consume the changed total. Rebuild the daily total first, then the two reports can run independently."
    ]
  ]],
  ["Vision, audio & multimodal AI", "https://multicomp.cs.cmu.edu/mmml-course/fall2020/", [
    [
      "aifilter", "Find an edge in an image",
      "Draw a five-by-five grayscale image containing a bright square. Slide a three-by-three filter across it with stride one and no padding. Compare your hand calculation with a tensor operation.",
      "Save the input, filter and output heatmap. Explain how reversing the edge changes the sign.",
      "A convolutional layer reuses one set of filter weights at many image locations. Each location produces a weighted sum of nearby pixels. Subtracting the left column from the right gives a strong response at a vertical brightness change.",
      "import numpy as np\n\npatch = np.array([[0, 0, 1]] * 3)\nkernel = np.array([[-1, 0, 1]] * 3)\nprint((patch * kernel).sum())  # 3\nprint((patch[:, ::-1] * kernel).sum())  # -3",
      "How many positions per axis fit a three-pixel filter across seven pixels with stride one and no padding?",
      "5|five",
      "The filter can start at offsets 0 through 4. The output length is 7 − 3 + 1."
    ],
    [
      "aimask", "Score a predicted region",
      "Draw a ground-truth mask for a chart on a slide. Create a shifted prediction and a second prediction covering the whole slide. Compute overlap for both.",
      "Overlay the masks and explain how a prediction can find every chart pixel yet still score poorly.",
      "Classification assigns a label to an image. Segmentation assigns a label to each pixel. Intersection over union divides the number of pixels shared by two masks by the number covered by either. Extra background pixels enlarge the denominator.",
      "# Each number identifies a foreground pixel.\ntruth = set(range(12))\nprediction = set(range(7, 15))\nshared = len(truth & prediction)\ncovered = len(truth | prediction)\nprint(shared, covered)  # 5 15\nprint(shared / covered)  # 0.333...",
      "A mask covers 10 pixels, a prediction covers 8, and 6 overlap. What is their intersection over union as a decimal?",
      "0.5|.5|0.50",
      "The union contains 10 + 8 − 6 = 12 pixels. Six shared pixels divided by 12 gives 0.5."
    ],
    [
      "aisound", "Turn a waveform into a spectrogram",
      "Generate a one-second 440 Hz sine wave in NumPy, followed by a second at 880 Hz. Split it into overlapping frames and plot the magnitudes of their Fourier transforms.",
      "Label the pitch change. Compare short and long frames and explain how precisely each locates the change.",
      "A sampled waveform is a sequence of amplitudes. A short-time Fourier transform measures frequency content in successive windows. Longer windows separate nearby tones more easily, while shorter windows localize brief changes more precisely.",
      "import numpy as np\n\nrate = 16000\nt = np.arange(rate) / rate\ntones = [np.sin(2 * np.pi * hz * t) for hz in (440, 880)]\nsamples = np.concatenate(tones)\nframes = np.lib.stride_tricks.sliding_window_view(samples, 320)[::160]\nspectrum = np.abs(np.fft.rfft(frames * np.hanning(320), axis=1))\nprint(spectrum.shape)  # (199, 161) time frames by frequencies",
      "At 16,000 samples per second, how many samples are in a 25 ms frame?",
      "400|400 samples",
      "Convert 25 ms to 0.025 seconds and multiply by 16,000. The hop size controls the spacing between frames."
    ],
    [
      "aialign", "Synchronize lecture slides and audio",
      "Invent three slide intervals and six transcript segments. Assign each segment to the slide with the largest time overlap. Flag ties and segments that overlap nothing.",
      "Show a boundary case, a tie and the result of shifting the audio clock by one second.",
      "Different sensors can record the same event on different clocks. Alignment maps each observation onto a shared timeline. The overlap of two intervals is the earlier end minus the later start, clamped to zero.",
      "def overlap(start_a, end_a, start_b, end_b):\n    left = max(start_a, start_b)\n    right = min(end_a, end_b)\n    return max(0, right - left)\n\nprint(overlap(8, 12, 0, 9))   # 1\nprint(overlap(8, 12, 9, 20))  # 3",
      "A caption spans seconds 7–14 and a slide spans 10–18. How many seconds overlap?",
      "4|4 seconds|four",
      "The overlap begins at second 10 and ends at second 14, for a duration of four seconds."
    ],
    [
      "aicrossmodal", "Search diagrams with a sentence",
      "Pair six self-drawn diagrams with captions. Prototype retrieval with hand-built vectors, then try a small paired image and text encoder if available. Rank diagrams for each caption.",
      "Report first-choice accuracy. Include two near misses and describe what the captions failed to distinguish.",
      "A paired encoder maps images and text into a shared vector space. Contrastive learning encourages matching pairs to score higher than mismatched pairs. For vectors scaled to length one, the dot product equals cosine similarity.",
      "import numpy as np\n\n# Each row is a unit vector for a diagram.\ndiagrams = np.array([[0.8, 0.6], [0, 1]])\nquery = np.array([1, 0])\nscores = diagrams @ query\nprint(scores)  # [0.8 0. ]\nprint([\"A\", \"B\"][scores.argmax()])  # A",
      "For a text vector [0, 1], which diagram in the example ranks first?",
      "b|diagram b",
      "Diagram B scores 1, while A scores 0.6. The query selects the second coordinate."
    ],
    [
      "aifusion", "Keep an assistant useful when audio fails",
      "Combine diagram and transcript confidence scores for a study search tool. Mask one channel at a time and compare the combined system with each channel alone.",
      "Write a fallback rule for missing audio. Report performance on complete, silent and contradictory examples separately.",
      "Late fusion combines the outputs of separate models. A weighted average makes sense only if the scores have comparable meaning. When a stream is missing, redistribute its weight or decline to answer. Treating missing evidence as a negative score can erase useful results.",
      "def fuse(picture, transcript):\n    if transcript is None:\n        return picture\n    return (picture + transcript) / 2\n\nprint(round(fuse(0.8, 0.4), 2))  # 0.6\nprint(fuse(0.8, None))  # 0.8",
      "A diagram scores 0.9 and a transcript scores 0.3. What is their equally weighted average?",
      "0.6|.6|0.60",
      "Each score contributes half its value. Adding 0.45 and 0.15 gives 0.60."
    ]
  ]],
  ["Retrieval, agents & responsibility", "https://huggingface.co/learn/cookbook/advanced_rag", [
    [
      "aifusionrank", "Merge keyword and semantic search",
      "Rank ten course notes by exact words and separately by meaning. Combine the two rankings using reciprocal rank fusion. Test a course code and a paraphrased question.",
      "Show a query each method wins and a query where the combined ranking fails. Keep the same documents across methods.",
      "Exact matching is useful for rare identifiers. Semantic matching can find paraphrases. Their raw scores often have different scales. Reciprocal rank fusion gives each document a contribution of 1 / (k + rank) per list, starting at rank one. Missing documents contribute zero.",
      "from collections import defaultdict\n\nscores = defaultdict(float)\nfor ranking in [[\"A\", \"B\"], [\"C\", \"B\"]]:\n    for rank, document in enumerate(ranking, start=1):\n        scores[document] += 1 / (1 + rank)\n\nprint(max(scores, key=scores.get))  # B",
      "With k = 1, what total score does a note get if it ranks first in both lists?",
      "1|1.0|one",
      "Each list contributes 1 / (1 + 1) = 0.5. Their sum is 1."
    ],
    [
      "airerank", "Spend compute where ranking matters",
      "Retrieve ten candidates for each of ten labeled questions. Rescore the candidates using a model that reads the question and passage together, or use hand-labeled relevance for an upper bound.",
      "Compare reciprocal rank before and after rescoring. Identify questions whose relevant passage never reached the rescoring stage.",
      "A fast first stage narrows the search space. A cross-encoder then processes each query and candidate together, which lets it compare details at higher cost. Reciprocal rank rewards placing the first relevant result near the top. A missing result scores zero.",
      "# Rank of the first relevant result for each query.\nranks = [1, 2, None]\nreciprocals = [1 / rank if rank else 0 for rank in ranks]\nprint(sum(reciprocals) / len(ranks))  # 0.5",
      "What is the reciprocal rank when the first relevant passage appears fourth?",
      "0.25|.25|1/4",
      "The reciprocal of rank four is one quarter. Correct results below it do not change this metric."
    ],
    [
      "aisupport", "Audit claims against their citations",
      "Split five generated answers into single factual claims. For each claim, save the exact supporting words or mark it contradicted or unsupported. Keep unanswered questions in the evaluation.",
      "Report the supported fraction and the fraction of questions answered. Rewrite one answer that cited a relevant but insufficient source.",
      "A citation establishes a connection to a document. The cited passage must justify the specific claim. A system can improve its supported fraction by declining nearly every request, so measure how often it actually answers as well.",
      "The syllabus says assignments count for 20%. A reply says assignments count for 20% and late work is accepted. The first claim is supported. The second requires another source.",
      "A reply has eight factual claims and six are supported. What percentage are supported?",
      "75|75%|75 percent",
      "Six divided by eight equals 0.75. Both unsupported and contradicted claims stay in the denominator."
    ],
    [
      "airoute", "Decide when an agent earns its cost",
      "Give a direct search flow and a two-step search agent the same 12 questions. Include requests that need two documents. Record the chosen tools, evidence, outcome and elapsed time.",
      "Show one extra step that improved an answer and one wasted step. Specify when the simpler flow should run.",
      "A workflow fixes the next action in code. An agent chooses an action from the state it observes. This flexibility costs time and can compound mistakes. Count solved tasks alongside tool calls to see where the extra step helps.",
      "A room lookup needs one timetable. A question about a lab conflict may require both the timetable and a second course calendar. Route only the second case to a comparison step.",
      "Eight requests use one lookup each and four requests use two each. How many lookups run altogether?",
      "16|sixteen",
      "The single-step requests contribute eight lookups. The four two-step requests contribute another eight."
    ],
    [
      "aigate", "Keep consequential actions under user control",
      "Build a local simulator for drafting an internship application. Store a revision number with each draft. Require approval for the exact revision being simulated and invalidate approval on edits. Keep all actions simulated.",
      "Show a trace for rejection, revision after approval and a valid approval. Confirm that an unapproved edit never reaches the simulated queue.",
      "Separate suggestion, review and action into explicit states. A user approves particular content for a particular destination. If either changes, the prior decision no longer covers the request. The component that carries out an action must verify the approved revision.",
      "# Simulated revision check only.\napproved = 3\ncurrent = 4\nstate = \"ready\" if current == approved else \"review\"\nprint(state)  # review",
      "Revision 5 was approved. The recipient changes and the draft becomes revision 6. Is it still approved?",
      "no",
      "Changing the recipient creates a new decision for the user. Require fresh approval before a simulated action."
    ],
    [
      "aislices", "Test who gets left behind",
      "Build paired search questions using formal English, short informal wording and mixed-language phrasing you can verify. Hold the intended answer fixed. Compare successful retrieval counts in each group.",
      "Record denominators, failure examples and a proposed change. Repeat on unseen questions before recommending the change.",
      "An overall average gives larger groups more influence. A slice is a subset of examples with a shared property. Comparing matched questions across slices helps expose sensitivity to wording. Small samples warrant more testing before drawing broad conclusions.",
      "A system answers 90 of 100 formal questions and 6 of 10 informal questions. Overall it gets 96 of 110 correct, yet the informal group trails by 30 percentage points.",
      "Two groups score 84% and 69%. How many percentage points separate them?",
      "15|15 percentage points",
      "Subtract the rates directly to obtain 15 percentage points. A relative percentage change would require choosing a baseline."
    ]
  ]],
  ["Cloud & ML systems", "https://mlsysbook.ai/", [
    [
      "aimemory", "Fit a model into a memory budget",
      "Estimate storage for the same model at 16, 8 and 4 bits per weight. Compare peak memory for a tiny model with the estimate, or calculate remaining space on a 6 GB device.",
      "Create a memory budget with separate lines for weights, temporary activations, generation cache and runtime overhead.",
      "A dense model with N weights at b bits each requires N × b / 8 bytes for the weights alone. Memory also holds intermediate computations and runtime allocations. Quantized formats can store extra scaling information. Treat the weight estimate as a lower bound.",
      "weights = 2_000_000_000\nfor bits in (16, 8, 4):\n    size_gb = weights * bits / 8 / 1_000_000_000\n    print(bits, size_gb)\n\n# 16 4.0\n# 8 2.0\n# 4 1.0",
      "How many decimal GB are required for three billion weights stored at eight bits each, ignoring overhead?",
      "3|3 gb|3gb",
      "Eight bits make one byte. Three billion bytes equal three decimal gigabytes."
    ],
    [
      "aicache", "Account for context during generation",
      "Calculate key and value cache memory for a toy decoder. Vary active sequences and context length independently. Plot the results in a small table.",
      "Explain why two requests can fit separately yet exceed memory when run together. State the cache layout you assumed.",
      "A decoder can retain previous attention keys and values so it can reuse them while generating the next token. In a dense cache, each token stores two tensors per layer. Multiply layers, key/value heads, head width, two tensors and bytes per element to estimate bytes per token per sequence.",
      "layers, heads, width = 4, 2, 8\nbytes_per_element = 2\nper_token = layers * heads * width * 2 * bytes_per_element\nprint(per_token)  # 256\nprint(per_token * 100)  # 25600 bytes",
      "For a dense cache of 256 bytes per token, how many bytes do two sequences of ten tokens each require?",
      "5120|5,120|5120 bytes",
      "Two sequences contain 20 stored tokens in total. Multiplying by 256 gives 5,120 bytes."
    ],
    [
      "aibatch", "Trade queue time for throughput",
      "Simulate requests arriving every 10 ms. Group up to four at once and cap the wait for the oldest request. Compare batch sizes one and four under light and heavy traffic.",
      "Report requests per second and the 95th percentile of arrival-to-finish latency. Pick a policy for an interactive student app.",
      "A batch shares work across inputs and can increase completed requests per second. Waiting to fill it adds delay. Measure latency from arrival until completion so the waiting time counts. A timeout allows a partial batch to run when traffic is low.",
      "arrivals = [0, 10, 20, 30]\nstart = max(arrivals)\nfinish = start + 20\nprint([finish - t for t in arrivals])  # [50, 40, 30, 20]",
      "A request arrives at 15 ms and its batch finishes at 55 ms. What is its end-to-end latency in milliseconds?",
      "40|40 ms|40ms",
      "Subtract arrival time from completion time. The resulting 40 ms includes queueing and model execution."
    ],
    [
      "aiparallel", "Choose how to split inference",
      "Sketch a two-device service for a model that fits on one device, then a model too large for one. Simulate a split matrix multiplication using two blocks in NumPy.",
      "Check that concatenating block results reproduces the original product. Explain what data would need to move between devices.",
      "Replicas hold complete model copies and can serve independent requests. Tensor parallelism partitions individual operations across devices. Pipeline parallelism places different layer groups on different devices. Both split approaches must account for communication and idle time.",
      "import numpy as np\n\nx = np.arange(16).reshape(2, 8)\nw = np.arange(96).reshape(8, 12)\nblocks = np.split(w, 2, axis=1)\noutputs = [x @ block for block in blocks]\njoined = np.concatenate(outputs, axis=1)\nassert np.array_equal(joined, x @ w)\nprint(joined.shape)  # (2, 12)",
      "Which strategy divides one matrix multiplication across devices?",
      "tensor parallelism|tensor parallel|tp",
      "The devices share one layer’s operation, which is tensor parallelism. Pipeline parallelism divides the layer sequence."
    ],
    [
      "aicloud", "Price a cloud service before renting it",
      "Compare an always-on worker and a scale-to-zero worker using hypothetical rates. Include startup time, storage and data transfer. Run the comparison locally without a cloud account.",
      "Show two traffic levels and the cost per successful request. Identify when cold starts would violate your latency target.",
      "A continuously running service pays for idle capacity. Scaling down can save compute time but a new worker must load its model before serving requests. Divide the bill by successful requests to reveal wasted work from failures and retries.",
      "At a fictional 0.50 credits per hour, 24 worker-hours cost 12 credits. Add 3 credits for storage and transfer. Serving 1,500 successful requests costs 0.01 credits each.",
      "A service costs 20 credits for 400 successful requests. How many credits does one success cost?",
      "0.05|.05|0.05 credits",
      "Divide the total spend by successful requests. Twenty divided by 400 is 0.05."
    ],
    [
      "aishadow", "Rehearse a model migration",
      "Replay a fixed, synthetic workload against an existing model and a candidate. Keep the candidate’s answers hidden. Then simulate routing a small fraction of requests to it.",
      "Provide a comparison table, a concrete rollback threshold and a test showing the original model resumes service when the threshold is crossed.",
      "Shadow traffic tests a candidate on copied inputs while the existing system supplies the visible response. A canary rollout sends a small share of live responses through the candidate. Use synthetic requests for this exercise and compare quality, latency and cost before expanding exposure.",
      "A shadow model processes all 200 simulated requests and supplies zero visible responses. A 5% canary on the same volume supplies ten responses.",
      "Which deployment mode copies requests while keeping every candidate response hidden?",
      "shadow|shadow mode|shadow traffic|shadow deployment",
      "The existing model remains responsible for every visible answer during shadow testing."
    ]
  ]],
  ["Research & capstone", "https://cs231n.stanford.edu/2026/project.html", [
    [
      "aiclaim", "Turn a paper into a testable claim",
      "Pick a paper related to one of your labs. Write down its task, baseline, dataset, main metric and budget. Turn its headline claim into a prediction you can test on a laptop.",
      "Save a short reading note with a link to the original paper, a claim in your own words and a condition under which it may fail.",
      "A paper’s result is tied to its experimental setup. Locate the comparison table and trace the strongest number back to the method and evaluation data. Record what changed between rows. A useful prediction states what would count as contrary evidence.",
      "A paper reports better search after adding a reranker. A local prediction could be that reranking raises top-three accuracy by five percentage points on 40 held-out course questions with the same search index.",
      "On 40 questions, how many additional correct answers give a five-percentage-point improvement?",
      "2|two",
      "Five percent of 40 is two. A change from 30 to 32 correct moves the score from 75% to 80%."
    ],
    [
      "aireplicate", "Reproduce a small published result",
      "Choose one affordable comparison from the paper. Pin code, weights, inputs and settings. Run a baseline and a candidate on the same subset. Record every deliberate departure from the original setup.",
      "Make a two-column table comparing the paper’s setup with yours. Include a runnable command, measured result and one explanation for any discrepancy.",
      "A reproduction becomes informative when differences are visible. Changing the test distribution or preprocessing can alter the result even with identical model weights. Label a reduced experiment as a small-scale replication and limit your conclusions to what you tested.",
      "An original study evaluates 1,000 long documents. Your trial uses 50 short documents. Faster inference could come from shorter inputs. Keep the length distribution comparable before crediting a new model.",
      "You change the model and the document length together. Can you isolate the model’s effect from that comparison?",
      "no",
      "Document length also changed. A controlled comparison requires holding it constant or measuring its effect separately."
    ],
    [
      "aiablate", "Find the component that earns its place",
      "Test a retrieval system with and without query rewriting and reranking. Keep questions, document versions and scoring rules fixed. Run all four combinations.",
      "Save a four-row scorecard showing quality and latency. Identify which component you would remove under a tight time budget.",
      "An ablation removes or disables one component to measure its contribution. A full two-factor comparison also reveals interaction. A feature can help on its own yet add little once another feature is present.",
      "Baseline accuracy is 60%. Rewriting alone reaches 70%, reranking alone reaches 75%, and both together reach 76%. Rewriting adds ten points alone but only one with reranking enabled.",
      "An assistant scores 72% with citations only and 79% with citations plus retrieval. How many percentage points did retrieval add?",
      "7|7 percentage points|seven",
      "The matched conditions differ by one component. Subtracting 72 from 79 gives seven percentage points for this configuration."
    ],
    [
      "aiuncertainty", "Check whether a win is stable",
      "Store baseline and candidate scores side by side for each independent test query. Sample rows with replacement 1,000 times and compute the mean score difference each time.",
      "Plot the distribution and report its 2.5th and 97.5th percentiles. Describe what a range crossing zero means for your release decision.",
      "Paired bootstrap resampling keeps both systems’ scores for the same query together. Each sample approximates a different test set drawn from the cases available. If related questions come from a single source, resample source groups together to avoid treating near duplicates as independent.",
      "import numpy as np\n\n# One difference per independent query.\ndelta = np.array([1, 0, -1])\nprint(delta[[0, 0, 1]].mean())  # 0.666...\nrng = np.random.default_rng(12)\ndraws = rng.choice(delta, (1000, len(delta)), replace=True)\nprint(np.percentile(draws.mean(axis=1), [2.5, 97.5]))",
      "A bootstrap interval runs from −0.03 to 0.08. Does the interval exclude zero?",
      "no",
      "Zero lies between the endpoints. The observed test cases leave uncertainty about the direction of the improvement."
    ],
    [
      "aicapstone", "Ship a course companion end to end",
      "Build a searchable companion for one set of your own course notes. Connect an accessible web interface, an API and a versioned index. Handle empty results, unavailable services and questions without support.",
      "Deliver a runnable repository, architecture sketch, 20 held-out questions and a screen recording showing one success and one graceful failure.",
      "A vertical slice carries a real user task through every layer. Begin with one question and one cited paragraph. Keep retrieval behind a simple interface so you can replace the model later. Attach test cases to the user-visible contract, including behavior when the service is unavailable.",
      "A search result carries an answer, a source ID and a paragraph span. Selecting the citation opens the exact paragraph. If no passage supports the question, the page explains what is missing and offers a keyword search.",
      "A response points to paragraph 8, but the source contains only seven paragraphs. Is the citation valid?",
      "no",
      "Presence of a source ID alone is insufficient. The cited span must exist and support the answer."
    ],
    [
      "airadar", "Run a monthly technology review",
      "Read one new primary paper or release note related to your capstone. Compare the proposed change with your current system on a frozen workload. Decide to adopt, revisit or decline it.",
      "Save a dated engineering decision with source link, measurements, limitations and a future review trigger. Turn one verified result into an interview story.",
      "Set acceptance criteria before trying a new tool. Use the same workload, quality rubric and resource budget for each option. Reserve a small holdout to check whether improvements generalize beyond the benchmark you used for development. A documented decision to keep the current design is valuable evidence of judgment.",
      "def passes(accuracy, p95_ms):\n    return accuracy >= 0.85 and p95_ms < 500\n\nprint(passes(0.89, 620))  # False\nprint(passes(0.86, 500))  # False, 500 is the strict ceiling",
      "Under the same criteria, a model scores 86% at 470 ms. Does it pass both thresholds?",
      "yes",
      "Its score exceeds the minimum and its latency is below the ceiling. Verify on the reserved holdout before adopting it."
    ]
  ]]
];
