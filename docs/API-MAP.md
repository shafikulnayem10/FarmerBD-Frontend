# API map: every backend endpoint and its place in the app

The backend has **165 endpoints**. This page says for each one which page uses it, what the user does there and which role is allowed. Issue: #65.

| Group | Endpoints |
| --- | --- |
| Login and account | 4 |
| Public shop | 8 |
| Buyer | 34 |
| Farmer | 34 |
| Transporter | 11 |
| Every logged-in user | 9 |
| Admin | 53 |
| **Used in the interface** | **153** |
| Called by other servers, or no data to show | 8 |
| Not used, with a reason | 4 |
| **Total** | **165** |

How to read the tables:

- Paths are written without `/api`. `{id}` stands for a real id.
- **Role** is who the backend allows. Words in brackets say which of them use it in our app, or what else is needed.
- **Code** is one file that makes the call, inside `src`. Other files may use the same endpoint.
- Checked on 2 January 2027 against the API list of the deployed backend (`/api/docs-json`) and the code. It shows that the code calls each endpoint. It is not a test result.

## Login and account (4)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `POST /auth/register` | `/register` | Create a buyer, farmer or transporter account | Public | `lib/server/auth.ts` |
| `POST /auth/login` | `/login` | Log in, then go to the home page of the role | Public | `lib/server/auth.ts` |
| `POST /auth/logout` | Every role's menu | "Log out" | Any logged-in user | `lib/server/auth.ts` |
| `PATCH /auth/password` | `/account/password`, `/farmer/password`, `/transporter/password` | Change password | Any logged-in user (buyer, farmer, transporter) | `lib/server/auth.ts` |

## Public shop (8)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /categories` | `/marketplace`, `/marketplace/filters`, `/farmer/products/new`, `/farmer/products/{id}`, `/farmer/analytics/demand` | Category filter and category choice in the product form | Public | `features/buyer/MarketplaceBar.tsx` |
| `GET /products` | `/`, `/marketplace` | Newest products, search, filters, sorting and pages | Public | `features/buyer/MarketplaceResults.tsx` |
| `GET /products/{id}` | `/products/{id}`, `/checkout/buy-now` | Show product details; check price and stock before buying | Public | `features/buyer/publicData.ts` |
| `GET /products/compare` | `/compare` | Compare products side by side | Public | `app/compare/page.tsx` |
| `GET /products/{id}/related` | `/products/{id}`, `/compare` | Show related products; suggest products to compare | Public | `features/buyer/RelatedProducts.tsx` |
| `GET /products/{id}/reviews` | `/products/{id}`, `/farmer/analytics/reviews` | Read reviews, load more | Public | `features/buyer/ProductReviews.tsx` |
| `GET /farmers/{farmerId}/public-profile` | `/farmers/{id}`, `/` | Show the farm | Public | `features/buyer/publicData.ts` |
| `GET /farmers/{farmerId}/products` | `/farmers/{id}` | Show the farm's products | Public | `features/buyer/FarmerProducts.tsx` |

