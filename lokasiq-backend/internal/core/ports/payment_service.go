package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type PaymentService interface {
	CreateUpgradeInvoice(ctx context.Context, userID, newTier string) (*domain.Invoice, error)
	HandleNotification(ctx context.Context, payload map[string]interface{}) error
}
