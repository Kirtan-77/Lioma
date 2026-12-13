Create a high-fidelity UI/UX prototype for a business application called:

LIOMA CRM + SALES MANAGEMENT

IMPORTANT:
This is ONLY a UI/UX PROTOTYPE for client presentation and requirement validation.

Do NOT build a real working application.
Do NOT create backend functionality.
Do NOT create APIs.
Do NOT create database functionality.
Do NOT implement real authentication.
Do NOT implement real OTP/SMS.
Do NOT implement real payments.
Do NOT generate production code.

The goal is to visually demonstrate how the final LIOMA CRM could look and how the major user workflows would work.

Create realistic clickable prototype interactions between screens.

==================================================

1. PRODUCT OVERVIEW
   ==================================================

LIOMA CRM is a centralized business management system for:

* Lioma Management
* Authorized Service Centres
* Service Centre Staff
* Technicians
* Customers
* Dealers
* Distributors
* Salesmen / Sales Executives

The system manages:

* Customers
* Products
* Product serial numbers
* Warranty
* Complaints
* Service requests
* Technicians
* Service centres
* Spare parts
* Inventory
* Dealers
* Distributors
* Salesmen
* Sales orders
* Sales targets
* Reports
* Notifications
* Audit activity

The prototype should communicate that this is an enterprise CRM, not a simple website.

==================================================
2. PROTOTYPE GOAL
=================

The prototype should allow a client to click through the main business workflows.

The most important prototype flows are:

1. Login → Dashboard
2. Dashboard → Customers
3. Customer → Customer Details
4. Customer → Create Complaint
5. Complaint → Assign Technician
6. Complaint → Update Status
7. Complaint → Complete Service
8. Complaint → Reject → OTP Verification → Rejected
9. Complaint → Service History
10. Spare Part → Stock
11. Parts Request → Approval
12. Dealer → Sales Order
13. Salesman → Sales Target
14. Dashboard → Reports
15. Notifications
16. User Management
17. Audit Logs

Interactions can use prototype navigation, overlays, modals, dropdowns and confirmation dialogs.

==================================================
3. VISUAL STYLE
===============

Design a modern enterprise B2B CRM.

Style:

* Professional
* Clean
* Minimal
* Premium
* Trustworthy
* Data-focused
* Corporate
* Easy to understand

Avoid:

* Gaming UI
* Excessive gradients
* Neon colors
* Excessive glassmorphism
* Cartoon illustrations
* Excessive animations
* Consumer social-media styling

The design should look suitable for presenting to a real company management team.

Use:

* Clean cards
* Professional tables
* Clear typography
* Subtle shadows
* Consistent spacing
* Clear status badges
* Professional icons
* Strong information hierarchy

Use Inter or a similar modern sans-serif font.

==================================================
4. APPLICATION FRAME
====================

Create a desktop CRM interface.

Recommended frame:

1440 × 900

Structure:

LEFT SIDEBAR
+
TOP NAVIGATION
+
MAIN CONTENT AREA

Sidebar:

LIOMA logo

Dashboard

SERVICE

* Customers
* Complaints
* Service Centres
* Technicians
* Warranty

INVENTORY

* Spare Parts
* Stock

SALES

* Dealers
* Distributors
* Salesmen
* Sales Orders
* Sales Targets

REPORTS

* Service Reports
* Sales Reports
* Inventory Reports
* Warranty Reports

ADMIN

* Users
* Audit Logs
* Settings

Use icons for each navigation item.

Highlight the currently selected page.

==================================================
5. LOGIN SCREEN
===============

Create a professional Lioma login screen.

Left side:

LIOMA logo
Short statement:

"Service, Sales & Customer Management — All in One Place"

Right side:

Login card

Email / Mobile
Password

Remember me

Forgot password?

Login button

Below:

"Authorized users only"

The login button should navigate to the Dashboard in the prototype.

==================================================
6. SUPER ADMIN DASHBOARD
========================

Create a high-fidelity Super Admin dashboard.

Header:

Dashboard

"Overview of Lioma service and sales operations"

Top-right:

Date range
Notifications
User profile

KPI cards:

