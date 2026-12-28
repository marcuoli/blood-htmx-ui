use rust_htmx_ui::{self as ui, maud::html, Status, Tone};

fn main() {
    let body = html! {
        (ui::theme_switcher())
        (ui::status(&Status { label: "Idle", ..Default::default() }))
        @for tone in [Tone::Neutral,Tone::Success,Tone::Warning,Tone::Danger,Tone::Info] {
            (ui::status(&Status {
                label: "A <B> & C", description: Some("A <B> & C: \"quoted\""),
                tone, pulse: true, ..Default::default()
            }))
        }
        (ui::metric("Requests", "42", "Today", None))
        (ui::metric("Large", "1234567", "", None))
    };
    print!("{}", ui::page("Parity", html! {}, body).into_string());
    let out = std::env::args().nth(1).expect("fixture output directory");
    for name in ["ui-core.js", "ui-runtime.js", "ui-feedback.js"] {
        std::fs::write(std::path::Path::new(&out).join(name), ui::asset(name).unwrap().bytes).unwrap();
    }
}
