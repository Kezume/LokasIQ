package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/lokasiq/backend/internal/core/ports"
)

type AnalysisHandler struct {
	analysisService ports.AnalysisService
}

func NewAnalysisHandler(analysisService ports.AnalysisService) *AnalysisHandler {
	return &AnalysisHandler{analysisService: analysisService}
}

func (h *AnalysisHandler) Analyze(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	var req struct {
		BusinessType string  `json:"business_type" binding:"required"`
		Latitude     float64 `json:"latitude"`
		Longitude    float64 `json:"longitude"`
		Radius       int     `json:"radius" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tier, _ := c.Get("tier")

	analysis, err := h.analysisService.AnalyzeLocation(c.Request.Context(), userID.(string), tier.(string), req.BusinessType, req.Latitude, req.Longitude, req.Radius)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Analysis completed",
		"data":    analysis,
	})
}

func (h *AnalysisHandler) GetHistory(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	tier, _ := c.Get("tier")
	analyses, err := h.analysisService.GetUserAnalyses(c.Request.Context(), userID.(string), tier.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": analyses,
	})
}

func (h *AnalysisHandler) GetByID(c *gin.Context) {
	id := c.Param("id")

	// check if user owns it (optional, but good practice. For now assume FindByID doesn't filter user, but we should verify)
	analysis, err := h.analysisService.GetAnalysisByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if analysis == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Analysis not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": analysis,
	})
}
