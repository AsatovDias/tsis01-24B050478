# Reflection (400-600 words)

## From first prompt to launch

My first prompt was not "make me a website". I gave the agent the assignment, the submission guide and the template, and asked it to read everything before writing anything. That changed the whole project: the first answer was a checklist of deliverables and a list of questions about my content, not code. Only after I answered did the agent write the requirements, the privacy classification and the design, and only then the first version of the site. Because the requirements came first, every later change could be traced to an FR, NFR or acceptance criterion.

The first usable version passed all 31 automated checks, yet it was not correct. Looking at the screenshots showed that my portrait was squashed into an oval (D-01), something the script could not see. This was the most useful lesson of the project: a green test run only proves what the tests check. After that, every defect got its own regression test, and I confirmed that each new test fails on the old code before trusting that it passes on the new one.

Deployment taught the second lesson. On InfinityFree the site worked, but the real host behaved differently from my local server. My privacy text claimed "no cookies", while the host adds its own anti-bot cookie (D-02). The host's `?i=1` parameter leaked into shareable links (D-03). When I uploaded the fixes, my browser still showed the old version, because my own `.htaccess` cached JavaScript for seven days and InfinityFree caches HTML for thirty (D-04). None of this could be found locally, because `python -m http.server` ignores `.htaccess`.

## What I verified

I verified the facts on the site myself: education, subjects, achievements and plans are mine and true, and the project descriptions match my GitHub. I checked that nothing private is published. I read the Kazakh version on the deployed site, on desktop and on my phone. On the deployed site I checked all three languages, the HTTPS redirect, response headers, every asset, the form validation and the 404 page in my own browser, and I compared screenshots pixel by pixel after the refactoring to make sure nothing visible changed. I also checked the AI's claims instead of accepting them: when a screenshot difference appeared after refactoring, it was confirmed as noise only after the same difference showed up between two runs from before the change. For the agentic review, every finding was checked in the code before I accepted, corrected or rejected it.

## Remaining limitations

- Non-English text is inserted by JavaScript; without JavaScript the site is English only, and search engines index English first.
- The contact form needs a configured email app because it uses `mailto:`.
- InfinityFree adds a security check, a technical cookie and occasional downtime; non-JavaScript tools cannot read the site.
- The mobile layout was tested automatically at 375 px locally and by hand on one real phone (Android); iOS Safari was not tested.
- The Kazakh and Russian texts were drafted with AI and read by me, not checked by a professional translator.

## Next improvement

The next step would be static pages per language (`/kk/`, `/ru/`, `/en/`) generated from the same `content.js` at build time. This keeps one source of content but removes the JavaScript dependency for reading, gives search engines a page in every language with `hreflang` links, and makes each language shareable without query parameters. I would also run the same Playwright checks automatically on every push with GitHub Actions, including the deployed URL, so that caching problems like D-04 are caught the moment they appear.
