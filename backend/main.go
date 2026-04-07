package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"fitness-contest-platform/backend/config"
	"fitness-contest-platform/backend/handler"
	"fitness-contest-platform/backend/middleware"
	"fitness-contest-platform/backend/repository"
	"fitness-contest-platform/backend/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

func main() {
	cfg := config.Load()

	db := connectDB(cfg)
	defer db.Close()

	initDB(db)

	repo := repository.New(db)
	svc := service.New(repo, cfg.JWTSecret)
	h := handler.New(svc)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
		MaxAge:           12 * time.Hour,
	}))

	api := r.Group("/api/v1")
	api.POST("/auth/login", h.Login)

	auth := api.Group("")
	auth.Use(middleware.Auth(cfg.JWTSecret))
	{
		auth.GET("/me", h.GetMe)
		auth.GET("/initial-weight", h.GetInitialWeight)
		auth.POST("/initial-weight", h.SetInitialWeight)
		auth.GET("/daily-weights", h.GetDailyWeights)
		auth.POST("/daily-weights", h.AddDailyWeight)
		auth.GET("/daily-weights/today", h.GetTodayWeight)
		auth.GET("/dashboard", h.GetDashboard)
		auth.GET("/leaderboard", h.GetLeaderboard)
		auth.GET("/rules", h.GetRules)
	}

	addr := fmt.Sprintf(":%s", cfg.Port)
	log.Printf("Server starting on %s", addr)
	if err := r.Run(addr); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

func connectDB(cfg *config.Config) *sql.DB {
	dsn := fmt.Sprintf(
		"host=%s port=%s dbname=%s user=%s password=%s sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBName, cfg.DBUser, cfg.DBPassword,
	)

	var db *sql.DB
	var err error
	for i := 0; i < 30; i++ {
		db, err = sql.Open("postgres", dsn)
		if err == nil {
			err = db.Ping()
			if err == nil {
				log.Println("Database connected successfully")
				return db
			}
		}
		log.Printf("Waiting for database... attempt %d/30: %v", i+1, err)
		time.Sleep(2 * time.Second)
	}
	log.Fatalf("Could not connect to database after 30 attempts: %v", err)
	return nil
}

func initDB(db *sql.DB) {
	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id            SERIAL PRIMARY KEY,
		username      VARCHAR(50)  UNIQUE NOT NULL,
		password_hash VARCHAR(255) NOT NULL,
		display_name  VARCHAR(100) NOT NULL,
		created_at    TIMESTAMPTZ  DEFAULT NOW()
	);
	CREATE TABLE IF NOT EXISTS competitions (
		id         SERIAL PRIMARY KEY,
		name       VARCHAR(200) NOT NULL,
		start_date DATE         NOT NULL,
		end_date   DATE         NOT NULL,
		created_at TIMESTAMPTZ  DEFAULT NOW()
	);
	CREATE TABLE IF NOT EXISTS initial_weights (
		id            SERIAL PRIMARY KEY,
		user_id       INTEGER REFERENCES users(id),
		weight        DECIMAL(6,2) NOT NULL,
		recorded_date DATE         NOT NULL,
		created_at    TIMESTAMPTZ  DEFAULT NOW(),
		UNIQUE(user_id)
	);
	CREATE TABLE IF NOT EXISTS daily_weights (
		id          SERIAL PRIMARY KEY,
		user_id     INTEGER REFERENCES users(id),
		record_date DATE         NOT NULL,
		weight      DECIMAL(6,2) NOT NULL,
		created_at  TIMESTAMPTZ  DEFAULT NOW(),
		UNIQUE(user_id, record_date)
	);`

	if _, err := db.Exec(schema); err != nil {
		log.Fatalf("Failed to create schema: %v", err)
	}

	// bcrypt hash of "123456" (cost 10)
	hash := "$2a$10$.OKB0AKjSnWpaoMUnNGikO6xuJ9DKSAmRHKkg5wp/nqMW0WWkflUa"
	users := []struct{ username, displayName string }{
		{"wangwr", "王偉任"},
		{"huangxq", "黃筱喬"},
		{"yanzx", "顏芷嫻"},
	}
	for _, u := range users {
		db.Exec(
			`INSERT INTO users (username, password_hash, display_name) VALUES ($1, $2, $3) ON CONFLICT (username) DO NOTHING`,
			u.username, hash, u.displayName,
		)
	}

	var compCount int
	db.QueryRow("SELECT COUNT(*) FROM competitions").Scan(&compCount)
	if compCount == 0 {
		db.Exec(
			`INSERT INTO competitions (name, start_date, end_date) VALUES ($1, $2, $3)`,
			"減重大挑戰", "2026-04-08", "2026-07-01",
		)
	}

	log.Println("Database initialized")
}
