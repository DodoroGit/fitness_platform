package database

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"fitness-contest-platform/backend/config"

	_ "github.com/lib/pq"
)

func InitPostgres(cfg config.DatabaseConfig) (*sql.DB, error) {
	dsn := fmt.Sprintf(
		"host=%s port=%s dbname=%s user=%s password=%s sslmode=disable",
		cfg.Host, cfg.Port, cfg.Name, cfg.User, cfg.Password,
	)

	var db *sql.DB
	var err error
	for i := 0; i < 30; i++ {
		db, err = sql.Open("postgres", dsn)
		if err == nil {
			err = db.Ping()
			if err == nil {
				log.Println("Database connected successfully")
				return db, nil
			}
		}
		log.Printf("Waiting for database... attempt %d/30: %v", i+1, err)
		time.Sleep(2 * time.Second)
	}
	return nil, fmt.Errorf("could not connect to database after 30 attempts: %w", err)
}

func CreateTables(db *sql.DB) error {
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
		return fmt.Errorf("create schema: %w", err)
	}

	if err := seedUsers(db); err != nil {
		return fmt.Errorf("seed users: %w", err)
	}

	if err := seedCompetition(db); err != nil {
		return fmt.Errorf("seed competition: %w", err)
	}

	log.Println("Database initialized")
	return nil
}

func seedUsers(db *sql.DB) error {
	// bcrypt hash of "123456" (cost 10)
	hash := "$2a$10$.OKB0AKjSnWpaoMUnNGikO6xuJ9DKSAmRHKkg5wp/nqMW0WWkflUa"
	users := []struct{ username, displayName string }{
		{"wangwr", "王偉任"},
		{"huangxq", "黃筱喬"},
		{"yanzx", "顏芷嫻"},
	}
	for _, u := range users {
		if _, err := db.Exec(
			`INSERT INTO users (username, password_hash, display_name) VALUES ($1, $2, $3) ON CONFLICT (username) DO NOTHING`,
			u.username, hash, u.displayName,
		); err != nil {
			return fmt.Errorf("insert user %q: %w", u.username, err)
		}
	}
	return nil
}

func seedCompetition(db *sql.DB) error {
	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM competitions").Scan(&count); err != nil {
		return fmt.Errorf("count competitions: %w", err)
	}
	if count > 0 {
		return nil
	}
	if _, err := db.Exec(
		`INSERT INTO competitions (name, start_date, end_date) VALUES ($1, $2, $3)`,
		"減重大挑戰", "2026-04-08", "2026-07-01",
	); err != nil {
		return fmt.Errorf("insert competition: %w", err)
	}
	return nil
}
