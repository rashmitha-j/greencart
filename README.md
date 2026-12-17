# 🛒 GreenCart – Full-Stack Online Grocery Store

GreenCart is a full-stack MERN grocery shopping application that allows customers to browse grocery products, manage shopping carts, save delivery addresses, and place orders using Cash on Delivery (COD) or Stripe online payments.

The application also provides a seller dashboard to manage products, monitor customer orders, and update order statuses.

**Live Demo:** [GreenCart](https://greencart-sand.vercel.app)

---

## ✨ Features

### 👤 Customer Features

- User registration and login with JWT authentication and cookies.
- Browse grocery products and categories.
- View product details and offers.
- Add and remove products from the shopping cart.
- Manage delivery addresses.
- Place orders using Cash on Delivery (COD).
- Make online payments using Stripe Checkout.
- Verify online payments through Stripe webhooks.
- View order history and payment status.

### 🛍️ Seller Features

- Secure seller authentication.
- Add, edit, and delete grocery products.
- Upload product images using Cloudinary.
- View all customer orders.
- Monitor payment status.
- Update order statuses:
  - Order Placed
  - Packing
  - Shipped
  - Delivered
  - Cancelled

---

## 🛠️ Tech Stack

| Layer           | Technology                |
| --------------- | ------------------------- |
| Frontend        | React, Vite               |
| Styling         | Tailwind CSS              |
| Backend         | Node.js, Express.js       |
| Database        | MongoDB Atlas, Mongoose   |
| Authentication  | JWT, Cookies              |
| Image Storage   | Cloudinary                |
| Online Payments | Stripe Checkout, Webhooks |
| Deployment      | Vercel, Render            |

---

## 📸 Screenshots

### 👤 Customer Side

**Home Page**

![Home](./client/src/assets/Home.JPG)

**All Products**

![All Products](./client/src/assets/all-products_page.JPG)

**Product Details**

![Product Page](./client/src/assets/product_page.JPG)

**Shopping Cart**

![Cart](./client/src/assets/cart_page.JPG)

**Sign Up**

![Sign Up](./client/src/assets/sign-up_page.JPG)

**Login**

![Login](./client/src/assets/login_page.JPG)

**My Orders**

![My Orders](./client/src/assets/my-orders_page.JPG)

### 🛍️ Seller Side

**Seller Login**

![Seller Login](./client/src/assets/seller-login_page.JPG)

**Seller Dashboard**

![Seller Home](./client/src/assets/seller-home_page.JPG)

**Product Management**

![Seller Product List](./client/src/assets/seller-productlist_page.JPG)

**Order Management**

![Seller Orders](./client/src/assets/seller-orders_page.JPG)

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rashmitha-j/greencart.git
cd greencart
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

Configure the following variables using your own credentials:

```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SELLER_EMAIL=your_seller_email
SELLER_PASSWORD=your_seller_password
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

### 4. Start the Backend

```bash
npm run dev
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_BACKEND_URL=http://localhost:8000
VITE_CURRENCY=₹
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the application at:

http://localhost:5173

---

## 💳 Payment Integration

GreenCart supports two payment methods:

- **Cash on Delivery:** Customers can place orders and pay upon delivery.
- **Stripe Checkout:** Customers can complete online payments through Stripe's test or configured payment environment.

Stripe webhooks are used to verify successful payment events and update the corresponding order payment status.

---

## 🔐 Security Notes

- Keep API keys, database credentials, and JWT secrets inside environment files.
- Never commit `.env` files or expose secret keys publicly.
- Use test credentials when testing Stripe payments.
- Configure production environment variables separately when deploying.

---

## 📜 License

This project uses the MIT License. See the original license terms and copyright notice in the repository.
