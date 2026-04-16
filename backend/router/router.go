package router

import (
	"time"

	"fitness-contest-platform/backend/handler"
	"fitness-contest-platform/backend/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(h *handler.Handler, jwtSecret string) *gin.Engine {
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
	auth.Use(middleware.Auth(jwtSecret))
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

	admin := api.Group("")
	admin.Use(middleware.Auth(jwtSecret))
	admin.Use(middleware.RequireUsername("wangwr"))
	{
		admin.POST("/admin/backfill-weight", h.BackfillDailyWeight)
	}

	return r
}
