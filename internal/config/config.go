package config

import (
	"net/url"
	"os"
	"strings"
	"time"
)

type Config struct {
	Host         string
	Port         string
	AppURL       string
	DBPath       string
	SessionAge   time.Duration
	SecureCookie bool
}

func Load() Config {
	appURL := env("APP_URL", "http://localhost:3000")
	parsed, err := url.Parse(appURL)
	secure := err == nil && parsed.Scheme == "https"

	return Config{
		Host:         env("HOST", "127.0.0.1"),
		Port:         env("PORT", "3000"),
		AppURL:       strings.TrimRight(appURL, "/"),
		DBPath:       env("DB_PATH", "data/portfolio.db"),
		SessionAge:   2 * time.Hour,
		SecureCookie: secure,
	}
}

func env(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}
