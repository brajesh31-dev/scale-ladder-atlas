# Scale Ladder Atlas

An independent visual study of the SI prefix system for hypothetical lengths. The same mathematical quantity can have different decimal expressions when the unit changes. The atlas keeps that arithmetic exact with BigInt and displays two selected units on a shared exponent ruler.

![Original optical ruler illustration](site/art/register.svg)

[Open the study](https://brajesh31-dev.github.io/scale-ladder-atlas/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore
Choose a decimal amount and two metre units. The source and target marks move independently on the ruler. Changing the source or target does not mutate the applied conversion until Apply. Undo restores the previous applied amount and unit pair; reset returns to the initial 1.25 km → 1250000 mm. Four presets are draft-only until applied. Zero is valid regardless of the unit pair. Invalid input blocks application and preserves the last valid applied result.

The full reference includes 24 SI prefixes and the unprefixed metre. The symbols are case sensitive: m means milli in a prefix position, M is mega; da is deka, and μ is Greek micro. The marks use an exponent axis with a range from −30 to +30 rather than a physical length axis. The source is blue, target is red, and text independently identifies both.

## Exact arithmetic
For amount digits D and fractional length F, with source exponent S and destination exponent T, the result is D × 10^(S−T−F). The runtime preserves the input as text, combines decimal digits as a BigInt, and positions the decimal point with string padding. This avoids floating-point rounding and scientific notation even for extremely tiny or large outputs. Input supports 0–999999.999999, up to six integer and six fractional digits, without leading zeros or sign. Trailing fractional zeros are removed; zero is always rendered as 0.

| Study | Source | Target | Result |
|---|---|---|---|
| Kilometres to millimetres | 1.25 km | mm | 1250000 mm |
| Metres to micrometres | 0.004 m | μm | 4000 μm |
| Zero | 0 Qm | qm | 0 qm |
| Tiny extreme | 123456.789012 qm | Qm | Exact long decimal |

```mermaid
flowchart TD
 A[Draft amount and unit selectors] --> B{Valid decimal?}
 B -- Yes --> C[BigInt decimal shift]
 B -- No --> D[Applied receipt unchanged]
 C --> E[Draft receipt and exact ruler]
 E --> F[Apply distinct state]
 F --> G[Applied receipt and bounded history]
 G --> H[Undo or reset]
```

## Run
Serve the site directory through a local HTTP server; opening the HTML directly may block modules. Runtime has no third-party dependencies. Node 24 executes `npm test`. The hosted workflow installs pinned Playwright only for browser tests and uses existing Chrome. It exercises the same static entrypoint at four widths and two reduced-motion settings. See the testing guide and verified results below.

## Boundaries
The public NIST prefix table is factual reference; the drawing, code, prose, numeric examples and interface are original. This is not a measurement instrument, a real calibration service, navigation or scientific decision tool. No account, tracking, audio, input upload or server persistence. No NASA or NIST affiliation and no competition entry. The Space Apps public Create Your Own Challenge provides broad inspiration only. No external runtime or copied art.

## Maintenance
See [security reporting](SECURITY.md), [contribution guide](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Current project source is provided without a license grant. Do not infer rights for reuse or distribution from public availability.

## Verified results — 29 December 2026 UTC

- [Public atlas](https://brajesh31-dev.github.io/scale-ladder-atlas/) and [source checkpoint](https://github.com/brajesh31-dev/scale-ladder-atlas/commit/d2464a88fcdd050f62d1e7d49a6869b210482f15) (26 tracked files).
- [Pages verification and deployment](https://github.com/brajesh31-dev/scale-ladder-atlas/actions/runs/52481136353) succeeded: model and browser fixtures, four viewport widths and two motion preferences. The in-memory model suite passed 5,092 assertions, including 5,000 prefix conversions; a separate independent decimal-point string oracle against the published model matched all 5,625 conversion cases across nine amounts and all 25×25 ordered unit pairs. There was no claim of local filesystem browser execution.
- Public browser verified 25 reference rows; initial 1.25 km → 1250000 mm at SVG marker x=360/300 and shift +6. Draft preset 0.004 m → 4000 μm moved marks to x=330/270 without changing applied result, Apply committed it, Undo restored initial. Zero yielded 0 mm; invalid 1e9 disabled Apply and retained zero. The tiny extreme 123456.789012 qm → Qm produced the exact long decimal 0.000000000000000000000000000000000000000000000000000000123456789012 Qm, with marks x=30/630 and shift −60. Reset restored initial/history zero. Actual desktop document did not overflow and no app-origin browser errors were observed.
- [CodeQL](https://github.com/brajesh31-dev/scale-ladder-atlas/actions/runs/52481136377) succeeded, and extractor log reports 4/4 JavaScript, 2/2 Actions and 1/1 HTML files, successfully uploaded. GitHub security views showed zero open malware, Dependabot, code-scanning and secret-scanning alerts; main only, zero open PRs/issues at inspection. These are observed results, not guarantees.
- Package publishing, license grants and npm registry submissions were not part of this deployment.
