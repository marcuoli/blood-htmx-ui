# blood-htmx-ui

Server-rendered Blood components for HTMX applications. The library renders
HTML strings. The application owns routing, authentication, data, authorization,
CSRF protection and response headers. No daemon or frontend build runs on import.

## Use

Target Blood 0.0.25. From a standalone checkout run `blood pkg fetch`,
`blood check`, `blood lint`, `blood test --engine vm` and `blood test`.
For a consumer add this entry to the package dependencies and run
`blood pkg lock`. Substitute a reviewed full commit from this repository.

```blood
Dep { name: "htmx_ui", source: .Git { url: "https://github.com/marcuoli/blood-htmx-ui.git", rev: "FULL_COMMIT" }, caps: [] }
```

Return a document for the first request. The refresh route returns the
replacement fragment with a UTF-8 HTML content type.

```blood
pub fn home() -> str {
    let count = htmx_ui.metric(htmx_ui.Metric { label: "Requests", value: "42" })
    let .Some(panel) = htmx_ui.refresh("/requests","Refresh",count) else { return "" }
    let body = htmx_ui.stack([htmx_ui.appearance(),panel])
    htmx_ui.page("Activity",htmx_ui.widget("Traffic","Last hour",body))
}

pub fn requests() -> str {
    htmx_ui.render(htmx_ui.metric(htmx_ui.Metric { label: "Requests", value: "43" }))
}
```

## Static files

Run `bash scripts/assets.sh /absolute/static/assets/ui` on Linux with curl
and sha256sum. The destination must be new. Serve the resulting files at
`/assets/ui/` with correct CSS and JavaScript media types. For an offline
build set `HTMX_UI_ASSETS` to a checkout of the pinned upstream revision.
A mismatched hash aborts staging. No CDN is needed at runtime.

The [shared asset release](https://github.com/marcuoli/htmx-ui-assets/tree/2258e847c6ff8657bedaf9c19fc1ee71cf57eaaf)
supplies the HTMX 2 and Alpine CSP bundle, runtime and feedback helpers.
The page loads them once, in order, with SHA-384 integrity attributes.
Keep the two license files alongside them. The small adapter stylesheet
defines the component layout and themes. No Tailwind or Node build is
required by consumers.

## Behavior

- `page` defaults to Standard, System and Comfortable. `appearance` offers
  Standard, Ocean and Forest and an unboxed light/dark toggle.
- `status` supports Neutral, Success, Warning, Danger and Info. The text
  remains neutral. Pulse is opt-in and respects reduced motion. Set
  `live: true` for a live status region. Include the visible label in a
  supplied accessible description.
- `metric` preserves exact values. `widget` groups fragments under a heading.
  `stack` combines fragments without exposing a raw HTML constructor.
- `refresh` accepts a restricted root-relative path and swaps only its
  result. Use a read-only GET handler. Fragment renders do not repeat assets.

See [parity tests](parity/README.md) for the tested subset and differences.
Charts, forms, tables, SSE transports and WebSocket bundles are outside this
initial component set. Blood is pre-alpha. Review compiler, HTML package,
shared assets and browser behavior together on each upgrade.

UPL 1.0 covers this adapter. Upstream assets retain their original licenses.