## Buyer (34)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /buyers/me` | `/account`, `/account/profile` | Show own profile | Buyer | `app/account/profile/page.tsx` |
| `PATCH /buyers/me` | `/account/profile` | Save profile | Buyer | `features/buyer/ProfileForm.tsx` |
| `GET /buyers/me/addresses` | `/account/profile`, `/account/addresses/{id}`, `/cart`, `/checkout`, `/checkout/buy-now` | List addresses, choose a delivery address | Buyer | `features/buyer/AddressList.tsx` |
| `POST /buyers/me/addresses` | `/account/addresses/new` | Add an address | Buyer | `features/buyer/AddressForm.tsx` |
| `PATCH /buyers/me/addresses/{id}` | `/account/addresses/{id}` | Edit an address | Buyer | `features/buyer/AddressForm.tsx` |
| `DELETE /buyers/me/addresses/{id}` | `/account/profile` | Delete an address | Buyer | `features/buyer/AddressList.tsx` |
| `GET /cart` | `/cart`, `/checkout` | Show the cart with its totals | Buyer | `features/buyer/CartView.tsx` |
| `POST /cart/items` | `/products/{id}` | Add to cart | Buyer | `features/buyer/AddToCart.tsx` |
| `PATCH /cart/items/{itemId}` | `/cart` | Change a quantity | Buyer | `features/buyer/CartView.tsx` |
| `DELETE /cart/items/{itemId}` | `/cart` | Remove a product | Buyer | `features/buyer/CartView.tsx` |
| `DELETE /cart` | `/cart` | Clear the cart | Buyer | `features/buyer/CartView.tsx` |
| `GET /deliveries/fare-estimate` | `/checkout/buy-now` | Show the delivery fee | Any logged-in user (buyer) | `features/buyer/BuyNowView.tsx` |
| `POST /orders/checkout` | `/checkout` | Place the order from the cart | Buyer | `features/buyer/CheckoutView.tsx` |
| `POST /orders/buy-now` | `/checkout/buy-now` | Order one product directly | Buyer | `features/buyer/BuyNowView.tsx` |
| `GET /checkout-groups/{id}` | `/checkout/placed/{id}`, `/payment/result`, `/orders/{id}` | Show the placed orders and the payment state | Buyer | `features/buyer/OrderPlaced.tsx` |
| `POST /checkout-groups/{id}/pay` | `/orders/{id}`, `/payment/result` | Pay online | Buyer | `features/buyer/usePay.ts` |
| `GET /buyers/me/checkout-groups` | `/payment/result` | Find the payment the buyer came back from | Buyer | `features/buyer/PaymentResult.tsx` |
| `GET /buyers/me/orders` | `/orders`, `/account/purchases` | List own orders by status | Buyer | `features/buyer/OrderList.tsx` |
| `GET /orders/{id}` | `/orders/{id}`, `/orders/{id}/review`, `/farmer/orders/{id}` | Show order details | Any logged-in user (buyer, farmer) | `features/buyer/OrderDetails.tsx` |
| `GET /orders/{id}/timeline` | `/orders/{id}`, `/farmer/orders/{id}` | Show what happened to the order | Any logged-in user (buyer, farmer) | `features/buyer/OrderDetails.tsx` |
| `PATCH /orders/{id}/cancel` | `/orders/{id}` | Cancel order, with a reason | Buyer | `features/buyer/OrderActions.tsx` |
| `PATCH /orders/{id}/confirm-delivery` | `/orders/{id}` | Confirm delivery | Buyer | `features/buyer/OrderActions.tsx` |
| `GET /buyers/me/reviewable-items` | `/account/reviews`, `/orders/{id}/review` | List products that can be reviewed | Buyer | `features/buyer/MyReviews.tsx` |
| `GET /buyers/me/reviews` | `/account/reviews` | List own reviews | Buyer | `features/buyer/MyReviews.tsx` |
| `POST /reviews` | `/orders/{id}/review` | Write a review | Buyer | `features/buyer/WriteReview.tsx` |
| `PATCH /reviews/{id}` | `/account/reviews` | Edit a review | Buyer | `features/buyer/MyReviews.tsx` |
| `DELETE /reviews/{id}` | `/account/reviews` | Delete a review | Buyer | `features/buyer/MyReviews.tsx` |
| `GET /wishlist` | `/saved` | List saved products | Buyer | `features/buyer/Wishlist.tsx` |
| `GET /wishlist/{productId}/status` | `/products/{id}` | Show if the product is saved | Buyer | `features/buyer/SaveButton.tsx` |
| `POST /wishlist/{productId}` | `/products/{id}` | Save the product | Buyer | `features/buyer/SaveButton.tsx` |
| `DELETE /wishlist/{productId}` | `/products/{id}`, `/saved` | Remove a saved product | Buyer | `features/buyer/Wishlist.tsx` |
| `POST /products/{productId}/reports` | `/products/{id}` | Report a product | Buyer | `features/buyer/ReportProduct.tsx` |
| `GET /buyers/me/product-reports` | `/account/reports` | Follow own reports | Buyer | `features/buyer/MyReports.tsx` |
| `GET /reports/me/purchases` | `/account/purchases` | Show spending for a period | Buyer | `features/buyer/PurchasesReport.tsx` |

