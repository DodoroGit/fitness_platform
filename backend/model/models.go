package model

import "time"

type User struct {
	ID           int       `json:"id"`
	Username     string    `json:"username"`
	PasswordHash string    `json:"-"`
	DisplayName  string    `json:"display_name"`
	CreatedAt    time.Time `json:"created_at"`
}

type Competition struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	StartDate time.Time `json:"start_date"`
	EndDate   time.Time `json:"end_date"`
	CreatedAt time.Time `json:"created_at"`
}

type InitialWeight struct {
	ID           int       `json:"id"`
	UserID       int       `json:"user_id"`
	Weight       float64   `json:"weight"`
	RecordedDate time.Time `json:"recorded_date"`
	CreatedAt    time.Time `json:"created_at"`
}

type DailyWeight struct {
	ID         int       `json:"id"`
	UserID     int       `json:"user_id"`
	RecordDate time.Time `json:"record_date"`
	Weight     float64   `json:"weight"`
	CreatedAt  time.Time `json:"created_at"`
}

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type LoginResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

type SetInitialWeightRequest struct {
	Weight       float64 `json:"weight" binding:"required,gt=0"`
	RecordedDate string  `json:"recorded_date" binding:"required"`
}

type AddDailyWeightRequest struct {
	RecordDate string  `json:"record_date" binding:"required"`
	Weight     float64 `json:"weight" binding:"required,gt=0"`
}

type BackfillDailyWeightRequest struct {
	RecordDate     string  `json:"record_date" binding:"required"`
	Weight         float64 `json:"weight" binding:"required,gt=0"`
	TargetUsername string  `json:"target_username"` // optional; defaults to self
}

type UserScore struct {
	User           *User   `json:"user"`
	InitialWeight  float64 `json:"initial_weight"`
	LatestWeight   float64 `json:"latest_weight"`
	RawLossPercent float64 `json:"raw_loss_percent"`
	MissingDays    int     `json:"missing_days"`
	PenaltyPercent float64 `json:"penalty_percent"`
	FinalScore     float64 `json:"final_score"`
	Rank           int     `json:"rank"`
}

type Settlement struct {
	WinnerScore float64 `json:"winner_score"`
	SecondPays  int     `json:"second_pays"`
	ThirdPays   int     `json:"third_pays"`
	WinnerGets  int     `json:"winner_gets"`
}

type LeaderboardResponse struct {
	Rankings   []*UserScore `json:"rankings"`
	Settlement *Settlement  `json:"settlement"`
}

type DashboardResponse struct {
	User           *User        `json:"user"`
	Competition    *Competition `json:"competition"`
	InitialWeight  *float64     `json:"initial_weight"`
	LatestWeight   *float64     `json:"latest_weight"`
	TodayRecorded  bool         `json:"today_recorded"`
	TodayWeight    *float64     `json:"today_weight"`
	RawLossPercent float64      `json:"raw_loss_percent"`
	MissingDays    int          `json:"missing_days"`
	PenaltyPercent float64      `json:"penalty_percent"`
	FinalScore     float64      `json:"final_score"`
	DaysRemaining  int          `json:"days_remaining"`
	TotalDays      int          `json:"total_days"`
	DaysElapsed    int          `json:"days_elapsed"`
}

type RulesResponse struct {
	Competition *Competition `json:"competition"`
	Rules       []RuleItem   `json:"rules"`
}

type RuleItem struct {
	Title       string `json:"title"`
	Description string `json:"description"`
}
