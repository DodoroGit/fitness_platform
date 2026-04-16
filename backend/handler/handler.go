package handler

import (
	"database/sql"
	"errors"
	"net/http"

	"fitness-contest-platform/backend/model"
	"fitness-contest-platform/backend/service"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	svc *service.Service
}

func NewHandler(svc *service.Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) Login(c *gin.Context) {
	var req model.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	resp, err := h.svc.Login(req.Username, req.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, resp)
}

func (h *Handler) GetMe(c *gin.Context) {
	userID := c.GetInt("user_id")
	user, err := h.svc.GetUser(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	c.JSON(http.StatusOK, user)
}

func (h *Handler) GetInitialWeight(c *gin.Context) {
	userID := c.GetInt("user_id")
	iw, err := h.svc.GetInitialWeight(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusOK, gin.H{"initial_weight": nil})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, iw)
}

func (h *Handler) SetInitialWeight(c *gin.Context) {
	userID := c.GetInt("user_id")
	var req model.SetInitialWeightRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	iw, err := h.svc.SetInitialWeight(userID, req.Weight, req.RecordedDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, iw)
}

func (h *Handler) GetDailyWeights(c *gin.Context) {
	userID := c.GetInt("user_id")
	weights, err := h.svc.GetDailyWeights(userID, c.Query("start_date"), c.Query("end_date"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if weights == nil {
		weights = []*model.DailyWeight{}
	}
	c.JSON(http.StatusOK, weights)
}

func (h *Handler) AddDailyWeight(c *gin.Context) {
	userID := c.GetInt("user_id")
	var req model.AddDailyWeightRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	dw, err := h.svc.AddDailyWeight(userID, req.RecordDate, req.Weight)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, dw)
}

func (h *Handler) BackfillDailyWeight(c *gin.Context) {
	callerID := c.GetInt("user_id")
	var req model.BackfillDailyWeightRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	targetUserID := callerID
	if req.TargetUsername != "" {
		u, err := h.svc.GetUserByUsername(req.TargetUsername)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "找不到使用者: " + req.TargetUsername})
			return
		}
		targetUserID = u.ID
	}

	dw, err := h.svc.BackfillDailyWeight(targetUserID, req.RecordDate, req.Weight)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, dw)
}

func (h *Handler) GetTodayWeight(c *gin.Context) {
	userID := c.GetInt("user_id")
	dw, err := h.svc.GetTodayWeight(userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusOK, gin.H{"today_weight": nil, "recorded": false})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"today_weight": dw, "recorded": true})
}

func (h *Handler) GetDashboard(c *gin.Context) {
	userID := c.GetInt("user_id")
	dashboard, err := h.svc.GetDashboard(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, dashboard)
}

func (h *Handler) GetLeaderboard(c *gin.Context) {
	leaderboard, err := h.svc.GetLeaderboard()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, leaderboard)
}

func (h *Handler) GetRules(c *gin.Context) {
	rules, err := h.svc.GetRules()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, rules)
}
