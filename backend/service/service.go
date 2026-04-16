package service

import (
	"database/sql"
	"errors"
	"math"
	"sort"
	"time"

	"fitness-contest-platform/backend/model"
	"fitness-contest-platform/backend/repository"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type Service struct {
	repo      *repository.Repository
	jwtSecret string
}

func NewService(repo *repository.Repository, jwtSecret string) *Service {
	return &Service{repo: repo, jwtSecret: jwtSecret}
}

// --- Auth ---

func (s *Service) Login(username, password string) (*model.LoginResponse, error) {
	user, err := s.repo.FindUserByUsername(username)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		return nil, errors.New("invalid credentials")
	}
	token, err := s.generateToken(user)
	if err != nil {
		return nil, err
	}
	return &model.LoginResponse{Token: token, User: user}, nil
}

func (s *Service) generateToken(user *model.User) (string, error) {
	claims := jwt.MapClaims{
		"user_id":  user.ID,
		"username": user.Username,
		"exp":      time.Now().Add(7 * 24 * time.Hour).Unix(),
		"iat":      time.Now().Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.jwtSecret))
}

// --- User ---

func (s *Service) GetUser(userID int) (*model.User, error) {
	return s.repo.FindUserByID(userID)
}

func (s *Service) GetUserByUsername(username string) (*model.User, error) {
	return s.repo.FindUserByUsername(username)
}

// --- Initial Weight ---

func (s *Service) GetInitialWeight(userID int) (*model.InitialWeight, error) {
	return s.repo.GetInitialWeight(userID)
}

func (s *Service) SetInitialWeight(userID int, weight float64, recordedDateStr string) (*model.InitialWeight, error) {
	exists, err := s.repo.HasInitialWeight(userID)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, errors.New("初始體重已設定，無法修改")
	}
	recordedDate, err := time.Parse("2006-01-02", recordedDateStr)
	if err != nil {
		return nil, errors.New("invalid date format, use YYYY-MM-DD")
	}
	return s.repo.InsertInitialWeight(userID, weight, recordedDate)
}

// --- Daily Weight ---

func (s *Service) GetDailyWeights(userID int, startDateStr, endDateStr string) ([]*model.DailyWeight, error) {
	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, err
	}
	startDate := comp.StartDate
	endDate := time.Now()
	if startDateStr != "" {
		if d, err := time.Parse("2006-01-02", startDateStr); err == nil {
			startDate = d
		}
	}
	if endDateStr != "" {
		if d, err := time.Parse("2006-01-02", endDateStr); err == nil {
			endDate = d
		}
	}
	return s.repo.GetDailyWeights(userID, startDate, endDate)
}

func (s *Service) AddDailyWeight(userID int, recordDateStr string, weight float64) (*model.DailyWeight, error) {
	recordDate, err := time.Parse("2006-01-02", recordDateStr)
	if err != nil {
		return nil, errors.New("invalid date format, use YYYY-MM-DD")
	}

	now := time.Now().In(time.Local)
	todayDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	recordDay := time.Date(recordDate.Year(), recordDate.Month(), recordDate.Day(), 0, 0, 0, 0, time.UTC)
	if !recordDay.Equal(todayDay) {
		return nil, errors.New("只能記錄今日體重")
	}

	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, errors.New("no active competition found")
	}
	startDay := time.Date(comp.StartDate.Year(), comp.StartDate.Month(), comp.StartDate.Day(), 0, 0, 0, 0, time.UTC)
	endDay := time.Date(comp.EndDate.Year(), comp.EndDate.Month(), comp.EndDate.Day(), 0, 0, 0, 0, time.UTC)
	if recordDay.Before(startDay) || recordDay.After(endDay) {
		return nil, errors.New("record date must be within competition period")
	}

	return s.repo.UpsertDailyWeight(userID, recordDate, weight)
}