Total Customers
Active Complaints
Pending Complaints
Completed Complaints
Service Centres
Technicians
Warranty Claims
Sales Achievement

Create a Complaint Overview chart.

Show:

New
Assigned
In Progress
Completed
Rejected
Closed

Create a Service Centre Performance section.

Table:

Service Centre
Complaints
Pending
Completed
SLA
Performance

Create Sales Performance section.

Show:

Target
Achievement
Achievement %

Create Low Stock Alerts.

Create Recent Activity section.

Use realistic fictional data.

==================================================
7. CUSTOMER LIST
================

Create Customers page.

Header:

Customers

Subtitle:

"Manage customer profiles and service history"

Button:

* Add Customer

Search bar:

Search by name, mobile or serial number

Filters:

Service Centre
Product
Warranty
Status

Table:

Customer ID
Customer
Mobile
Product
Serial Number
Service Centre
Warranty
Last Service
Status
Action

Actions:

View
Edit

Clicking View should open Customer Details.

==================================================
8. ADD CUSTOMER SCREEN
======================

Create an Add Customer modal/page.

Sections:

Customer Information

Name
Mobile
Email
Address
City
State
Pincode

Product Information

Product
Model
Serial Number
Purchase Date
Dealer

Warranty Information

Warranty Status
Warranty Start
Warranty End

Buttons:

Cancel
Save Customer

When Save Customer is clicked:

Show a success toast:

"Customer registered successfully"

Then return to Customer List.

This is a prototype interaction only.

==================================================
9. CUSTOMER DETAILS
===================

Create a detailed customer profile.

Header:

Rahul Sharma

Customer ID:
CUS-00125

Mobile:
9876543210

Actions:

Edit
Create Complaint

Tabs:

Overview
Products
Complaints
Service History
Warranty
Purchase History

Overview should show:

Customer information
Registered products
Current warranty
Recent complaints
Last service

Clicking "Create Complaint" should navigate to Create Complaint.

==================================================
10. CREATE COMPLAINT
====================

Create complaint registration screen.

Title:

Create Complaint

Customer:

Search customer

Product:

Select product

Display automatically:

Model
Serial Number
Purchase Date
Warranty Status

Complaint:

Complaint description

Service Centre:

Select Service Centre

Technician:

Select Technician

Buttons:

Cancel
Create Complaint

After clicking Create Complaint:

Show success modal:

"Complaint registered successfully"

Complaint Number:

LIO-CMP-2026-00125

Button:

View Complaint

Clicking View Complaint opens Complaint Details.

==================================================
11. COMPLAINT LIST
==================

Create Complaints page.

Header:

Complaints

Button:

* New Complaint

Search:

Complaint number
Customer
Mobile
Serial number

Filters:

Status
Service Centre
Technician
Warranty
Date

Table:

Complaint No.
Customer
Product
Serial Number
Service Centre
Technician
Status
Warranty
Created
Ageing

Status badges:

NEW
ASSIGNED
IN PROGRESS
COMPLETED
REJECTED
CLOSED

==================================================
12. COMPLAINT DETAILS
=====================

Create the most detailed screen in the prototype.

Header:

Complaint #LIO-CMP-2026-00125

Status:

IN PROGRESS

Actions:

Assign Technician
Update Status
Add Service Visit
Reject Complaint
Reopen
Close

Customer information card.

Product information card.

Warranty information card.

Service Centre card.

Technician card.

==================================================
13. COMPLAINT TIMELINE
======================

Create a visual service timeline.

Example:

Complaint Created
↓
Assigned to Service Centre
↓
Assigned to Technician
↓
Technician Started Work
↓
Service Completed
↓
Closed

Each event should show:

User
Date
Time
Description

Example:

22 Sep 2026
10:30 AM

Complaint assigned to Amit Patil.

==================================================
14. UPDATE STATUS INTERACTION
=============================

When clicking:

Update Status

Open modal.

Title:

Update Complaint Status

Dropdown:

New
Assigned
In Progress
Completed
Closed

Comment field.

Button:

Update Status

After clicking:

Show success toast.

Update the visual status in the prototype.

==================================================
15. REJECTION + OTP PROTOTYPE
=============================

This is an important business workflow.

