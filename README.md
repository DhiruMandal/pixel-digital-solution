# Pixel Digital Solution - Custom Printing E-commerce Platform

A full-stack e-commerce web application for customizable products (ID cards, cups, t-shirts, hoodies, banners, etc.) built with Next.js, React, MongoDB, and Express-style API routes.

## Features

- **User Authentication**: Email verification with OTP, secure login/registration
- **Product Catalog**: Browse and filter customizable products by category
- **Product Customization**: Add custom text, upload images, select sizes and colors
- **Shopping Cart**: Manage cart items with quantity controls
- **Checkout**: Complete orders with shipping address and Cash on Delivery payment
- **Order Tracking**: View order history and track order status
- **Admin Dashboard**: Manage products, orders, and view statistics
- **Responsive Design**: Mobile-first design with modern UI

## Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS v4** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Lucide React** - Icon library

### Backend
- **Next.js API Routes** - Express-style API endpoints
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service for OTP

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **Gmail account** (for sending OTP emails)

## Installation & Setup

### 1. Clone or Extract the Project

If you downloaded the project as a ZIP, extract it to your desired location.

### 2. Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

### 3. Setup MongoDB

#### Option A: Local MongoDB
1. Install MongoDB Community Edition from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string (replace `<password>` with your actual password)

### 4. Setup Gmail for OTP Emails

1. Go to your Gmail account settings
2. Enable 2-Factor Authentication
3. Generate an App Password:
   - Go to Security → 2-Step Verification → App passwords
   - Select "Mail" and "Other (Custom name)"
   - Copy the 16-character password

### 5. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Copy the example file
cp .env.example .env.local
```

Edit `.env.local` with your actual values:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/pixel-digital-solution
# OR for Atlas: mongodb+srv://username:password@cluster.mongodb.net/pixel-digital-solution

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password

# Next.js
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 6. Run the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Usage Guide

### For Customers

1. **Register an Account**
   - Go to `/register`
   - Fill in your details
   - Check your email for OTP
   - Verify your email with the OTP code

2. **Browse Products**
   - Visit the homepage or `/products`
   - Filter by category
   - Click on a product to customize

3. **Customize & Order**
   - Add custom text and/or upload images
   - Select size and color (if available)
   - Set quantity
   - Add to cart

4. **Checkout**
   - Review cart at `/cart`
   - Proceed to checkout
   - Enter shipping address
   - Place order (Cash on Delivery)

5. **Track Orders**
   - View your orders at `/orders`
   - Check order status and details

### For Administrators

1. **Login as Admin**
   - Use an admin account (you'll need to manually set `role: "admin"` in MongoDB for the first admin)
   - Access admin dashboard at `/admin`

2. **Manage Products**
   - Add new products with customization options
   - Edit existing products
   - Delete products
   - Toggle product active status

3. **Manage Orders**
   - View all customer orders
   - Update order status (Pending → Confirmed → Processing → Shipped → Delivered)
   - View customer details and shipping information
   - Cancel orders if needed

## Creating Your First Admin User

Since the first user registration creates a regular user, you need to manually promote a user to admin:

1. Register a new account through the web interface
2. Verify the email with OTP
3. Connect to MongoDB:
   ```bash
   mongosh
   use pixel-digital-solution
   ```
4. Update the user role:
   ```javascript
   db.users.updateOne(
     { email: "your-admin-email@gmail.com" },
     { $set: { role: "admin" } }
   )
   ```
5. Log out and log back in to access admin features

## Project Structure

```
pixel-digital-solution/
├── app/
│   ├── admin/              # Admin dashboard
│   ├── api/                # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── products/      # Product CRUD
│   │   └── orders/        # Order management
│   ├── cart/              # Shopping cart page
│   ├── checkout/          # Checkout page
│   ├── dashboard/         # User dashboard
│   ├── login/             # Login page
│   ├── orders/            # Order history
│   ├── products/          # Product catalog
│   ├── register/          # Registration page
│   ├── verify-otp/        # OTP verification
│   └── page.jsx           # Homepage
├── components/
│   ├── admin/             # Admin-specific components
│   ├── ui/                # Reusable UI components
│   ├── navbar.jsx         # Navigation bar
│   └── product-card.jsx   # Product display card
├── lib/
│   ├── api.js             # API request helper
│   ├── auth.js            # Authentication utilities
│   ├── authContext.jsx    # Auth state management
│   ├── email.js           # Email sending service
│   └── mongodb.js         # Database connection
├── models/
│   ├── User.js            # User schema
│   ├── Product.js         # Product schema
│   └── Order.js           # Order schema
└── .env.local             # Environment variables (create this)
```

## Common Issues & Solutions

### MongoDB Connection Failed
- Ensure MongoDB is running: `mongosh` to test connection
- Check your MONGODB_URI in `.env.local`
- For Atlas, ensure your IP is whitelisted

### Email OTP Not Sending
- Verify EMAIL_USER and EMAIL_PASSWORD in `.env.local`
- Ensure you're using an App Password, not your regular Gmail password
- Check Gmail settings allow less secure apps

### Port Already in Use
```bash
# Kill process on port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

## Production Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables for Production
- Change `JWT_SECRET` to a strong random string
- Update `NEXT_PUBLIC_API_URL` to your production domain
- Use MongoDB Atlas for production database
- Consider using a professional email service (SendGrid, AWS SES)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify email OTP
- `POST /api/auth/resend-otp` - Resend OTP

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `GET /api/orders` - Get user orders (or all for admin)
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status (admin)

## Support

For issues or questions:
1. Check the Common Issues section above
2. Review MongoDB and Node.js logs
3. Ensure all environment variables are set correctly

## License

This project is provided as-is for educational and commercial use.