## Farmer (34)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /farmers/me` | `/farmer`, `/farmer/profile` | Show the farm profile and verification status | Farmer | `app/farmer/profile/page.tsx` |
| `PATCH /farmers/me` | `/farmer/profile` | Save the farm profile | Farmer | `features/farmer/ProfileForm.tsx` |
| `POST /farmers/me/profile-image` | `/farmer/profile` | Upload a profile photo | Farmer | `features/farmer/ProfilePhoto.tsx` |
| `GET /farmers/me/products` | `/farmer`, `/farmer/products`, `/farmer/reports`, `/farmer/analytics/demand`, `/farmer/analytics/premium` | List own products by status; product names and choices in reports | Farmer | `app/farmer/products/page.tsx` |
| `GET /farmers/me/products/{id}` | `/farmer/products/{id}`, `/farmer/products/{id}/stock` | Open one product | Farmer | `app/farmer/products/[id]/page.tsx` |
| `POST /products` | `/farmer/products/new` | Create a product | Farmer | `app/farmer/products/new/page.tsx` |
| `PATCH /products/{id}` | `/farmer/products/{id}` | Edit a product | Farmer | `app/farmer/products/[id]/page.tsx` |
| `DELETE /products/{id}` | `/farmer/products/{id}` | Delete a product | Farmer | `app/farmer/products/[id]/page.tsx` |
| `PATCH /products/{productID}/status` | `/farmer/products/new`, `/farmer/products/{id}` | Publish or archive | Farmer | `app/farmer/products/[id]/page.tsx` |
| `PATCH /products/{id}/stock` | `/farmer/products/{id}/stock` | Update the stock | Farmer | `app/farmer/products/[id]/stock/page.tsx` |
| `GET /products/{productId}/images` | `/farmer/products/{id}/photos` | Show the photos | Farmer | `app/farmer/products/[id]/photos/page.tsx` |
| `POST /products/{productId}/images` | `/farmer/products/{id}/photos` | Upload a photo | Farmer | `app/farmer/products/[id]/photos/page.tsx` |
| `PATCH /products/{productId}/images/{imageId}/primary` | `/farmer/products/{id}/photos` | Choose the main photo | Farmer | `app/farmer/products/[id]/photos/page.tsx` |
| `DELETE /products/{productId}/images/{imageId}` | `/farmer/products/{id}/photos` | Delete a photo | Farmer | `app/farmer/products/[id]/photos/page.tsx` |
| `GET /farmers/me/orders` | `/farmer`, `/farmer/orders` | List orders by status | Farmer | `app/farmer/orders/page.tsx` |
| `PATCH /orders/{id}/accept` | `/farmer/orders/{id}` | Accept an order | Farmer | `app/farmer/orders/[id]/page.tsx` |
| `PATCH /orders/{id}/reject` | `/farmer/orders/{id}` | Reject an order, with a reason | Farmer | `app/farmer/orders/[id]/page.tsx` |
| `PATCH /orders/{id}/status` | `/farmer/orders/{id}` | Move the order to the next step | Farmer | `app/farmer/orders/[id]/page.tsx` |
| `GET /subscriptions/plans` | `/farmer/subscription` | Show the plans | Public | `app/farmer/subscription/page.tsx` |
| `GET /subscriptions/me` | `/farmer/subscription`, `/farmer/reports`, `/payment/result` | Show the current plan | Farmer | `app/farmer/subscription/page.tsx` |
| `GET /subscriptions/me/history` | `/farmer/subscription`, `/payment/result` | Show earlier subscriptions | Farmer | `app/farmer/subscription/page.tsx` |
| `POST /subscriptions` | `/farmer/subscription` | Buy premium | Farmer | `app/farmer/subscription/page.tsx` |
| `GET /analytics/me/overview` | `/farmer`, `/farmer/analytics`, `/farmer/analytics/reviews` | Summary numbers | Farmer | `app/farmer/page.tsx` |
| `GET /analytics/me/inventory` | `/farmer/analytics` | Stock insight | Farmer | `app/farmer/analytics/page.tsx` |
| `GET /analytics/me/reviews` | `/farmer/analytics/reviews` | Review insight | Farmer | `app/farmer/analytics/reviews/page.tsx` |
| `GET /analytics/me/sales` | `/farmer/analytics`, `/farmer/analytics/premium` | Sales charts | Farmer (premium) | `app/farmer/analytics/page.tsx` |
| `GET /analytics/me/products` | `/farmer/analytics/premium` | Best selling products | Farmer (premium) | `app/farmer/analytics/premium/page.tsx` |
| `GET /analytics/me/demand` | `/farmer/analytics/demand` | Demand by district and product | Farmer (premium) | `app/farmer/analytics/demand/page.tsx` |
| `GET /analytics/me/price-trends` | `/farmer/analytics/premium` | Price trend of a category | Farmer (premium) | `app/farmer/analytics/premium/page.tsx` |
| `GET /analytics/me/seasonality` | `/farmer/analytics/demand` | Best months of a category | Farmer (premium) | `app/farmer/analytics/demand/page.tsx` |
| `GET /analytics/me/recommendations` | `/farmer/analytics/premium` | Recommendations | Farmer (premium) | `app/farmer/analytics/premium/page.tsx` |
| `GET /reports/me/sales` | `/farmer/reports` | Sales report and CSV download | Farmer | `features/farmer/ReportList.tsx` |
| `GET /reports/me/inventory` | `/farmer/reports` | Stock report and CSV download | Farmer | `features/farmer/ReportList.tsx` |
| `GET /reports/me/stock-adjustments` | `/farmer/reports`, `/farmer/products/{id}/stock` | Stock changes and CSV download | Farmer | `features/farmer/ReportList.tsx` |