When clicking:

Reject Complaint

Open modal:

"Reject Complaint"

Show warning:

"Customer verification is required before rejecting this complaint."

Field:

Reason for rejection

Button:

Send OTP

Clicking Send OTP opens OTP modal.

OTP Verification

"Enter the 6-digit OTP sent to the customer's registered mobile number."

OTP fields:

---

Buttons:

Verify OTP
Resend OTP

For the prototype, use a sample OTP:

123456

After clicking Verify OTP:

Show:

"OTP verified successfully"

Then:

"Complaint rejected successfully"

Complaint status becomes:

REJECTED

Show rejection information:

Reason
Rejected By
Date
Time
OTP Verified

This is ONLY a visual prototype interaction.

==================================================
16. SERVICE VISIT
=================

From Complaint Details:

Click:

Add Service Visit

Open modal.

Fields:

Visit Date
Technician
Diagnosis
Work Performed
Service Notes
Customer Remarks
Parts Used

Button:

Save Visit

After saving:

Add the visit to the complaint timeline.

==================================================
17. TECHNICIAN PAGE
===================

Create Technicians page.

Table:

Technician
Service Centre
Assigned
Pending
Completed
Performance
Status

Create Technician Details screen.

Show:

Technician profile
Assigned complaints
Pending work
Completed work
Performance chart

Cards:

Assigned
Pending
Completed
Completion Rate

==================================================
18. SERVICE CENTRE PAGE
=======================

Create Service Centres page.

Table:

Service Centre
Location
Technicians
Pending Complaints
Completed
SLA
Status

Service Centre Details:

Overview
Technicians
Complaints
Inventory
Performance

Use tabs.

==================================================
19. WARRANTY PAGE
=================

Create Warranty Management page.

KPI cards:

Active
Expiring Soon
Expired
Claims

Table:

Serial Number
Product
Customer
Purchase Date
Warranty Start
Warranty End
Status

Clicking a row opens Warranty Details.

==================================================
20. SPARE PARTS PAGE
====================

Create Spare Parts page.

KPI cards:

Total Parts
Low Stock
Out of Stock
Pending Requests

Table:

Part Code
Part Name
Category
Service Centre
Available Stock
Minimum Stock
Status

Status:

IN STOCK
LOW STOCK
OUT OF STOCK

Click a part to open Part Details.

==================================================
21. PART REQUEST PROTOTYPE
==========================

From a complaint:

Click:

Request Part

Open modal.

Part
Quantity
Complaint
Reason

Button:

Submit Request

Show status:

REQUESTED

Then demonstrate an Admin approval interaction.

Buttons:

Approve
Reject

Approved state:

APPROVED

Then:

ISSUED

==================================================
22. DEALER PAGE
===============

Create Dealer Management page.

Table:

Dealer ID
Dealer Name
Location
Contact
Orders
Sales
Status

Dealer Details:

Profile
Orders
Products
Sales History
Performance

==================================================
23. SALESMAN PAGE
=================

Create Salesmen page.

Table:

Salesman
Territory
Target
Achievement
Achievement %
Orders
Status

Salesman Details:

Profile
Territory
Target
Achievement
Sales Chart
Orders

==================================================
24. SALES ORDER PROTOTYPE
=========================

Create Sales Orders page.

Table:

Order ID
Date
Dealer
Salesman
Products
Amount
Status

Button:

* Create Order

Create Sales Order screen.

Fields:

Dealer
Salesman
Product
Quantity
Price

Order summary:

Subtotal
Total

Button:

Submit Order

Show confirmation:

"Sales order submitted successfully"

==================================================
25. SALES TARGETS
=================

Create Sales Target page.

Show:

Salesman

Target:

₹10,00,000

Achievement:

₹7,50,000

Achievement:

75%

Use progress bars.

Create a Target vs Achievement chart.

==================================================
26. REPORTS
===========

Create Reports landing page.

Cards:

Complaint Reports
Service Centre Reports
Technician Reports
SLA Reports
Warranty Reports
Sales Reports
Dealer Reports
Salesman Reports
Inventory Reports

Clicking a report opens a report page.

Example:

Complaint Ageing Report

Filters:

Date
Service Centre
Status

Chart:

Complaint Ageing

Table:

Complaint
Customer
Service Centre
Technician
Age
Status

Include:

Export Report

This only needs to demonstrate the interaction visually.

==================================================
27. NOTIFICATIONS
=================

Create notification dropdown/drawer.

Examples:

New complaint assigned
Complaint completed
Complaint rejected
Low stock alert
Parts request approved
New sales order

Show:

Unread indicator
Timestamp
Notification type

==================================================
28. AUDIT LOG
=============

Create Audit Logs page.

Table:

Date & Time
User
Role
Module
Action
Entity
Status

Example:

22 Sep 2026
Amit Patil
Technician
Complaint
Status Updated
LIO-CMP-00125

Clicking an entry opens Audit Details.

==================================================
29. ROLE-BASED PROTOTYPE SCREENS
================================

Create separate prototype views for the main roles.

ROLE 1:
Lioma Super Admin

Access:

All modules

ROLE 2:
Service Centre Admin

Access:

Customers
Complaints
Technicians
Warranty
Spare Parts
Reports

ROLE 3:
Technician

Access:

Assigned Complaints
Service Visits
Parts Requests
Profile

ROLE 4:
Salesman

Access:

Customers
Dealers
Sales Orders
Targets
Sales Reports

ROLE 5:
Management

Access:

Dashboards
Reports
Performance

For prototype purposes, demonstrate the different navigation menus.

==================================================
30. PROTOTYPE NAVIGATION
========================

Connect the screens using Figma Prototype interactions.

Use:

On Click
Navigate To
Open Overlay
Close Overlay
Back

Important interactions:

Login → Dashboard

Sidebar Dashboard → Dashboard

Customers → Customer List

Customer row → Customer Details

Create Complaint → Complaint Details

Complaint → Assign Technician modal

Complaint → Update Status modal

Reject → Reason modal

Send OTP → OTP modal

Verify OTP → Rejected state

Add Service Visit → Service Visit modal

Spare Parts → Part Details

Request Part → Approval state

Dealer → Dealer Details

Sales Order → Order Details

Reports → Report Details

Notifications → Notification drawer

User Profile → Profile menu

==================================================
31. RESPONSIVE PROTOTYPE
========================

Create desktop prototype first.

Also create selected mobile/tablet examples.

Desktop:

1440 × 900

Tablet:

1024 × 768

Mobile:

390 × 844

Do not redesign the entire application for mobile.

Demonstrate how:

Sidebar
Tables
Cards
Forms
Navigation

adapt responsively.

==================================================
32. COMPONENTS
==============

Create reusable components:

Buttons
Inputs
Dropdowns
Search
Cards
Tables
Status Badges
Modals
Toast Notifications
Tabs
Breadcrumbs
Sidebar
Navbar
KPI Cards
Charts
Timeline
Pagination
User Avatar
Confirmation Dialog

Create variants:

Default
Hover
Active
Disabled
Error
Success
Loading

==================================================
33. FIGMA FILE ORGANIZATION
===========================

Organize the prototype into pages:

01 Cover
02 Design System
03 Components
04 Authentication
05 Admin Dashboard
06 Customers
07 Complaints
08 Service Centres
09 Technicians
10 Warranty
11 Spare Parts
12 Dealers
13 Salesmen
14 Sales Orders
15 Reports
16 Notifications
17 Audit Logs
18 Responsive
19 Prototype Flows

==================================================
34. IMPORTANT
=============

Do NOT attempt to create a fully functional CRM.

This is a PRESENTATION PROTOTYPE.

Focus on:

* High-fidelity UI
* User experience
* Navigation
* Business workflows
* Clickable interactions
* Realistic sample data
* Professional enterprise design
* Client presentation quality

The prototype should allow a client to understand:

"What will the LIOMA CRM look like?"

"What can each user do?"

"How does a complaint move through the system?"

"How are customers and products connected?"

"How does warranty work?"

"How are technicians and service centres managed?"

"How are spare parts handled?"

"How does sales management work?"

"What reports and dashboards will management see?"

The final result should look like a polished enterprise CRM prototype suitable for presenting to Lioma management before development begins.
