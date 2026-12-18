# broken link checker

A multithreaded web crawler that finds broken links, written in Java 17 with Maven and packaged as one runnable jar.

## What I did

- The start page is downloaded and its links collected; pages on the same site are crawled the same way down to the chosen depth. Links to other sites, and links on the deepest pages, are only checked, not crawled.
- Pages are crawled in parallel by a thread pool and every URL is visited once.
- The delay between requests is shared by all threads, so however many there are, the program sends at most one request per delay period and never floods a site.
- A link counts as broken when the server answers 400 or higher, the request times out, the host does not exist or the connection fails, or it redirects more than 10 times.
- Every run writes a CSV with one line for each broken link on each page where it was found: the page, the link, the status code and the reason.

## Usage

```sh
java -jar target/broken-link-checker.jar https://example.com --depth 3 --delay 500
```

Depth, threads, delay and the report folder are options; `./mvnw test` runs the tests without Maven installed.
