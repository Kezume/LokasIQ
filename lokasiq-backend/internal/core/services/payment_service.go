package services

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/lokasiq/backend/internal/core/domain"
	"github.com/lokasiq/backend/internal/core/ports"
	"github.com/lokasiq/backend/internal/pkg/midtrans"
)

type paymentService struct {
	invoiceRepo ports.InvoiceRepository
	userRepo    ports.UserRepository
}

// Ensure the db or user repo has a way to update tier. For simplicity using userRepo with GORM direct updating inside here or in repo.
// We'll assume userRepo has a method to update tier or we use DB directly, let's just stick to clean architecture as much as possible.
func NewPaymentService(invoiceRepo ports.InvoiceRepository, userRepo ports.UserRepository) ports.PaymentService {
	return &paymentService{
		invoiceRepo: invoiceRepo,
		userRepo:    userRepo,
	}
}

func (s *paymentService) CreateUpgradeInvoice(ctx context.Context, userID, newTier string) (*domain.Invoice, error) {
	// Simple pricing logic
	var amount float64
	if newTier == "Basic" {
		amount = 99000
	} else if newTier == "Pro" {
		amount = 299000
	} else if newTier == "Enterprise" {
		amount = 1499000
	} else {
		return nil, errors.New("invalid tier")
	}

	user, err := s.userRepo.FindByID(ctx, userID)
	if err != nil || user == nil {
		return nil, errors.New("user not found")
	}

	orderID := fmt.Sprintf("INV-%s-%d", userID[:8], time.Now().Unix())

	midtransRes, err := midtrans.CreateTransaction(orderID, int64(amount), user.FullName, user.Email, newTier)
	if err != nil {
		return nil, err
	}

	invoice := &domain.Invoice{
		UserID:      user.ID,
		OrderID:     orderID,
		Amount:      amount,
		Status:      "TUNDA",
		TierUpgrade: newTier,
		SnapURL:     midtransRes.RedirectURL,
	}

	err = s.invoiceRepo.Create(ctx, invoice)
	if err != nil {
		return nil, err
	}

	return invoice, nil
}

func (s *paymentService) HandleNotification(ctx context.Context, payload map[string]interface{}) error {
	// Simplified Midtrans Notification Handling
	orderID, ok := payload["order_id"].(string)
	if !ok {
		return errors.New("invalid order id format")
	}
	transactionStatus, ok := payload["transaction_status"].(string)
	if !ok {
		return errors.New("invalid transaction status")
	}

	invoice, err := s.invoiceRepo.FindByOrderID(ctx, orderID)
	if err != nil || invoice == nil {
		return errors.New("invoice not found")
	}

	// Midtrans basic status mapping
	var newStatus string
	if transactionStatus == "capture" || transactionStatus == "settlement" {
		newStatus = "BERHASIL"
		// Upgrade the user's tier
		s.upgradeUserTier(ctx, invoice.UserID.String(), invoice.TierUpgrade)
	} else if transactionStatus == "cancel" || transactionStatus == "deny" || transactionStatus == "expire" {
		newStatus = "GAGAL"
	} else {
		newStatus = "TUNDA"
	}

	return s.invoiceRepo.UpdateStatus(ctx, orderID, newStatus)
}

func (s *paymentService) upgradeUserTier(ctx context.Context, userID, newTier string) {
	err := s.userRepo.UpdateTier(ctx, userID, newTier)
	if err != nil {
		fmt.Printf("Failed to upgrade user %s to tier %s: %v\n", userID, newTier, err)
	}
}
