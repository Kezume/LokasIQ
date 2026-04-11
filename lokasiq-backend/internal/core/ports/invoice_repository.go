package ports

import (
	"context"

	"github.com/lokasiq/backend/internal/core/domain"
)

type InvoiceRepository interface {
	Create(ctx context.Context, invoice *domain.Invoice) error
	FindByOrderID(ctx context.Context, orderID string) (*domain.Invoice, error)
	UpdateStatus(ctx context.Context, orderID, status string) error
	FindLatestByUserID(ctx context.Context, userID string) (*domain.Invoice, error)
}