// BackfillDailyWeight allows adding a weight record for any date within the competition period.
// targetUserID is the user to record for (may differ from the admin caller).
func (s *Service) BackfillDailyWeight(targetUserID int, recordDateStr string, weight float64) (*model.DailyWeight, error) {
	userID := targetUserID
	recordDate, err := time.Parse("2006-01-02", recordDateStr)
	if err != nil {
		return nil, errors.New("invalid date format, use YYYY-MM-DD")
	}

	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, errors.New("no active competition found")
	}
	startDay := time.Date(comp.StartDate.Year(), comp.StartDate.Month(), comp.StartDate.Day(), 0, 0, 0, 0, time.UTC)
	endDay := time.Date(comp.EndDate.Year(), comp.EndDate.Month(), comp.EndDate.Day(), 0, 0, 0, 0, time.UTC)
	recordDay := time.Date(recordDate.Year(), recordDate.Month(), recordDate.Day(), 0, 0, 0, 0, time.UTC)
	if recordDay.Before(startDay) || recordDay.After(endDay) {
		return nil, errors.New("record date must be within competition period")
	}

	return s.repo.UpsertDailyWeight(userID, recordDate, weight)
}

func (s *Service) GetTodayWeight(userID int) (*model.DailyWeight, error) {
	now := time.Now().In(time.Local)
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
	return s.repo.GetDailyWeightByDate(userID, today)
}

// --- Dashboard ---

func (s *Service) GetDashboard(userID int) (*model.DashboardResponse, error) {
	user, err := s.repo.FindUserByID(userID)
	if err != nil {
		return nil, errors.New("user not found")
	}

	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, errors.New("no active competition found")
	}

	today := time.Now().In(time.Local)
	todayDay := time.Date(today.Year(), today.Month(), today.Day(), 0, 0, 0, 0, time.UTC)
	startDay := time.Date(comp.StartDate.Year(), comp.StartDate.Month(), comp.StartDate.Day(), 0, 0, 0, 0, time.UTC)
	endDay := time.Date(comp.EndDate.Year(), comp.EndDate.Month(), comp.EndDate.Day(), 0, 0, 0, 0, time.UTC)

	daysRemaining := int(endDay.Sub(todayDay).Hours() / 24)
	if daysRemaining < 0 {
		daysRemaining = 0
	}
	totalDays := int(endDay.Sub(startDay).Hours()/24) + 1
	daysElapsed := int(todayDay.Sub(startDay).Hours()/24) + 1
	if daysElapsed < 0 {
		daysElapsed = 0
	}

	resp := &model.DashboardResponse{
		User:          user,
		Competition:   comp,
		DaysRemaining: daysRemaining,
		TotalDays:     totalDays,
		DaysElapsed:   daysElapsed,
	}

	iw, err := s.repo.GetInitialWeight(userID)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	if iw != nil {
		w := iw.Weight
		resp.InitialWeight = &w
	}

	allWeights, err := s.repo.GetAllDailyWeights(userID)
	if err != nil {
		return nil, err
	}

	todayWeight, err := s.repo.GetDailyWeightByDate(userID, todayDay)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, err
	}
	if todayWeight != nil {
		w := todayWeight.Weight
		resp.TodayWeight = &w
		resp.TodayRecorded = true
	}

	if iw != nil {
		score := computeScore(user, iw, allWeights, comp, today)
		lw := score.LatestWeight
		resp.LatestWeight = &lw
		resp.RawLossPercent = score.RawLossPercent
		resp.MissingDays = score.MissingDays
		resp.PenaltyPercent = score.PenaltyPercent
		resp.FinalScore = score.FinalScore
	}

	return resp, nil
}

// --- Leaderboard ---

func (s *Service) GetLeaderboard() (*model.LeaderboardResponse, error) {
	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, err
	}

	users, err := s.repo.FindAllUsers()
	if err != nil {
		return nil, err
	}

	today := time.Now().In(time.Local)
	var scores []*model.UserScore

	for _, user := range users {
		iw, err := s.repo.GetInitialWeight(user.ID)
		if err != nil {
			scores = append(scores, &model.UserScore{User: user})
			continue
		}
		allWeights, err := s.repo.GetAllDailyWeights(user.ID)
		if err != nil {
			allWeights = []*model.DailyWeight{}
		}
		scores = append(scores, computeScore(user, iw, allWeights, comp, today))
	}

	sort.Slice(scores, func(i, j int) bool {
		if math.Abs(scores[i].FinalScore-scores[j].FinalScore) > 0.0001 {
			return scores[i].FinalScore > scores[j].FinalScore
		}
		if scores[i].MissingDays != scores[j].MissingDays {
			return scores[i].MissingDays < scores[j].MissingDays
		}
		return scores[i].RawLossPercent > scores[j].RawLossPercent
	})

	for i, sc := range scores {
		sc.Rank = i + 1
	}

	var settlement *model.Settlement
	if len(scores) >= 3 {
		ws := scores[0].FinalScore
		secondPays := int(math.Max(math.Round(ws*100), 0))
		thirdPays := int(math.Max(math.Round(ws*150), 0))
		settlement = &model.Settlement{
			WinnerScore: ws,
			SecondPays:  secondPays,
			ThirdPays:   thirdPays,
			WinnerGets:  secondPays + thirdPays,
		}
	}

	return &model.LeaderboardResponse{Rankings: scores, Settlement: settlement}, nil
}

