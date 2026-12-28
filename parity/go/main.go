package main

import (
	"context"
	"crypto/sha256"
	"fmt"
	"io/fs"
	"os"

	"github.com/a-h/templ"
	ui "github.com/marcuoli/go-htmx-ui"
)

func emit(c templ.Component) {
	if err := c.Render(context.Background(), os.Stdout); err != nil {
		panic(err)
	}
}

func main() {
	emit(ui.App(ui.AppProps{}))
	emit(ui.ThemeSwitcher(ui.ThemeSwitcherProps{}))
	emit(ui.StatusIndicator(ui.StatusIndicatorProps{Label: "Idle"}))
	for _, tone := range []ui.StatusTone{"neutral", "success", "warning", "danger", "info"} {
		emit(ui.StatusIndicator(ui.StatusIndicatorProps{
			Label: "A <B> & C", Description: "A <B> & C: \"quoted\"", Tone: tone, Pulse: true,
		}))
	}
	emit(ui.WidgetMetric("Requests", "42", "Today"))
	emit(ui.WidgetMetric("Large", "1234567", ""))
	for _, name := range []string{"ui-runtime.js", "ui-feedback.js"} {
		data, err := fs.ReadFile(ui.Assets(), name)
		if err != nil {
			panic(err)
		}
		fmt.Fprintf(os.Stderr, "%x  %s\n", sha256.Sum256(data), name)
	}
}
