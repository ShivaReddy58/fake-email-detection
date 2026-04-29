# MailGuard - Complete Features Guide

## Overview
Your MailGuard application now includes a comprehensive suite of features for email analysis, user management, and data handling.

---

## 1. User Authentication & Profile Management

### Login & Signup
- **Location**: `/login` and `/signup` pages
- **Features**:
  - Email and password authentication
  - User registration with validation
  - Persistent login state using localStorage
  - Logout functionality

### User Profile Page
- **Location**: `/profile`
- **Features**:
  - View user information (name, email, join date)
  - Statistics dashboard showing:
    - Total analyses performed
    - Spam emails detected
    - Legitimate emails detected
    - Average confidence percentage
  - Recent analysis activity (last 5 analyses)
  - Quick link to settings

---

## 2. Email Analysis

### Single Email Analysis
- **Location**: Home page (`/`)
- **Features**:
  - Paste email content for analysis
  - Real-time detection of spam/phishing
  - Confidence scoring (0-100%)
  - Risk factor identification
  - Phishing indicator detection
  - Email header analysis (SPF, DKIM, DMARC)
  - Confidence breakdown by category

### Batch Email Analysis
- **Location**: Home page (`/`) - Toggle to "Batch Analysis"
- **Features**:
  - Analyze multiple emails at once
  - Separate emails with `---` delimiter
  - Process all emails in parallel
  - View results for each email
  - Export all batch results

### Email Templates Library
- **Location**: Home page (`/`) - "Email Templates & Examples" section
- **Features**:
  - 6 pre-built email templates:
    - Phishing attempts (2 examples)
    - Spam emails (1 example)
    - Legitimate emails (2 examples)
    - Suspicious emails (1 example)
  - Copy templates to clipboard
  - Use for testing and learning
  - Categorized by email type

---

## 3. Analysis History & Management

### History Page
- **Location**: `/history`
- **Features**:
  - View all previous analyses
  - Search by email content
  - Filter by type (All, Spam, Legitimate)
  - Sort options:
    - Newest first
    - Oldest first
    - Highest confidence
  - View detailed analysis for each email
  - Delete individual entries
  - Clear entire history
  - Export filtered results as JSON

---

## 4. Advanced Features

### Share Analysis Results
- **Location**: Results display (after analysis)
- **Features**:
  - Copy result summary to clipboard
  - Share via email
  - Copy app link to share
  - Share dialog with multiple options

### Export Analysis Results
- **Location**: Mail analyzer and history pages
- **Features**:
  - Export as JSON format
  - Export as CSV format
  - Export as HTML format
  - Export single or batch results
  - Export filtered history

### Real-time Notifications
- **Location**: Throughout the app
- **Features**:
  - Success notifications
  - Error notifications
  - Warning notifications
  - Info notifications
  - Auto-dismissing toasts
  - Manual close option

---

## 5. User Settings & Preferences

### Settings Page
- **Location**: `/settings`
- **Features**:
  - **Appearance**:
    - Toggle dark/light mode
    - Theme persistence
  - **Notifications**:
    - In-app notifications toggle
    - Email notifications toggle
  - **Account**:
    - View email address
    - View full name
    - Change password option
  - **Danger Zone**:
    - Logout button

---

## 6. Dashboard

### Dashboard Page
- **Location**: `/dashboard`
- **Features**:
  - Overview statistics
  - Analysis trends
  - Quick access to key features
  - User activity summary

---

## 7. API Documentation

### Docs Page
- **Location**: `/docs`
- **Features**:
  - API endpoint documentation
  - Usage examples
  - Integration guides

---

## Navigation & Accessibility

### Main Navigation
- **Desktop Navigation**:
  - Logo with app name
  - Analyzer link
  - History link (authenticated users)
  - Dashboard link (authenticated users)
  - API Docs link
  - Theme toggle
  - User profile/settings (authenticated)
  - Login/Signup buttons (guests)

- **Mobile Navigation**:
  - Hamburger menu
  - All desktop features in mobile-friendly format
  - Touch-optimized buttons

---

## Data Storage

### Local Storage
- User authentication data
- Analysis history
- User preferences
- Theme settings

### Analysis Data Structure
Each analysis includes:
- Email content
- Spam/Legitimate classification
- Confidence score (0-1)
- Risk factors identified
- Phishing indicators
- Email header analysis
- Confidence breakdown by category
- Timestamp

---

## How to Use Each Feature

### 1. Analyze an Email
1. Go to home page (`/`)
2. Paste email content in the textarea
3. Click "Analyze Email"
4. View results with confidence score and risk factors
5. Share or export results as needed

### 2. Batch Analyze Emails
1. Go to home page (`/`)
2. Click "Batch Analysis" toggle
3. Paste multiple emails separated by `---`
4. Click "Analyze Batch"
5. View all results
6. Export all results

### 3. View Analysis History
1. Go to `/history`
2. Search by email content
3. Filter by type (Spam/Legitimate)
4. Sort by date or confidence
5. Click on any entry to view details
6. Export filtered results

### 4. Manage Your Profile
1. Go to `/profile`
2. View your statistics
3. See recent analyses
4. Click "Edit Settings" to go to settings page

### 5. Customize Settings
1. Go to `/settings`
2. Toggle dark mode
3. Manage notification preferences
4. View account information
5. Logout when done

### 6. Share Results
1. After analyzing an email
2. Click the "Share" button
3. Choose sharing method:
   - Copy summary
   - Share via email
   - Copy app link

### 7. Export Data
1. In mail analyzer or history page
2. Click "Export" button
3. Choose format (JSON, CSV, HTML)
4. File downloads automatically

---

## Tips & Best Practices

- **For Best Results**: Include email headers, sender information, and full content
- **Batch Analysis**: Separate emails with a line containing only `---`
- **Templates**: Use email templates to test the analyzer with known examples
- **History**: Regularly export your analysis history for backup
- **Sharing**: Share results with colleagues for collaborative email security

---

## Troubleshooting

- **Analysis not working**: Ensure you have email content pasted
- **History not showing**: Check if you're logged in
- **Export not working**: Try a different format (JSON, CSV, HTML)
- **Dark mode not saving**: Clear browser cache and try again

---

## Support

For issues or feature requests, please contact support or check the API documentation at `/docs`.
