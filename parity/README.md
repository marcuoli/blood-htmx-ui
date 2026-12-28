# Component parity

The probes render real Go/templ, Rust/Maud and Blood components. Use the
following immutable references.

| Project | Commit |
| --- | --- |
| [go-htmx-ui](https://github.com/marcuoli/go-htmx-ui) | dada1b541c55224616a8b474a1b0d162bff286fb |
| [rust-htmx-ui](https://github.com/marcuoli/rust-htmx-ui) | 1f789036a0efbf5f653122ce3f3391c40bce769a |
| [htmx-ui-assets](https://github.com/marcuoli/htmx-ui-assets) | 2258e847c6ff8657bedaf9c19fc1ee71cf57eaaf |

For the Linux reference workflow provide Blood 0.0.25, Clang 18, Git,
curl, Go 1.27.5, Rust 1.100.1, Node and playwright-core 1.66.1. Set
CHROME_PATH to a Chromium executable and NODE_PATH to the directory
containing playwright-core. Use a fresh scratch destination outside the
repository. The runner leaves files in that destination for inspection.
Remove it after review.

    bash parity/run.sh /absolute/scratch/run /absolute/rust-htmx-ui

The Windows maintainer workflow can run the same probes in stages with
the same output filenames. The browser intercepts every request. It
compares the default appearance, palette order, tone, pulse, decorative
dot, exact titles, accessible descriptions, visible labels and missing
notes. It verifies shared runtime and feedback hashes across all three
and the private-scope core bundle against Rust. It then exercises a real
Blood document, loading local scripts with integrity checks and checking
theme changes, motion preference, narrow layout and repeated HTMX swaps.

The DOM assertions intentionally allow differences in whitespace and
serialization. Go compacts large values. Rust and Blood show the full
number. All three preserve the exact title. Rust announces statuses by
default. Blood defaults to a non-live group for described labels like Go
and supports explicit live announcements. These checks cover the named
features only, without claiming pixel identity or complete API parity.
