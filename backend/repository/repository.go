package repository

import (
	"database/sql"
	"time"

	"fitness-contest-platform/backend/model"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

// --- User ---

func (r *Repository) FindUserByUsername(username string) (*model.User, error) {
	u := &model.User{}
	err := r.db.QueryRow(
		`SELECT id, username, password_hash, display_name, created_at FROM users WHERE username = $1`,
		username,
	).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.DisplayName, &u.CreatedAt)
	return u, err
}

func (r *Repository) FindUserByID(id int) (*model.User, error) {
	u := &model.User{}
	err := r.db.QueryRow(
		`SELECT id, username, password_hash, display_name, created_at FROM users WHERE id = $1`,
		id,
	).Scan(&u.ID, &u.Username, &u.PasswordHash, &u.DisplayName, &u.CreatedAt)
	return u, err
}

func (r *Repository) FindAllUsers() ([]*model.User, error) {
	rows, err := r.db.Query(
		`SELECT id, username, password_hash, display_name, created_at FROM users ORDER BY id`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []*model.User
	for rows.Next() {
		u := &model.User{}
		if err := rows.Scan(&u.ID, &u.Username, &u.PasswordHash, &u.DisplayName, &u.CreatedAt); err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, nil
}

// --- Competition ---

func (r *Repository) GetActiveCompetition() (*model.Competition, error) {
	comp := &model.Competition{}
	err := r.db.QueryRow(
		`SELECT id, name, start_date, end_date, created_at FROM competitions ORDER BY id DESC LIMIT 1`,
	).Scan(&comp.ID, &comp.Name, &comp.StartDate, &comp.EndDate, &comp.CreatedAt)
	return comp, err
}

// --- Initial Weight ---

func (r *Repository) HasInitialWeight(userID int) (bool, error) {
	var exists bool
	err := r.db.QueryRow(
		`SELECT EXISTS(SELECT 1 FROM initial_weights WHERE user_id = $1)`, userID,
	).Scan(&exists)
	return exists, err
}

func (r *Repository) GetInitialWeight(userID int) (*model.InitialWeight, error) {
	iw := &model.InitialWeight{}
	err := r.db.QueryRow(
		`SELECT id, user_id, weight, recorded_date, created_at FROM initial_weights WHERE user_id = $1`,
		userID,
	).Scan(&iw.ID, &iw.UserID, &iw.Weight, &iw.RecordedDate, &iw.CreatedAt)
	return iw, err
}

func (r *Repository) InsertInitialWeight(userID int, weight float64, recordedDate time.Time) (*model.InitialWeight, error) {
	iw := &model.InitialWeight{}
	err := r.db.QueryRow(
		`INSERT INTO initial_weights (user_id, weight, recorded_date)
		 VALUES ($1, $2, $3)
		 RETURNING id, user_id, weight, recorded_date, created_at`,
		userID, weight, recordedDate,
	).Scan(&iw.ID, &iw.UserID, &iw.Weight, &iw.RecordedDate, &iw.CreatedAt)
	return iw, err
}

// --- Daily Weight ---

func (r *Repository) GetDailyWeights(userID int, startDate, endDate time.Time) ([]*model.DailyWeight, error) {
	rows, err := r.db.Query(
		`SELECT id, user_id, record_date, weight, created_at
		 FROM daily_weights
		 WHERE user_id = $1 AND record_date >= $2 AND record_date <= $3
		 ORDER BY record_date ASC`,
		userID, startDate, endDate,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var weights []*model.DailyWeight
	for rows.Next() {
		dw := &model.DailyWeight{}
		if err := rows.Scan(&dw.ID, &dw.UserID, &dw.RecordDate, &dw.Weight, &dw.CreatedAt); err != nil {
			return nil, err
		}
		weights = append(weights, dw)
	}
	return weights, nil
}

func (r *Repository) GetAllDailyWeights(userID int) ([]*model.DailyWeight, error) {
	rows, err := r.db.Query(
		`SELECT id, user_id, record_date, weight, created_at
		 FROM daily_weights WHERE user_id = $1 ORDER BY record_date ASC`,
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var weights []*model.DailyWeight
	for rows.Next() {
		dw := &model.DailyWeight{}
		if err := rows.Scan(&dw.ID, &dw.UserID, &dw.RecordDate, &dw.Weight, &dw.CreatedAt); err != nil {
			return nil, err
		}
		weights = append(weights, dw)
	}
	return weights, nil
}

func (r *Repository) GetDailyWeightByDate(userID int, date time.Time) (*model.DailyWeight, error) {
	dw := &model.DailyWeight{}
	err := r.db.QueryRow(
		`SELECT id, user_id, record_date, weight, created_at
		 FROM daily_weights WHERE user_id = $1 AND record_date = $2`,
		userID, date,
	).Scan(&dw.ID, &dw.UserID, &dw.RecordDate, &dw.Weight, &dw.CreatedAt)
	return dw, err
}

func (r *Repository) UpsertDailyWeight(userID int, recordDate time.Time, weight float64) (*model.DailyWeight, error) {
	dw := &model.DailyWeight{}
	err := r.db.QueryRow(
		`INSERT INTO daily_weights (user_id, record_date, weight)
		 VALUES ($1, $2, $3)
		 ON CONFLICT (user_id, record_date) DO UPDATE SET weight = EXCLUDED.weight
		 RETURNING id, user_id, record_date, weight, created_at`,
		userID, recordDate, weight,
	).Scan(&dw.ID, &dw.UserID, &dw.RecordDate, &dw.Weight, &dw.CreatedAt)
	return dw, err
}
