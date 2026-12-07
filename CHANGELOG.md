# Changelog (v3-preview / v4 homepage)

## 2026-12-07 - Plain-language hero copy

Reason: "Not advice. Done." / "Real tools. Finished jobs." was too cryptic for the average reader.
To revert, swap each NEW line back to OLD in index.html.

| Location (index.html) | OLD | NEW |
|---|---|---|
| Hero h1 `.hero-h` (gradient part in `.l2.grad`) | Text Max. **Get it done.** | Text Max. **It's done.** |
| Hero subline `.sub` | The assistant that does the work, and evolves into yours. | A personal assistant that does the work in your email, calendar and apps. It doesn't just give advice. |
| "What Max does" intro h2 `.mega` (gradient part in `.grad`) | Not advice. **Done.** | It doesn't just give advice. **It does the work.** |
| "What Max does" intro `.lead` | Real tools. Finished jobs. | Max uses your email, calendar and apps to finish the job. |
| Final CTA `.cta-box p` | Text Max. Get it done. | Text Max. It's done. |
| FAQ "Does Max just suggest things..." (visible + JSON-LD FAQPage) | It uses real tools: a browser, ... | It uses the same tools you do: a browser, ... |
| `og:title`, `twitter:title` | Max by EvolveMax - Text Max. Get it done. | Max by EvolveMax - Text Max. It's done. |
| `og:image:alt`, `twitter:image:alt` | Max by EvolveMax: Text Max. Get it done. | Max by EvolveMax: Text Max. It's done. |
| `og:description` | The assistant that does the work, and evolves into yours. Email, calendar, Slack, research and code, start to finish. | A personal assistant that does the work in your email, calendar and apps. It doesn't just give advice. |
| `twitter:description` | The assistant that does the work, and evolves into yours. | A personal assistant that does the work in your email, calendar and apps. It doesn't just give advice. |

Unchanged: `<title>`, meta description, nav, footer, hero `.sub2`, llms.txt (already plain language).
Note: og.png (the share image) was not regenerated; if it shows "Get it done." it still says the old line.
