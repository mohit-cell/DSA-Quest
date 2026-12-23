# DSA Quest — Road to Grandmaster

On macOS double-click **Start DSA Quest.command** in Finder. Keep the Terminal window open during practice. After **✓ Saved locally** appears, you can close the browser and stop the server with Control-C, or shut down normally. Double-click the launcher again after restarting.

Use the same regular browser profile and http://localhost:4173 each time. If you started in the Codex browser and switch to Safari or Chrome, transfer your progress once via Settings → Export JSON backup and restore that file in the new browser. Private browsing and clearing site data can erase progress. Settings → Request persistent storage asks your browser to protect local data from automatic eviction. Keep a separate JSON backup for recovery.

The app writes to IndexedDB as you edit. It requests strict transaction durability and checks for conflicting saves from other tabs. If another tab has newer data, export any unsaved work before refreshing. Run `node persistence.mjs` while the app is running to check recovery in an isolated Chrome profile.

Alternatively run `npm start` from this directory and open http://localhost:4173 in the same browser profile each time. The production build in dist includes Python, the editor, typefaces and problem data. The local server only delivers static files. No credentials are needed. Use Settings to export and restore a full JSON backup before changing browsers, ports or machines.

For a fresh checkout with Node 22.12+ run `npm ci`, `npm run build`, then `npm start`. For development use `npm run dev`. Development and preview use separate storage origins. Run `npm test` for type checking and Python judge checks. Run `npm run test:browser` with the production preview active and Chrome installed. The test uses temporary browser storage.

## Practice

- Continue Quest follows workbook order. Problems opens the full bank. Search by name, topic, tracker ID or Journal collection. Access backups and CSV, Excel or JSON imports in Settings.
- ⌘ or Ctrl + K opens search. ⌘ or Ctrl + Enter runs the draft. Add Shift to submit. Execution uses a fresh Pyodide worker with a five-second code deadline after startup. Only run trusted code. Workers isolate execution from rendering but are not a security sandbox.
- Local acceptance only covers the listed examples and custom cases. The built-in tests are examples, not the official judge. Some valid alternatives can still fail exact comparisons. Manual results are self-reported. No LeetCode account access or synchronization.
- Add JSON tests as an array of [arguments, expected] pairs. Two Sum accepts `[[[[3,3],6],[0,1]]]`. Keep the method name and node annotations in the template. Linked lists use flat arrays, trees use level order with null gaps, graphs use adjacency lists. For design tasks supply [[constructor arguments, method calls], expected results] with each call written as [method name, arguments].
- The workbook has 800 checkpoints, 432 rated entries across 430 distinct LeetCode URLs and 368 custom follow-ups. Custom variations use the original prompt, a flexible Solution.solve template and your own tests. Custom XP defaults to 25. The two repeated rated URLs retain their topic placements but cannot award duplicate base XP.
- Easy, Medium and Hard award 10, 25 and 50 XP. The three imported solves receive base credit only. Independent first passes add 5, eligible reviews 10, boss wins 25, daily sets 30 and seven weekly completions 70. Imported undated work has no synthetic activity history. Rate it to start scheduling reviews.
- Visualizations run fixed Python demonstrations and capture up to 500 trace events. These are teaching examples. Graph edges use [from, to, weight] and nonnegative integer weights. The subset pruning example assumes nonnegative values. Inspect your own function using Trace in the workspace.

## Sources and scope

