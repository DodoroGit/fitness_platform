package middleware

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// RequireUsername only allows the specific username to access the route.
func RequireUsername(username string) gin.HandlerFunc {
	return func(c *gin.Context) {
		u, _ := c.Get("username")
		if u != username {
			c.JSON(http.StatusForbidden, gin.H{"error": "forbidden"})
			c.Abort()
			return
		}
		c.Next()
	}
}
