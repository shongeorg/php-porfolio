package main

import (
	"log"
	"os"

	"portfolio/internal/config"
	"portfolio/internal/database"
)

func main() {
	cfg := config.Load()
	conn, err := database.Open(cfg.DBPath)
	if err != nil {
		log.Fatalf("open database: %v", err)
	}
	defer conn.Close()

	if err := database.Migrate(conn); err != nil {
		log.Fatalf("migrate: %v", err)
	}
	log.Printf("migrations applied to %s", cfg.DBPath)
	os.Exit(0)
}
