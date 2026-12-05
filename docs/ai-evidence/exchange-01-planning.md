# Exchange 01 — Planning (requirements intake)

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-03
- **Phase:** Planning
- **Context given to the agent:** the assignment PDF `Lesson #14 - Software Engineering - TSIS #01.pdf` (55 slides).

## Prompt 1 (exact)

> открой файл который стоит в этой директорий и начинай работу если что проси у меня что нужно

## Response 1 (summary of the full answer — full transcript in the session export)

The agent read all 55 slides and summarised: deliverables (01_Report.pdf, repository, 03_AI_Evidence.pdf,
04_Demo.txt), deadline 2026-12-06 23:59, eight assessed tasks. It proposed a static HTML/CSS/JS site with
JSON translation files (fits InfinityFree, easy to explain), no authentication (optional, risky if cosmetic),
and a contact method without a phone number. It refused to invent biography facts and asked 12 questions
(name, KBTU programme, schools, subjects, hobbies, achievements, activities, projects, plans, contacts,
Kazakh review, visual style), plus listed what only the student can do (InfinityFree account, GitHub,
a human tester).

## Prompt 2 (exact)

> 1) Yessirkep Ainiddin
> 2) KBTU: SITE, IS, 3rd course
> 3) before the graduation year I studied at Almaty region's school for talanted school students and at the last year of school moved to "125 high school" in Almaty
> 4) *[…personal detail redacted in the public repository…]* at the last year I deeply learned math: so now I'm working as math techer. Also I learned English, informatics, history, chemistery
> 5) I like to go to the gym. It's one of my relaxing activities. Also I play table tennis with my friends. Also I like watching anime, adrama, movies that match my mood. Every week I wait for new episodes with impatience
> 6) Actually I can't say it achievement, but I was well in math from young ages and won national and regional tournaments in it. Now I'm taking part in many projects. I participated in Decentrathon 5.0 and in october took part in Decentrathon 6.0. I couldn't win but I've got experience and projects for my portfolio. As all projects are not totally mine I can't share them since confidentiality rules.
> 7) Outside of the study I'm starting business. I order scarfs from factories and sell it in Almaty. I'm only starting it, but I want to open my own shop. I participate in tournaments by table tennis. I won regional tournament at 10 class. Then I abandoned it and in uni I restarted to play TT with my friends.
> 8) We created WMS with mobile and web services. https://github.com/ainiddin/WMS i a little bit lazy to describe whole the system can you just read readme.md in this repo
> 9) *[…personal academic/financial details redacted in the public repository…]* сейчас работаю преподователем матемики. Благодоря всему этому я начал понимать как работают деньги. Я считаю что для счястливой жизни в области работы два вещи должны совподать: уровень зароботной платы и насколько сама работа тебе нравится. Но я думаю что если зароботная плата хорошая то можно и полюбить работу. В этом семестре я понял что мне уже ничего не надо учится а наоборот нужна практика, я устал от рутинных заданий которые ничего не определяют, так как мы учимся чтобы стать хорошими работниками. Но сейчас я хочу открыть свой бизнес и продвигать его. И то что я айтишник будет только бустом для этого. Я уже начал продовать товары в соц сетях. И пока что сделал трэкер финансов, который работает гитхабом и только те люди у которых есть само приложение и гитхаб аккаунт могут менять данные но так как приложение только у меня и только я могу установить его кому то я считаю что это безопасно, и также я использую гитхаб как БД. Конечно я понимаю что учеба это важно но какой толк если за нас работают ИИшки мы просто грузим сервера в кремневой долине. Поэтому я думаю что я хочу зарабатывать и использовать свои скилы в этом. Я не считаю что думать о деньгах плохо потому что только с ними мы можем радовать близких.
> 10) email: esirkepainiddin200631@gmail.com
> github: https://github.com/ainiddin
> Linkedin: https://www.linkedin.com/in/ainiddin-esirkep-59ab233b3/
> Telegram: Aind06
> 11) Не понял что казахский язык, еслли говоришь о том чтобы сделать сайт на трех языках, то да
> 12) UI & Visual Design System: Vibrant Bento & Soft Neo-Brutalism — bento CSS grid, 24–32px radii,
> pill buttons, 8–12px gaps, no shadows and no borders; tokens Navy #051329, Blue #2575FC, Lime #D4E815,
> Pink #FF2E7E, Neutral #F8F9FA/#FFFFFF; Inter/Manrope, UPPERCASE tight headings; naive doodle SVG art in
> palette colours (#FF2E7E, #1A7F37) clipped at card edges. *(Full design-system text is reproduced verbatim
> in `docs/design.md` §5.)*

## Agent actions after Prompt 2

1. Read `README.md` of https://github.com/ainiddin/WMS to describe the project accurately (no invented features).
2. Created this repository, wrote the requirements baseline (`docs/requirements.md`) **before** any site code.
3. Flagged privacy decisions for the student (see `docs/privacy-ethics.md`): personal academic/financial
   details are grade-related and were **omitted**; the email address contains digits that may be a birth date.

> **Redaction note:** this public copy hides two personal passages of Prompt 2. The complete, unedited
> prompt is in `03_AI_Evidence.pdf`, submitted privately to the instructor.

## Student evaluation

Useful: the agent read all 55 slides and turned them into a checklist of deliverables, and it refused to
invent biography facts — it asked me 12 concrete questions instead. Wrong or weak: my first prompt was vague
(“open the file and start”); the agent had to ask for everything, which cost a round trip. Changed by me: I
answered the questions and added my own design system. Verified: every fact on the site comes from my answers
(Prompt 2); later I decided that personal academic/financial details are omitted (see `privacy-ethics.md`).
