
import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import connectDB from './configs/db.js';
import 'dotenv/config';

import userRouter from './routes/userRoute.js';
import sellerRouter from './routes/sellerRoute.js';
import connectCloudinary from './configs/cloudinary.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import addressRouter from './routes/addressRoute.js';
import orderRouter from './routes/orderRoute.js';

import { stripeWebhooks } from './controllers/orderController.js';

const app = express();
const port = process.env.PORT || 8000;

// Connect database and Cloudinary
await connectDB();
await connectCloudinary();

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    'https://greencart-sand.vercel.app'
];

// CORS configuration
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Stripe webhook must receive raw body.
// Keep this BEFORE express.json().
app.post(
    '/api/order/stripe-webhook',
    express.raw({ type: 'application/json' }),
    stripeWebhooks
);

// General middleware
app.use(express.json());
app.use(cookieParser());

// Home route
app.get('/', (req, res) => {
    res.send('API is working!');
});

// API routes
app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);

// Start server
app.listen(port, () => {
    console.log(`PORT connected on ${port}`);
});
