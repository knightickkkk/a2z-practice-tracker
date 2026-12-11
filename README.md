# A2Z Practice Tracker
A browser-local tracker for the 495 entries in [Striver’s A2Z DSA Sheet](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet). Open dist/index.html or serve dist/ with any static host. No build or API key required.

Entries retain the source category and topic order. Links prioritize sheet-provided LeetCode exercises, then matching GeeksforGeeks links from [geckguy’s mapping](https://github.com/geckguy/striver-a2z-sheet), then TUF practice or the lesson’s sheet section. Some sheet links point to related problem variants.

Check off entries, bookmark for revision, and save notes. Activity is based on locally dated completions of sheet entries. The grid covers the past 112 days. Active days and the current streak use all recorded dates. Ten introductory entries have no tier in the source.

The tracker automatically checks the configured public LeetCode and GeeksforGeeks profiles on page load, when returning after at least 30 seconds, and every five minutes while visible. LeetCode imports the latest 20 accepted submissions via Alfa LeetCode API and remembers earlier matches in this browser. GFG Stats supplies the public solved list for naitikjainjvlnf. GFG activity uses the first date the tracker detects a solve because the solved list omits timestamps. Matching uses the platform problem slug. An unavailable service is retried independently. Other entries can still be marked manually.