## Transporter (11)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /transporters/me` | `/transporter`, `/transporter/jobs`, `/transporter/vehicle` | Show the vehicle profile and verification status | Transporter | `app/transporter/page.tsx` |
| `PATCH /transporters/me` | `/transporter/vehicle` | Save the vehicle profile | Transporter | `features/transporter/VehicleForm.tsx` |
| `PATCH /transporters/me/availability` | `/transporter` | Go available or unavailable | Transporter | `features/transporter/AvailabilityCard.tsx` |
| `GET /transporters/me/available-jobs` | `/transporter`, `/transporter/jobs` | Count and list open jobs | Transporter | `features/transporter/JobList.tsx` |
| `POST /transporters/me/jobs/{orderId}/claim` | `/transporter/jobs` | Claim a job | Transporter | `features/transporter/JobList.tsx` |
| `GET /transporters/me/deliveries` | `/transporter`, `/transporter/deliveries`, `/transporter/earnings` | Active deliveries, history, deliveries by status | Transporter | `features/transporter/ActiveDeliveries.tsx` |
| `GET /deliveries/{id}` | `/transporter/deliveries/{id}` | Open one delivery | Transporter (the API also allows admin) | `features/transporter/DeliveryView.tsx` |
| `PATCH /deliveries/{id}/status` | `/transporter/deliveries/{id}` | Move to the next step, or mark as failed with a reason | Transporter | `features/transporter/DeliveryView.tsx` |
| `PATCH /deliveries/{id}/decline` | `/transporter/deliveries/{id}` | Decline the delivery, with a reason | Transporter | `features/transporter/DeliveryView.tsx` |
| `GET /transporters/me/earnings` | `/transporter`, `/transporter/earnings` | Earnings and completed deliveries of a period | Transporter | `features/transporter/EarningsSummary.tsx` |
| `GET /reports/me/deliveries` | `/transporter` | Chart: earnings by route | Transporter | `features/transporter/HomeCharts.tsx` |

