# osint-recon

An OSINT reconnaissance crawler with a test range of its own and a natural-language query layer. It maps a website you are allowed to test, its pages, emails, subdomains, technology stack and outbound links, and then lets you ask questions about the findings in English or Russian.

## Problem

Reconnaissance tools find a lot and explain little, and it is easy to point them at a site you have no right to scan. I wanted a crawler that stays in scope by design, can prove what it finds, and answers the question that was actually asked.

## What I did

- An async crawler (httpx and asyncio) with a worker pool, crawling level by level. A scope guard checks every request, every redirect hop and every request of the headless browser; `robots.txt` and `Crawl-delay` are respected on every hop and each host has its own rate limit.
- Extractors for emails in text, `mailto:` links, obfuscated forms and images (OCR), subdomains from pages, a DNS wordlist and Certificate Transparency logs, and technologies from headers, meta tags, scripts and cookies.
- A test range: a small fake company with 43 planted artifacts, among them JavaScript-rendered emails, an email inside an image, hosts only visible in CT logs, and a trap link disallowed by `robots.txt`.
- Questions in plain language: pages are split into chunks and embedded with a multilingual MiniLM model; structured findings are answered first, everything else by semantic page search.
- A web UI where the crawl is watched live and every page is rebuilt from the database, so the browser never contacts the target.

## Result

- 43 of 43 planted artifacts found with every technique on, 30 of 43 with a plain crawl. The page disallowed by `robots.txt`, and its email, are never collected.
- On 8 Russian questions with a known right page and 28 noise pages, the hybrid answers put the right page first every time (hit@1 1.00), against 0.75 for page search alone.
