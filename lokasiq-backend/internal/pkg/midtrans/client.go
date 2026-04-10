package midtrans

import (
	"os"
	"strconv"

	midtrans "github.com/midtrans/midtrans-go"
	"github.com/midtrans/midtrans-go/snap"
)

var SnapClient snap.Client

func InitMidtrans() {
	serverKey := os.Getenv("MIDTRANS_SERVER_KEY")
	isProdStr := os.Getenv("MIDTRANS_IS_PRODUCTION")

	env := midtrans.Sandbox
	if isProd, _ := strconv.ParseBool(isProdStr); isProd {
		env = midtrans.Production
	}

	SnapClient.New(serverKey, env)
}

func CreateTransaction(orderID string, amount int64, customerName, customerEmail, tierName string) (*snap.Response, error) {
	req := &snap.Request{
		TransactionDetails: midtrans.TransactionDetails{
			OrderID:  orderID,
			GrossAmt: amount,
		},
		CustomerDetail: &midtrans.CustomerDetails{
			FName: customerName,
			Email: customerEmail,
		},
		Items: &[]midtrans.ItemDetails{
			{
				ID:    "TIER_" + tierName,
				Price: amount,
				Qty:   1,
				Name:  "Upgrade to " + tierName + " Tier",
			},
		},
	}

	return SnapClient.CreateTransaction(req)
}