## Every logged-in user (9)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /notifications` | `/notifications` | List notifications | Any logged-in user | `features/notifications/NotificationList.tsx` |
| `GET /notifications/unread-count` | Header of every role | Number on the bell | Any logged-in user | `features/notifications/useUnreadCount.ts` |
| `PATCH /notifications/{id}/read` | `/notifications` | Open a notification | Any logged-in user | `features/notifications/NotificationList.tsx` |
| `PATCH /notifications/read-all` | `/notifications` | Mark all as read | Any logged-in user | `features/notifications/NotificationList.tsx` |
| `POST /chat/conversations` | `/assistant`, floating assistant | Start a chat | Any logged-in user | `features/assistant/ConversationList.tsx` |
| `GET /chat/conversations` | `/assistant` | List chats | Any logged-in user | `features/assistant/ConversationList.tsx` |
| `GET /chat/conversations/{id}/messages` | `/assistant/{id}` | Read a chat | Any logged-in user | `features/assistant/ChatView.tsx` |
| `POST /chat/conversations/{id}/messages` | `/assistant/{id}`, floating assistant | Ask the assistant | Any logged-in user | `features/assistant/ChatView.tsx` |
| `DELETE /chat/conversations/{id}` | `/assistant` | Delete a chat | Any logged-in user | `features/assistant/ConversationList.tsx` |

## Admin (53)