// --- Score computation ---

func computeScore(
	user *model.User,
	iw *model.InitialWeight,
	dailyWeights []*model.DailyWeight,
	comp *model.Competition,
	today time.Time,
) *model.UserScore {
	score := &model.UserScore{User: user, InitialWeight: iw.Weight}

	now := today
	if now.After(comp.EndDate) {
		now = comp.EndDate
	}

	latestWeight := iw.Weight
	for _, dw := range dailyWeights {
		dwDay := time.Date(dw.RecordDate.Year(), dw.RecordDate.Month(), dw.RecordDate.Day(), 0, 0, 0, 0, time.UTC)
		nowDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)
		if !dwDay.After(nowDay) {
			latestWeight = dw.Weight
		}
	}
	score.LatestWeight = latestWeight

	if iw.Weight > 0 {
		score.RawLossPercent = (iw.Weight - latestWeight) / iw.Weight * 100
	}

	compStart := time.Date(comp.StartDate.Year(), comp.StartDate.Month(), comp.StartDate.Day(), 0, 0, 0, 0, time.UTC)
	initDay := time.Date(iw.RecordedDate.Year(), iw.RecordedDate.Month(), iw.RecordedDate.Day(), 0, 0, 0, 0, time.UTC)
	effectiveStart := compStart
	if initDay.After(compStart) {
		effectiveStart = initDay
	}

	localToday := today.In(time.Local)
	todayDay := time.Date(localToday.Year(), localToday.Month(), localToday.Day(), 0, 0, 0, 0, time.UTC)

	recordedDays := make(map[string]bool)
	for _, dw := range dailyWeights {
		key := time.Date(dw.RecordDate.Year(), dw.RecordDate.Month(), dw.RecordDate.Day(), 0, 0, 0, 0, time.UTC).Format("2006-01-02")
		recordedDays[key] = true
	}

	missingDays := 0
	for d := effectiveStart; !d.After(todayDay); d = d.AddDate(0, 0, 1) {
		if !recordedDays[d.Format("2006-01-02")] {
			missingDays++
		}
	}

	score.MissingDays = missingDays
	score.PenaltyPercent = float64(missingDays) * 0.1
	score.FinalScore = score.RawLossPercent - score.PenaltyPercent
	return score
}

// --- Rules ---

func (s *Service) GetRules() (*model.RulesResponse, error) {
	comp, err := s.repo.GetActiveCompetition()
	if err != nil {
		return nil, err
	}
	rules := []model.RuleItem{
		{Title: "比賽期間", Description: "2026 年 4 月 8 日開始，7 月 1 日結束，共約 85 天。"},
		{Title: "初始體重", Description: "首次登入後設定一次比賽開始時的體重，設定後無法更改，這是計算減重幅度的基準。"},
		{Title: "每日記錄", Description: "每天在 App 登記當天的體重。只能登記當天，無法補填過去或未來的日期。"},
		{Title: "減重計算", Description: "以初始體重與比賽結束時的最終體重相比，算出減重的百分比。若結束當天沒有記錄，則取最後一次有記錄的體重；若完全沒有記錄，視為沒有減重。"},
		{Title: "缺席扣分", Description: "從設定初始體重當天起，每漏記一天扣 0.1 分。例如漏記 5 天，就扣掉 0.5 分。"},
		{Title: "最終得分", Description: "最終得分 = 減重百分比 − 缺席扣分。得分越高排名越前面。"},
		{Title: "排名方式", Description: "依最終得分由高到低排名。若得分相同，缺席天數較少者排前面；若還是相同，則減重幅度較大者優先。"},
		{Title: "結算方式", Description: "以第一名的最終得分計算：第二名支付「得分 × 100」元，第三名支付「得分 × 150」元，金額四捨五入且最低為 0 元。第一名獲得兩者金額的總和。"},
	}
	return &model.RulesResponse{Competition: comp, Rules: rules}, nil
}
