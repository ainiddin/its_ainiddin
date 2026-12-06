# T8 — Reflection

## What changed from the first prompt to launch

My first prompt was one vague sentence: “open the file in this folder and start working, ask me if you need
something”. The agent did not start coding. It read the assignment and asked me twelve questions, because
the brief requires truthful content and it refused to invent my biography. My answers became the only
source of facts, and the requirements, privacy review, design and UML were written before any site code.
That order mattered: when the code was generated, it already had stable IDs (FR, NFR, AC) to be tested
against.

The site itself changed less than the process around it. The first usable version on 3 December already had
six pages, three languages and a contact form. What changed afterwards were the things I could not see
locally. On the real host, a strict Content Security Policy and InfinityFree's anti-bot page broke the
browser tests, and an agentic review found that the whole page would stay invisible if one JavaScript file
failed to load, that five screen-reader labels were never translated, and that small text on blue cards did
not meet the contrast requirement. I changed the blue colour of my own design system by 6% because
accessibility is a requirement, while the exact shade was only my preference.

The biggest change in how I worked was the prompts. My first prompts were short and context-free; the
refactoring and review prompts listed the files, the rules in `AGENTS.md`, the constraints and how success is
measured. The answers to those prompts were more precise and easier to check.

## What I verified

I did not accept results only because the agent said they worked. Every acceptance criterion maps to a test
(`docs/testing.md`). On the live site, 21 browser tests pass in Chrome; Edge and Firefox were checked on 18
page–language combinations at desktop and phone width; Lighthouse mobile gives Performance 98 and
Accessibility 100; HTTPS redirect and security headers were read from real responses. `npm test` runs 170
static checks, including key parity between the three languages. The refactoring was compared against the old
code on 432 inputs. Two of the agent's own suggestions were wrong (removing opacity would still fail WCAG;
version query strings do not reach ES-module imports), and both were caught by measuring again before
committing. I also found that my original prompt contained personal details, so the public repository
contains a redacted copy and the full text is only in the private evidence PDF.

## Remaining limitations

- Without JavaScript, visitors cannot pass InfinityFree's anti-bot check, so the no-JS fallback works only
  after a first visit with JavaScript.
- The hosting adds a redirect and does not use HTTP/2; Lighthouse reports both.
- Safari was not tested, because I tested on Windows.
- Form errors were not tested with a real screen reader (review finding 8 was rejected for that reason).
- Translations were produced with AI help; the Kazakh and Russian texts must be read by me before every change.
- The contact email contains digits that may look like a birth date; it is kept for now as my chosen address.

## Next improvement

The next step is a short test with a real screen reader (NVDA) and a person who uses it, so that the
decision on finding 8 is based on evidence instead of reasoning. After that I would fix the logo's
accessible name so it contains the visible text “AY”, and make the `hreflang` links absolute.