bank.json preserves workbook entries from DSA_Interview_Master_Tracker.xlsx. content.json includes selected statements, starter signatures and parsed examples from [newfacade/LeetCodeDataset](https://huggingface.co/datasets/newfacade/LeetCodeDataset) (Apache 2.0, see APACHE-2.0.txt). Changes include normalizing whitespace and exponent notation, extracting tests, adding local summaries, templates and examples. Original problem links remain in the workspace. Dataset solutions are excluded. Some source formatting, diagrams and constraints are absent. Verify ambiguous details on LeetCode. design.py records supplementary content authoring. It is not part of the build.

## Character, world and guardians

- The sidebar toggle beside the page title switches between full navigation and an icon rail. It saves automatically on this browser. Small screens keep the slide-out menu.
- The dashboard shows an armored knight and Pip. Drag the character to orbit, scroll or pinch to zoom and press ↺ to reset the camera. Select Customize to change scarf, armor color, energy color, weapon, sigil and aura. Armor and effects evolve at the seven XP ranks. You can still change equipment in 2D.
- World Map → 3D islands shows five neighboring kingdoms at a time. Select a neighbor to center it, then select the center island or Enter topic. The arrows and topic menu reach all 40 topics. The original region paths are below the islands.
- Each topic has one guardian. Two main challenges are worth 25 HP each. The paired follow-up is worth 50 HP. Prior solves count, including imported work. Finishing the encounter awards 25 bonus XP and a topic blade. A complete topic also unlocks its sigil. The same checkpoint cannot deal damage twice. Regular scheduled revision bonuses still apply.
- The app uses the existing Solved state, including explicitly self-reported completions. Some follow-ups are custom variations without built-in tests. Supply custom cases for those. This is a local practice game, with no official judge integration.
- Pip, the dragon in the corner, opens a daily checklist and reminders through tomorrow. Its reactions are fixed local rules. Turn music on in Settings. It pauses in the editor.
- Character → Equipment lets you equip spell animations. Ember bolt is available immediately, Glacial lance at three solves, Stormcall at 200 XP and Solar nova when you clear a topic. Preview spells in a boss encounter. Only recorded completions affect the fight. Pip evolves with rank, three solves and your first cleared topic, up to Celestial dragon.
- Visualizations → Generate Python trace shares one step sequence between 2D and 3D. Selected demos have specialized renderings. Try bubble sort, binary search bounds, tree DFS, graph traversal, bottom-up DP and linked list reversal. The binary playground also supports clicking the 32 blocks.
- Settings → Display & audio controls graphics quality and 2D mode. Use Low or 2D if rendering is slow. No external 3D resources are required. The knight, dragon and kingdom models are generated in Legends.tsx with Three.js and React Three Fiber. Low uses on-demand rendering for idle scenes.
- `npm run test:3d` starts a temporary preview on localhost:4199 and uses an isolated headless Chrome session. No test data is written to your regular browser profile.

## Python Lab and valley map

Open **Python Lab** in the sidebar. Pick a structure and edit the operation field, then choose **Apply**. The Python editor shows the complete experiment. You can edit and run that program directly. Use the variable `a` for the main diagram. The selected preset runs when its workspace opens. Applying a command replays the program from the start in a fresh namespace. Undo removes the most recently appended operation and reruns the earlier program. Lab experiments are temporary, so copy any custom code you want to keep before switching modules.

Each trace runs in local Pyodide in a worker. Playback reads saved snapshots rather than running Python backward. The editor highlights completed lines, and custom structures also emit intermediate events. There is a five-second execution deadline after runtime startup and a 420-event cap. Larger diagrams and value previews are truncated. Open Variables & call stack or History to inspect an event. Focus the timeline and use the arrow keys to step. Use 2D for the full set of structures and 3D on supported examples.

- **List and Memory** use symbolic identities scoped to one run. Visible edges do not include all interpreter references. CPython list capacity is inferred from shallow size. Revealing the diagram itself retains objects and can affect garbage collection.
- **Dictionary and Set** show real Python hashes with a separate illustrative linear probing model. **Hash table** provides an instrumented perturbation model. Neither shows the interpreter's private slot array.
- **Min-heap and Max-heap** use an instrumented implementation. **heapq** uses the standard library. Comparisons and swaps are counted in the instrumented heap.
- **Graph** supports weighted edges, draggable vertices, disconnected components and direction changes. Graph editor commands append to the program, so run the algorithm again after adding an edge. Use the Python structure implementations panel to inspect the model code.
- **Bits** uses exact JavaScript BigInt operations for its immediate fixed-width controls. The adjacent Python editor runs Python integer expressions separately.
- **Compare** shows cumulative local measurements over at most 32 operations per side. Browser timer precision can make short runs indistinguishable. Shallow sizes exclude child objects. The complexity panel describes preset operations and excludes rendering, tracing and custom edits.
- **Challenges** award 15 XP per first correct response. Twelve badges and the Scholar blade use the same local backup as the rest of the game.

The **World Map** opens on your supplied landscape, stored in public/valley.png. The 14 interactive regions cover all 40 topics. Pick a landmark, select a topic and choose Enter topic. Use the zoom controls and drag to pan. The original rotatable view remains available through 3D islands when WebGL is enabled.

Run `npm run test:lab` to check the catalog and Python invariants. Run `npm run test:lab-browser` to launch a temporary isolated preview on port 4217 for browser checks. The browser test uses an independent profile and does not write into your regular progress.
