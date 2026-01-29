# Design Guidelines - Service Marketplace Platform

## Brand Identity
**Purpose**: Professional service marketplace connecting clients with verified technicians for home/business repairs in Egypt.

**Aesthetic Direction**: **Trust-Forward Professional** - Clean, credible interface that balances approachability (for clients) with professionalism (for technicians). Egyptian market-appropriate with Arabic-first design.

**Memorable Element**: Color-coded status system and trust badges that make every interaction transparent and secure.

## Color Palette
- **Primary**: `#1B5E20` (Deep Green - trust, money, growth)
- **Secondary**: `#FF6F00` (Warm Orange - action, urgency)
- **Success**: `#43A047`
- **Warning**: `#FFA726`
- **Error**: `#E53935`
- **Background**: `#FAFAFA`
- **Surface**: `#FFFFFF`
- **Text Primary**: `#212121`
- **Text Secondary**: `#757575`
- **Ad Points Gold**: `#FFD700`

## Typography
- **Primary Font**: Cairo (Arabic-optimized, professional)
- **Scale**:
  - Hero: Cairo Bold 28sp
  - Title: Cairo SemiBold 20sp
  - Subtitle: Cairo Medium 16sp
  - Body: Cairo Regular 14sp
  - Caption: Cairo Regular 12sp

## Navigation Architecture

**Root Navigation**: Tab Bar (Role-Based)

### Client Tabs (5)
1. Home (طلب جديد)
2. My Orders (طلباتي) 
3. Wallet (المحفظة)
4. Ads (الإعلانات)
5. Profile (الملف الشخصي)

### Technician Tabs (5)
1. Available Jobs (الطلبات المتاحة)
2. My Jobs (أعمالي)
3. Wallet (المحفظة)
4. Ads (الإعلانات)
5. Profile (الملف الشخصي)

### Admin: Drawer Navigation
- Dashboard
- Users Management
- Orders Monitoring
- Wallet/Transactions
- Disputes
- Ads Management
- System Settings
- Audit Logs

## Screen Specifications

### 1. Splash Screen
- **Layout**: Center logo with app name, loading indicator below
- **Top Inset**: None (full screen)
- **Assets**: splash-icon.png centered

### 2. Auth Screens (Register/Login)
- **Header**: Transparent, no buttons
- **Layout**: Scrollable form
- **Components**: Phone input (Egypt +20), OTP fields, primary action button
- **Bottom Inset**: insets.bottom + 24px

### 3. Client Home
- **Header**: Transparent with notification bell (right)
- **Layout**: Scrollable
- **Top Inset**: headerHeight + 24px
- **Components**:
  - Hero card: "Create New Request" with floating action styling (shadow)
  - Recent orders list
  - Quick stats cards (completed, pending, rating)
- **Empty State**: empty-client-orders.png

### 4. Create Request (Client)
- **Header**: Default with "Cancel" (left), "Submit" (right, disabled until valid)
- **Layout**: Scrollable form
- **Components**: Text input, voice recorder button, image picker (max 5), map picker, category dropdown
- **Bottom Inset**: insets.bottom + 24px

### 5. Technician Available Jobs
- **Header**: Transparent with filter icon (right)
- **Layout**: List (pull to refresh)
- **Top Inset**: headerHeight + 16px
- **Cards**: Distance badge, price range, job type, urgency indicator
- **Empty State**: empty-available-jobs.png
- **Floating Element**: Location toggle button (bottom right) with shadow

### 6. Submit Offer (Technician)
- **Header**: Default with "Back" (left), "Send Offer" (right)
- **Layout**: Scrollable form
- **Components**: Price input (with 5% deduction preview), duration picker, notes field
- **Visual**: Show calculation: Base Price - 5% = Your Earnings

### 7. Wallet Screen (Both Roles)
- **Header**: Default with transaction history icon (right)
- **Layout**: Scrollable
- **Components**:
  - Balance card (prominent, elevated with shadow)
  - Vodafone Cash recharge button (Client)
  - Withdraw button (Technician)
  - Points to cash converter (1000pts = 100 EGP)
  - Recent transactions list
- **Assets**: wallet-empty.png (no transactions)

### 8. Ads Screen (Both Roles)
- **Header**: Default, "Ads Center" title
- **Layout**: Scrollable
- **Components**:
  - Points counter (gold, animated)
  - Daily limit indicator (X/10 ads watched)
  - Ad cards (5 points each, disabled after 10)
  - "Convert Points" button (enabled at 1000+)
- **Visual**: Progress bar showing points to next 100 EGP

### 9. Admin Dashboard
- **Header**: Drawer menu icon (left), system status indicator (right)
- **Layout**: Grid of action cards
- **Components**: 
  - Quick stats (users, active orders, revenue)
  - Recent alerts
  - Action shortcuts (ban user, freeze funds, broadcast message)
- **Bottom Inset**: 24px

### 10. Admin Users Management
- **Header**: Search bar embedded, filter icon (right)
- **Layout**: List with tabs (Clients, Technicians, Flagged)
- **Actions**: Ban, Unban, Change Role, View Details

### 11. Order Details (All Roles)
- **Header**: Default with menu (right) for actions
- **Layout**: Scrollable
- **Components**: Status timeline, client/tech info cards, price breakdown, chat button (floating, bottom right)
- **Visual**: 5% commission clearly shown in breakdown

### 12. Chat Screen
- **Header**: Default with user name/avatar, call icon (right)
- **Layout**: Message list (inverted scroll)
- **Input**: Bottom fixed with voice button, text input, send button
- **Bottom Inset**: insets.bottom + 16px

### 13. Profile/Settings
- **Header**: Transparent
- **Layout**: Scrollable
- **Sections**:
  - Avatar + Name + ID + Rating
  - Theme settings (color picker, dark mode)
  - Notification settings
  - Privacy & Security
  - Language (العربية/English)
  - Logout (requires confirmation)

## Required Assets

**App Assets**:
- `icon.png` - App icon (1024x1024, green wrench + handshake)
- `splash-icon.png` - Launch screen logo (512x512, white on green)

**Empty States**:
- `empty-client-orders.png` - Client with empty order list (WHERE: Client Home)
- `empty-available-jobs.png` - Technician looking at empty map (WHERE: Technician Jobs)
- `wallet-empty.png` - Empty wallet illustration (WHERE: Wallet screen)
- `no-ads-today.png` - Completed daily limit (WHERE: Ads screen)

**Illustrations**:
- `request-success.png` - Order submitted confirmation (WHERE: After creating request)
- `offer-sent.png` - Technician offer sent (WHERE: After submitting offer)
- `payment-complete.png` - Transaction success (WHERE: After payment)

**User Avatars** (Generate 6 preset options):
- `avatar-client-1.png` through `avatar-client-3.png`
- `avatar-tech-1.png` through `avatar-tech-3.png`

**Visual Feedback**:
- All touchable elements: Scale to 0.95 + opacity 0.7 on press
- Floating buttons: Subtle shadow (offset: 0,2 | opacity: 0.10 | radius: 2)
- Status badges: Border radius 12px, bold text

**Accessibility**:
- Minimum touch target: 48px
- All icons paired with labels
- High contrast text (WCAG AA)
- RTL support for Arabic