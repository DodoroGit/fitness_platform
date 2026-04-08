package main

import (
	"fmt"
	"log"

	"fitness-contest-platform/backend/config"
	"fitness-contest-platform/backend/database"
	"fitness-contest-platform/backend/handler"
	"fitness-contest-platform/backend/repository"
	"fitness-contest-platform/backend/router"
	"fitness-contest-platform/backend/service"
)

func main() {
	cfg := config.Load()

	db, err := database.InitPostgres(cfg.Database)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	if err := database.CreateTables(db); err != nil {
		log.Fatal(err)
	}

	repo := repository.NewRepository(db)
	svc := service.NewService(repo, cfg.JWTSecret)
	h := handler.NewHandler(svc)

	r := router.Setup(h, cfg.JWTSecret)

	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("Server starting on %s", addr)
	if err := r.Run(addr); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