| Endpoint | Page | What the user does | Role | Code |
| --- | --- | --- | --- | --- |
| `GET /admin/dashboard` | `/admin` | Summary cards | Admin | `app/admin/page.tsx` |
| `GET /admin/analytics/platform` | `/admin`, `/admin/analytics` | Platform numbers and charts | Admin | `app/admin/analytics/page.tsx` |
| `GET /admin/users` | `/admin/users` | Search and filter users | Admin | `app/admin/users/page.tsx` |
| `PATCH /admin/users/{id}/status` | `/admin/users` | Suspend or activate a user | Admin | `app/admin/users/page.tsx` |
| `GET /admin/farmers` | `/admin/verification`, `/admin/verification/farmers/{id}`, `/admin/subscriptions` | List farmers | Admin | `app/admin/verification/page.tsx` |
| `PATCH /admin/farmers/{id}/verification` | `/admin/verification`, `/admin/verification/farmers/{id}` | Verify or reject a farmer | Admin | `features/admin/Verification.tsx` |
| `GET /admin/transporters` | `/admin/verification`, `/admin/verification/transporters/{id}`, `/admin`, `/admin/orders/{id}` | List transporters, find a free driver | Admin | `app/admin/verification/page.tsx` |
| `POST /admin/transporters` | `/admin/verification` | Add a transporter | Admin | `features/admin/AddTransporterDialog.tsx` |
| `PATCH /admin/transporters/{id}/verification` | `/admin/verification`, `/admin/verification/transporters/{id}` | Verify or reject a transporter | Admin | `features/admin/Verification.tsx` |
| `GET /admin/products` | `/admin/products`, `/admin/products/{id}/stock-logs` | Search and filter products | Admin | `app/admin/products/page.tsx` |
| `PATCH /admin/products/{id}/moderation` | `/admin/products` | Block or allow a product | Admin | `features/admin/ModerateProductDialog.tsx` |
| `GET /admin/products/{id}/stock-logs` | `/admin/products/{id}/stock-logs` | Show stock changes | Admin | `app/admin/products/[id]/stock-logs/page.tsx` |
| `GET /admin/reviews` | `/admin/reviews` | List reviews | Admin | `app/admin/reviews/page.tsx` |
| `PATCH /admin/reviews/{id}/visibility` | `/admin/reviews` | Hide or show a review | Admin | `app/admin/reviews/page.tsx` |
| `GET /admin/product-reports` | `/admin/product-reports`, `/admin` | List product reports | Admin | `app/admin/product-reports/page.tsx` |
| `GET /admin/product-reports/{id}` | `/admin/product-reports`, `/admin/product-reports/{id}` | Open one report | Admin | `app/admin/product-reports/[id]/page.tsx` |
| `PATCH /admin/product-reports/{id}/status` | `/admin/product-reports/{id}` | Decide a report | Admin | `app/admin/product-reports/[id]/page.tsx` |
| `GET /admin/orders` | `/admin/orders`, `/admin` | List and filter orders | Admin | `app/admin/orders/page.tsx` |
| `GET /admin/orders/{id}` | `/admin/orders/{id}` | Open one order | Admin | `app/admin/orders/[id]/page.tsx` |
| `PATCH /admin/orders/{id}/assign-transporter` | `/admin/orders/{id}`, `/admin` | Assign a transporter | Admin | `features/admin/OrderDialogs.tsx` |
| `PATCH /admin/orders/{id}/cancel` | `/admin/orders/{id}` | Cancel an order, with a reason | Admin | `app/admin/orders/[id]/page.tsx` |
| `POST /admin/orders/{id}/refund` | `/admin/orders/{id}`, `/admin` | Record a refund | Admin | `app/admin/orders/[id]/page.tsx` |
| `GET /admin/deliveries` | `/admin/deliveries` | List deliveries | Admin | `app/admin/deliveries/page.tsx` |
| `PATCH /admin/deliveries/{id}/cancel` | `/admin/deliveries` | Cancel a delivery before pickup | Admin | `app/admin/deliveries/page.tsx` |
| `GET /admin/payments` | `/admin/payments`, `/admin` | List payments, and those that need attention | Admin | `app/admin/payments/page.tsx` |
| `GET /admin/payments/{id}` | `/admin/payments/{id}` | Open one payment | Admin | `app/admin/payments/[id]/page.tsx` |
| `POST /admin/payments/{id}/release` | `/admin/payments/{id}` | Release a held payment | Admin | `app/admin/payments/[id]/page.tsx` |
| `POST /admin/payments/{id}/reject-hold` | `/admin/payments`, `/admin/payments/{id}` | Reject a held payment | Admin | `features/admin/PaymentDialogs.tsx` |
| `POST /admin/payments/{id}/mark-refunded` | `/admin/payments`, `/admin/payments/{id}` | Mark as refunded | Admin | `features/admin/PaymentDialogs.tsx` |
| `GET /admin/subscriptions` | `/admin/subscriptions` | List subscriptions | Admin | `app/admin/subscriptions/page.tsx` |
| `POST /admin/subscriptions/grant` | `/admin/subscriptions` | Give premium to a farmer | Admin | `features/admin/GrantPremiumDialog.tsx` |
| `PATCH /admin/subscriptions/{id}/revoke` | `/admin/subscriptions` | Revoke a subscription | Admin | `app/admin/subscriptions/page.tsx` |
| `GET /admin/subscription-plans` | `/admin/settings` | List plans | Admin | `features/admin/SettingsPlans.tsx` |
| `PATCH /admin/subscription-plans/{id}` | `/admin/settings` | Edit a plan | Admin | `features/admin/SettingsPlans.tsx` |
| `GET /admin/categories` | `/admin/settings` | List categories | Admin | `features/admin/SettingsCategories.tsx` |
| `POST /admin/categories` | `/admin/settings` | Add a category | Admin | `features/admin/SettingsCategories.tsx` |
| `PATCH /admin/categories/{id}` | `/admin/settings` | Edit a category | Admin | `features/admin/SettingsCategories.tsx` |
| `DELETE /admin/categories/{id}` | `/admin/settings` | Delete a category | Admin | `features/admin/SettingsCategories.tsx` |
| `GET /admin/fuel-prices` | `/admin/settings`, `/admin` | Show fuel prices | Admin | `features/admin/SettingsFuelPrice.tsx` |
| `POST /admin/fuel-prices` | `/admin/settings` | Add a fuel price | Admin | `features/admin/SettingsFuelPrice.tsx` |
| `GET /admin/delivery-settings` | `/admin/settings` | Show the delivery fee settings | Admin | `features/admin/SettingsDelivery.tsx` |
| `PATCH /admin/delivery-settings` | `/admin/settings` | Save the delivery fee settings | Admin | `features/admin/SettingsDelivery.tsx` |
| `GET /admin/reports/sales` | `/admin/reports`, `/admin/reports/sales` | Sales report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/orders` | `/admin/reports`, `/admin/reports/orders`, `/admin`, `/admin/analytics` | Orders report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/inventory` | `/admin/reports`, `/admin/reports/inventory` | Inventory report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/stock-adjustments` | `/admin/reports`, `/admin/reports/stock-adjustments` | Stock adjustments report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/deliveries` | `/admin/reports`, `/admin/reports/deliveries` | Deliveries report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/district-supply` | `/admin/reports`, `/admin/reports/district-supply` | District supply report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/platform-revenue` | `/admin/reports`, `/admin/reports/platform-revenue` | Revenue report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/subscriptions` | `/admin/reports`, `/admin/reports/subscriptions` | Subscriptions report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /admin/reports/payments` | `/admin/reports`, `/admin/reports/payments` | Payments report and CSV download | Admin | `features/admin/reports.ts` |
| `GET /health` | `/admin/system-status` | Check the server | Public (admin page) | `app/admin/system-status/page.tsx` |
| `GET /health/ready` | `/admin/system-status` | Check the database | Public (admin page) | `app/admin/system-status/page.tsx` |

