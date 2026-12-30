Smart Store Management System – Full Project Documentation
1. Project Overview

Project Name: Smart Store Management System

A universal store management application designed for **all types of retail & local stores** — Kirana/Grocery, Supermarket/Mini Mart, Medical/Pharmacy, Clothing & Boutique, Electronics & Mobile, Hardware, Stationery, Bakery & Cafe, Footwear, Cosmetics, General Store, and more.

Frontend: React + Vite (Progressive Web App — Web & Mobile)
Backend: Spring Boot REST API
Database: MySQL
Authentication: JWT Authentication
Reports: PDF Receipt Generation

Objective

A complete Store Management System for all types of stores to manage:

Products
Stock Inventory
Customers
Sales
Purchases
Expenses
Profit Calculation
Dashboard Analytics
Receipt Generation
Low Stock Alerts
2. User Roles
Admin

Can manage:

Products
Categories
Stock
Customers
Sales
Expenses
Suppliers
Reports
Dashboard
Staff (Optional)

Can:

Create Sales
Generate Bills
View Products

Cannot:

Delete Products
View Profit Reports
3. Core Features
A. Dashboard Module

Show:

Today's Summary
Total Sales Today
Total Revenue Today
Total Profit Today
Total Customers
Monthly Summary
Monthly Revenue
Monthly Profit
Monthly Expenses
Inventory Summary
Total Products
Out of Stock Products
Low Stock Products
Charts
Daily Sales Chart
Monthly Revenue Chart
Product Wise Sales Chart
B. Product Management
Features
Add Product
Update Product
Delete Product
Search Product
Barcode Support
Product Fields
Field	Type
Product Id	Long
Product Name	String
SKU Code	String
Category	String
Purchase Price	Decimal
Selling Price	Decimal
Current Stock	Integer
Minimum Stock	Integer
Barcode	String
Created Date	Date
C. Category Management

Examples:

Rice
Oil
Biscuit
Soap
Shampoo
Grocery
Beverages
Features
Add Category
Update Category
Delete Category
D. Inventory Management
Features
Stock In
Stock Out
Stock Adjustment
Stock History
Low Stock Alert

Example:

Rice = 5 Qty
Minimum Stock = 10

Alert:
Low Stock Warning
E. Supplier Management
Fields
Supplier Name
Mobile
Address
GST Number
Features
Add Supplier
Update Supplier
Purchase History
F. Purchase Module

When new stock arrives.

Purchase Entry
Select Supplier
Select Products
Enter Quantity
Enter Purchase Price
Auto Update

Stock automatically increases.

G. Customer Management
Fields
Customer Name
Mobile Number
Address
Features
Add Customer
Customer Purchase History
Customer Outstanding Balance
H. Sales Module
Billing Screen
Select Customer
Select Product
Enter Quantity
Calculate Amount
Generate Bill
Auto Calculation
Price = 100
Qty = 2

Total = 200
I. Receipt Generation

Generate PDF Receipt

Example:

ABC Kirana Store

Receipt No: 1001

Product       Qty     Amount

Rice          2       120
Oil           1       150

-------------------
Total = 270
-------------------

Thank You
Visit Again
Features
PDF Download
Print Receipt
Share Receipt
J. Expense Management

Store expenses:

Electricity Bill
Rent
Staff Salary
Internet
Other Expenses
Profit Formula
Profit =
Total Revenue
-
Purchase Cost
-
Expenses
K. Profit & Loss Module
Show

Daily Profit

Revenue = 5000

Cost = 3500

Profit = 1500

Monthly Profit

Yearly Profit

L. Reports Module
Reports
Sales Report
Daily
Weekly
Monthly
Purchase Report
Supplier Wise
Date Wise
Stock Report
Available Stock
Low Stock
Profit Report
Daily Profit
Monthly Profit
M. Notification Module
Alerts
Low Stock Alert
Out Of Stock Alert
Daily Sales Summary

Push Notification in React Native.

N. Search & Filter

Search by:

Product Name
Category
Customer
Supplier

Filters:

Date Range
Category
Stock Status
4. Advanced Features (Recommended)
Barcode Scanner

Scan product and add to bill instantly.

QR Code Receipt

Every receipt contains QR Code.

Offline Mode

Store sales locally and sync later.

Multi Store Support

Manage multiple branches.

GST Billing

Automatic GST calculation.

UPI Payment
PhonePe
Google Pay
Paytm
WhatsApp Receipt

Send bill directly to customer.

5. Database Tables
Users
id
username
password
role
Categories
id
name
Products
id
category_id
name
purchase_price
selling_price
stock
Suppliers
id
name
mobile
Customers
id
name
mobile
Purchases
id
supplier_id
total_amount
Purchase_Items
id
purchase_id
product_id
qty
Sales
id
customer_id
total_amount
payment_mode (CASH / UPI)
payment_status (PAID / CREDIT / PARTIALLY_PAID)
paid_amount
due_amount
upi_ref_no (Optional)
Store_Settings (Per Store)
store_id
upi_id
upi_payee_name
upi_qr_image_url (Optional)
Sale_Items
id
sale_id
product_id
qty
Expenses
id
expense_name
amount
Notifications
id
title
message
6. Spring Boot Modules
auth-service
user-service
product-service
category-service
inventory-service
supplier-service
customer-service
purchase-service
sales-service
expense-service
report-service
dashboard-service
notification-service
7. React Native Screens
Authentication
Login
Forgot Password
Dashboard
Home Dashboard
Product
Product List
Add Product
Customer
Customer List
Add Customer
Supplier
Supplier List
Add Supplier
Sales
Create Bill
Bill History
Purchase
Purchase Entry
Reports
Sales Report
Profit Report
Settings
User Profile
Store Settings


2. User Roles (Version 1 MVP)
Owner (Admin)

The Owner is the only user of the application in Version 1. The Owner has complete access to all features and settings.

Owner Permissions
Dashboard
Store Registration & Profile
Product Management
Category Management
Inventory Management
Supplier Management
Purchase Management
Customer Management
Sales & Billing
Receipt Generation
Expense Management
Profit & Loss Reports
Sales Reports
Purchase Reports
Inventory Reports
Customer Credit Management
WhatsApp Bill Sharing
Store Settings
Backup & Restore (Future)
Authentication

Only the Store Owner can log in.

Workflow
Register a new store.
Create the owner account.
Log in using the registered mobile number or email and password.
Access only the data belonging to that store.

Each registered store has its own isolated data, including:

Products
Categories
Customers
Suppliers
Purchases
Sales
Expenses
Reports
Settings

No store can view another store's data.

Store Registration (Updated)

Every store must register before using the application.

Store Information
Store Name (Required)
Owner Name (Required)
Mobile Number (Required)
Email Address (Optional)
Password (Required)
Business / Store Type (Required — Kirana/Grocery, Supermarket, Medical/Pharmacy, Clothing, Electronics/Mobile, Hardware, Stationery, Bakery, Footwear, Cosmetics, General Retail, Other)
Store Address (Required)
City (Required)
State (Required)
PIN Code (Required)
Store Logo (Optional)
UPI ID (e.g., store@upi) (Optional, editable in Store Settings)
UPI Payee / Account Name (Optional)
UPI QR Code Image (Optional fallback)
WhatsApp Number for Receipts (Optional, defaults to Owner Mobile)
Receipt / Bill Prefix (Optional, default INV)
Default Low-Stock Alert Qty (Optional, default 5)
GST Number (Not asked during registration; optional in Store Settings later)

Post-Login Display
After login succeeds, both the **Store Name** and **Owner Name** are displayed prominently in the app header/sidebar and Dashboard greeting on both Web and Mobile PWA views.
After Registration

The system will:

Create a unique Store ID
Create the Owner account
Create a dedicated workspace for that store
Redirect the owner to the login page
Login

Only the Store Owner can log in.

Login Options
Mobile Number + Password
Email + Password (Optional)
Security
JWT Authentication
Encrypted Password (BCrypt)
Secure API Authorization

