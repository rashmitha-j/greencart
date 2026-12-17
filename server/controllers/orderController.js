
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Stripe from 'stripe';
import User from '../models/User.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Place Order COD
export const placeOrderCOD = async (req, res) => {
    try {
        const { userId, address, items } = req.body;

        if (!address || !items || items.length === 0) {
            return res.json({
                success: false,
                message: "Invalid data"
            });
        }

        let amount = 0;

        for (const item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                throw new Error("Product not found");
            }

            amount += product.offerPrice * item.quantity;
        }

        amount = Math.round(amount * 1.02 * 100) / 100;

        await Order.create({
            userId,
            items,
            amount,
            address,
            paymentType: "COD",
            isPaid: false
        });

        return res.json({
            success: true,
            message: "Order placed successfully!"
        });

    } catch (error) {
        console.log(error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
};


// Place Order Stripe
export const placeOrderStripe = async (req, res) => {
    try {
        const userId = req.userId;
        const { address, items } = req.body;
        const { origin } = req.headers;

        if (!address || !items || items.length === 0) {
            return res.json({
                success: false,
                message: "Invalid data"
            });
        }

        // Fixed test conversion rate: ₹90 = $1
        const INR_PER_USD = 90;

        let productData = [];
        let amount = 0;

        for (const item of items) {
            const product = await Product.findById(item.product);

            if (!product) {
                throw new Error("Product not found");
            }

            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error("Invalid product quantity");
            }

            productData.push({
                name: product.name,
                price: product.offerPrice,
                quantity
            });

            amount += product.offerPrice * quantity;
        }

        // Save order total in INR, including 2% tax
        amount = Math.round(amount * 1.02 * 100) / 100;

        // Convert INR to USD cents for Stripe
        const line_items = productData.map(item => ({
            price_data: {
                currency: "usd",
                product_data: {
                    name: item.name
                },
                unit_amount: Math.round(
                    (item.price * 1.02 / INR_PER_USD) * 100
                )
            },
            quantity: item.quantity
        }));

        const stripeTotal = line_items.reduce(
            (total, item) =>
                total + item.price_data.unit_amount * item.quantity,
            0
        );

        // Check Stripe minimum payment
        if (stripeTotal < 50) {
            return res.json({
                success: false,
                message: "Order is below Stripe's minimum of $0.50. Increase the cart value to test online payment."
            });
        }

        const order = await Order.create({
            userId,
            items,
            amount,
            address,
            paymentType: "Online",
            isPaid: false
        });

        const session = await stripe.checkout.sessions.create({
            line_items,
            mode: "payment",

            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,

            metadata: {
                orderId: order._id.toString(),
                userId: userId.toString()
            },

            payment_intent_data: {
                metadata: {
                    orderId: order._id.toString(),
                    userId: userId.toString()
                }
            }
        });

        // Debugging information
        console.log("--------------------------------");
        console.log("Stripe checkout currency:",
            line_items[0].price_data.currency);
        console.log("Stripe checkout amount:",
            stripeTotal, "cents");
        console.log("Stripe checkout URL:", session.url);
        console.log("--------------------------------");

        return res.json({
            success: true,
            url: session.url
        });

    } catch (error) {
        console.log("Stripe Error:", error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
};


// Stripe Webhook
export const stripeWebhooks = async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );

    } catch (err) {
        console.error(
            "Webhook signature verification failed:",
            err.message
        );

        return res.status(400).send(
            `Webhook Error: ${err.message}`
        );
    }

    try {
        let orderId;
        let userId;

        if (event.type === "checkout.session.completed") {
            const session = event.data.object;

            orderId = session.metadata?.orderId;
            userId = session.metadata?.userId;

        } else if (event.type === "payment_intent.succeeded") {
            const paymentIntent = event.data.object;

            orderId = paymentIntent.metadata?.orderId;
            userId = paymentIntent.metadata?.userId;

        } else {
            return res.status(200).json({
                received: true
            });
        }

        if (!orderId || !userId) {
            return res.status(400).send("Missing metadata");
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { isPaid: true },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(404).send("Order not found");
        }

        await User.findByIdAndUpdate(
            userId,
            { cartItems: {} }
        );

        res.status(200).json({
            received: true
        });

    } catch (err) {
        console.error(
            "Error handling webhook:",
            err.message
        );

        res.status(500).send("Internal server error");
    }
};


// Get Customer Orders
export const getUserOrders = async (req, res) => {
    try {
        const userId = req.userId;

        const orders = await Order.find({ userId })
            .populate("items.product address")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            orders
        });

    } catch (error) {
        console.log(error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
};


// Get All Seller Orders
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate("items.product address")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            orders
        });

    } catch (error) {
        console.log(error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
};


// Update Order Status
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;

        const allowedStatuses = [
            'Order Placed',
            'Packing',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!orderId || !allowedStatuses.includes(status)) {
            return res.json({
                success: false,
                message: "Invalid order ID or status"
            });
        }

        const order = await Order.findByIdAndUpdate(
            orderId,
            { status },
            { new: true }
        );

        if (!order) {
            return res.json({
                success: false,
                message: "Order not found"
            });
        }

        res.json({
            success: true,
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        console.log(error.message);

        res.json({
            success: false,
            message: error.message
        });
    }
};