## Called by other servers, or no data to show (8)

| Endpoint | Called by | Reason |
| --- | --- | --- |
| `GET /payments/stripe/return` | Stripe | Stripe sends the buyer's browser here after paying. The backend then redirects to our `/payment/result` page. |
| `GET /payments/stripe/cancel` | Stripe | Same as above, when the buyer leaves the Stripe page without paying. |
| `POST /payments/stripe/webhook` | Stripe | Stripe tells the backend about the payment. It needs Stripe's signature, so a browser cannot call it. |
| `POST /payments/sslcommerz/success` | SSLCommerz | Called by the SSLCommerz server. Our online payment uses Stripe. |
| `POST /payments/sslcommerz/fail` | SSLCommerz | Called by the SSLCommerz server. Our online payment uses Stripe. |
| `POST /payments/sslcommerz/cancel` | SSLCommerz | Called by the SSLCommerz server. Our online payment uses Stripe. |
| `POST /payments/sslcommerz/ipn` | SSLCommerz | Called by the SSLCommerz server. Our online payment uses Stripe. |
| `GET /` | Nobody | The root address of the API. It has no data for a page. `/admin/system-status` uses the two health endpoints instead. |

## Not used, with a reason (4)

| Endpoint | Role | Reason | Could be added? |
| --- | --- | --- | --- |
| `GET /auth/me` | Any logged-in user | Login and registration already return the user, and the login session keeps it. | No |
| `GET /products/{id}/reviews/summary` | Public | The product answer already has the average rating and the number of ratings, and the product page shows both. | Optional: a count for each star on the product page (issue 23) |
| `GET /fuel-prices/current` | Public | Buyers need the delivery fee, not the fuel price. The backend calculates the fee and the cart and Buy now show it. Admins see fuel prices in `/admin/settings`. | No |
| `POST /admin/subscription-plans` | Admin | Issue 41 asked only to list and edit plans, because the plans already exist in the backend. | Optional: an "Add plan" button in `/admin/settings`. The dialog text there already says "Create or edit a plan" |