H. Sales & Billing Module (Updated)
Billing Process
Select Customer
Add Customer (if new)
Select Products
Enter Quantity
Apply Discount (Optional)
Select Payment Method (Cash / UPI)
Select Payment Status (Paid / Credit / Partial Payment)
Generate Bill

Payment Method Options (New)

When creating a bill with a customer and products, the owner chooses how the customer is paying:

1. Cash Payment

Owner selects Cash.
Enters Paid Amount (full or partial; ₹0 for Credit/Borrow).
System calculates Change Due (if cash received > bill amount) or Remaining Due (if partial/credit).
Bill is saved with Payment Mode = CASH.

2. UPI Payment (with Store Owner QR Code)

Every registered store owner can configure their own UPI details in Store Profile / Store Settings (each store's UPI ID and QR code are strictly isolated to that store):

UPI ID (VPA) — e.g., mykirana@ybl / 9876543210@upi
UPI Payee / Display Name — shown on the QR payment screen
Uploaded UPI QR Image (Optional) — fallback if the owner prefers their existing PhonePe / Google Pay / Paytm / BHIM static QR

UPI QR Payment Workflow

Owner creates the bill with the customer and products.
Owner selects UPI as the payment method.
Owner clicks the "Show UPI QR Code" button.
The app displays a clean QR Code modal/screen showing:
- Store Name & Payee Name
- Store Owner's UPI ID
- Exact Payable Amount (pre-filled from bill total or partial paid amount)
- Dynamic UPI QR Code (generated using standard UPI intent link: upi://pay?pa=<upi_id>&pn=<payee_name>&am=<amount>&cu=INR&tn=Bill_<bill_no>) — or the store owner's uploaded static QR image if preferred
- Copy UPI ID / Share QR option (Optional)
Customer scans the QR code using any UPI app (Google Pay, PhonePe, Paytm, BHIM, etc.) and completes the payment.
Owner verifies payment received and clicks "Payment Received / Confirm Paid".
Optional: Owner enters UPI Reference / UTR Number.
Bill is saved with Payment Mode = UPI and appropriate Payment Status (PAID or PARTIALLY PAID).

Payment Validation & Fallback

- If a store owner has not yet added their UPI ID or QR image, clicking "Show UPI QR Code" prompts them with a direct shortcut to "Add UPI Details in Store Settings" before taking a UPI payment.
- Works seamlessly in both online and offline PWA mode (dynamic QR generation works locally in the browser once the store's UPI ID is saved).
- Receipts (PDF & WhatsApp) display the Payment Mode (CASH / UPI) and UPI Reference No. (if entered).

8. Frontend PWA UI Architecture & Folder Structure (Web + Mobile)

The frontend is built as a **React + Vite Progressive Web App (PWA)** using **Tailwind CSS** and **Font Awesome**.

Separate Web vs. Mobile Experience

Instead of simply shrinking desktop screens, the app provides **dedicated Web and Mobile PWA layouts** powered by shared business logic, validation, and API services:

- **Mobile / Installed PWA View (`< 1024px` or standalone app mode)**
  - Native mobile app feel with safe-area padding (`viewport-fit=cover`, `env(safe-area-inset-*)`).
  - Top compact brand header, rounded sheet container, full-width touch-friendly controls (min 44-48px height), step-by-step registration wizard, and bottom navigation shell for main modules (Dashboard, Billing, Inventory, Customers, More).
- **Web / Desktop View (`>= 1024px`)**
  - Rich split-screen Auth layout (Store brand & feature highlights on the left, clean centered form card on the right).
  - Full sidebar navigation shell with multi-column tables and dashboards for main modules.

Recommended UI Folder Structure

```text
src/
├── api/                          # HTTP client wrapper (Spring Boot + JWT)
├── assets/                       # Bundled app assets (store-hero.jpg)
├── auth/                         # AuthContext.jsx, auth.service.js, authValidation.js
├── components/
│   ├── charts/                   # SalesTrendChart.jsx, InventoryStatusCard.jsx
│   ├── common/                   # Badge.jsx, Button.jsx, Input.jsx, ProductThumb.jsx
│   ├── guards/                   # ProtectedRoute.jsx, GuestRoute.jsx
│   └── layout/                   # PageContainer.jsx
├── data/                         # dashboardMockData.js, billsMockData.js
├── hooks/                        # useMediaQuery.js, usePWAInstall.js
├── img/                          # Extra UI images / logos / banners
├── layouts/
│   ├── auth/                     # AuthWebLayout.jsx, AuthMobileLayout.jsx
│   ├── web/                      # WebShellLayout.jsx (desktop collapsible sidebar)
│   └── mobile/                   # MobileShellLayout.jsx (fixed header + bottom nav + smooth drawer)
├── pages/
│   ├── Dashboard/
│   │   ├── components/           # HeroKpiCards, MiniKpiRow, QuickActions, PaymentCollectionCard, UpiQuickModal
│   │   ├── dashboard.service.js
│   │   └── index.jsx
│   ├── NewBill/
│   │   ├── components/           # UpiPaymentModal, BillReceiptModal
│   │   ├── customers.service.js
│   │   └── index.jsx
│   ├── RecentBills/
│   │   ├── bills.service.js
│   │   └── index.jsx
│   ├── Stock/
│   │   ├── components/           # StockListTab, AddItemForm, StockEntryTab, StockHeroArt
│   │   ├── stock.service.js
│   │   └── index.jsx
│   ├── SignIn/
│   │   ├── components/           # LoginForm
│   │   └── index.jsx
│   ├── Register/
│   │   ├── components/           # RegisterForm
│   │   └── index.jsx
│   ├── ModulePlaceholder.jsx     # Placeholder for upcoming modules
│   └── NotFound.jsx              # 404 fallback screen
├── routes/
│   └── AppRoutes.jsx             # Centralized routes with guards
├── utils/                        # cn.js, quantity.js
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```

Login & Store Registration UI Flow (First Screens)

- **Login Screen**:
  - Toggle between **Mobile Number** and **Email** login.
  - Password visibility toggle, inline validation, error feedback, Remember Me option.
  - Clear CTA to switch to **Register New Store**.
  - On mobile/PWA: native app hero banner + bottom-sheet style form with thumb-friendly button.
  - On web/desktop: split-screen showcase highlighting billing, UPI QR payments, offline PWA, and profit tracking.
- **Store Registration Screen (3-Step Wizard)**:
  - **Step 1 — Store & Owner Account**: Store Name (Required), Owner Name (Required), Mobile Number (Required), Email (Optional), Password & Confirm Password (Required).
  - **Step 2 — Store Type & Address**: Business / Store Type (Required — supports all store types), Address, City, State, PIN Code.
  - **Step 3 — Payment & Billing Setup (Optional)**: Store UPI ID (e.g., `store@upi`), UPI Payee Name (pre-filled from Store Name), WhatsApp Number for Receipts (pre-filled from Owner Mobile), Receipt Prefix (default `INV`), Default Low-Stock Alert Qty (default `5`). GST Number is not required during registration and can be added later in Store Settings.
  - Creates a unique `storeId`, saves isolated store data, and redirects to Login with a success confirmation.
  - On successful Login, **both Store Name and Owner Name** are displayed prominently in the Web & Mobile headers and Dashboard.

Payment Status

Every bill should have one of the following statuses:

1. Paid

Customer paid the complete amount.

Example

Bill Amount = ₹1,250

Paid Amount = ₹1,250

Status = PAID
2. Credit (Borrow/Due)

If the customer does not pay immediately, the amount is recorded as Credit (Due Amount).

Example

Bill Amount = ₹900

Paid Amount = ₹0

Due Amount = ₹900

Status = CREDIT

The system should automatically maintain customer outstanding dues.

3. Partial Payment

Customer pays only part of the bill.

Example

Bill Amount = ₹2,000

Paid = ₹1,200

Due = ₹800

Status = PARTIALLY PAID

The due amount should automatically be added to the customer's outstanding balance.

Customer Credit Management (New Module)

The application should maintain customer credit history.

Features
Total Due Amount
Payment History
Outstanding Balance
Due Bill List
Receive Due Payment
Payment History Report

Example

Customer Name

Total Due = ₹4,250

Paid = ₹2,000

Remaining = ₹2,250
New Purchase Stock Entry Module

Whenever new stock arrives from a supplier, the owner records it as a purchase.

Features
Select Supplier
Add Products
Quantity
Purchase Price
Total Purchase Cost
Purchase Date
Invoice Number
Notes

Example

Supplier

ABC Distributor

Rice

50 Qty

₹2,500

Oil

20 Qty

₹2,200

Total Purchase Cost

₹4,700

The system automatically:

Increases product stock
Records purchase history
Updates inventory
Adds purchase value to reports
Purchase Dashboard

Display:

Today's Purchase Amount
Weekly Purchase Amount
Monthly Purchase Amount
Purchase History
Supplier-wise Purchase
Customer WhatsApp Bill Sharing (New Feature)

After generating the bill, the application should provide a Send via WhatsApp option.

Workflow
Customer mobile number is entered during billing.
Bill is generated as a PDF.
User taps Send via WhatsApp.
WhatsApp opens automatically with the customer's number.
The PDF receipt (or receipt link) is attached for sharing.
Features
Customer Mobile Number
WhatsApp Redirect
PDF Receipt
Share Receipt
Resend Bill
Customer Module (Updated)

Additional Fields

Customer Name
Mobile Number
Address
Credit Balance
Total Purchases
Total Bills
Last Purchase Date
Dashboard (Updated)
Today's Summary
Today's Revenue
Today's Profit
Today's Expenses
Today's Purchases
Today's Credit Sales
Today's Paid Sales
Today's Partial Payments
Customer Summary
Total Customers
Active Customers
Customers with Outstanding Due
Total Credit Amount
Purchase Summary
Total Purchase Amount Today
Monthly Purchase Amount
Pending Supplier Payments (Optional)
Inventory Summary
Total Products
Low Stock Products
Out of Stock Products
Newly Added Stock
Stock Value
Reports (Updated)
Sales Reports
Daily Sales
Weekly Sales
Monthly Sales
Credit Reports
Customer Due List
Partial Payments
Paid Bills
Unpaid Bills
Purchase Reports
Supplier-wise Purchases
Monthly Purchases
Product-wise Purchases
Inventory Reports
Current Stock
Stock Movement
Low Stock
Out of Stock
Profit Reports
Daily Profit
Monthly Profit
Yearly Profit



Updated MVP Scope

Version 1 will include:

✅ Store Registration (3-Step Responsive Web & Mobile PWA UI)
✅ Owner Login (Responsive Web & Mobile PWA UI)
✅ Separate Web & Mobile PWA Layouts (Shared Logic & Folder Structure)
✅ Dashboard
✅ Product Management
✅ Category Management
✅ Inventory Management
✅ Supplier Management
✅ Purchase Entry
✅ Customer Management
✅ Sales & Billing
✅ Cash & UPI Payment with Store Owner QR Code
✅ Store UPI ID & QR Setup (Per Store Owner)
✅ Paid / Credit / Partial Payment
✅ Customer Due Management
✅ Receipt Generation (PDF)
✅ WhatsApp Bill Sharing
✅ Expense Management
✅ Profit & Loss
✅ Reports
✅ Low Stock Notifications




Future Version (Version 2)

The following features will be introduced later:

Staff Login
Multiple Staff Members
Role-Based Permissions
Manager Role
Cashier Role
Attendance Management
Staff Sales Tracking

Future Features (Version 2)

✅ Barcode Scanner
✅ GST Billing
✅ WhatsApp Receipt
✅ UPI Payment (Auto-Verification / Payment Gateway Webhook; manual Store QR is in MVP)
✅ Loyalty Points
✅ Credit Customer Management
✅ Multi Store Management
✅ AI Sales Prediction
✅ Auto Reorder Suggestion