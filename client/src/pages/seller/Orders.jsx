
import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext.jsx';
import { assets } from '../../assets/assets.js';
import toast from 'react-hot-toast';

function Orders() {
    const { currency, axios } = useAppContext();
    const [orders, setOrders] = useState([]);

    const fetchOrders = async () => {
        try {
            const { data } = await axios.get('/api/order/seller');

            if (data.success) {
                setOrders(data.orders);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const updateStatus = async (orderId, status) => {
        try {
            const { data } = await axios.patch('/api/order/status', {
                orderId,
                status
            });

            if (data.success) {
                toast.success('Order status updated!');
                fetchOrders();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    return (
        <div className="no-scrollbar flex-1 h-[95vh] overflow-y-scroll">
            <div className="md:p-10 p-4 space-y-4">
                <h2 className="text-lg font-medium">Orders List</h2>

                {orders.length === 0 && (
                    <p className="text-gray-500">No orders found.</p>
                )}

                {orders.map((order, index) => (
                    <div
                        key={order._id || index}
                        className="flex flex-col md:items-center md:flex-row gap-5 justify-between p-5 max-w-4xl rounded-md border border-gray-300"
                    >
                        <div className="flex gap-5 max-w-80">
                            <img
                                className="w-12 h-12 object-cover"
                                src={assets.box_icon}
                                alt="boxIcon"
                            />

                            <div>
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex flex-col">
                                        <p className="font-medium">
                                            {item.product?.name || 'Product'}{' '}
                                            <span className="text-primary">
                                                x {item.quantity}
                                            </span>
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="text-sm md:text-base text-black/60">
                            <p className="text-black/80">
                                {order.address?.firstName} {order.address?.lastName}
                            </p>
                            <p>
                                {order.address?.street}, {order.address?.city}
                            </p>
                            <p>
                                {order.address?.state}, {order.address?.zipcode},{' '}
                                {order.address?.country}
                            </p>
                            <p>{order.address?.phone}</p>
                        </div>

                        <p className="font-medium text-lg my-auto">
                            {currency}{order.amount}
                        </p>

                        <div className="flex flex-col text-sm md:text-base text-black/60 gap-2">
                            <p>Method: {order.paymentType}</p>

                            <p>
                                Date:{' '}
                                {new Date(order.createdAt).toLocaleDateString()}
                            </p>

                            <p>
                                Payment: {order.isPaid ? 'Paid' : 'Pending'}
                            </p>

                            <div className="flex flex-col gap-1">
                                <label className="font-medium text-black/80">
                                    Order Status
                                </label>

                                <select
                                    value={order.status || 'Order Placed'}
                                    onChange={(e) =>
                                        updateStatus(order._id, e.target.value)
                                    }
                                    className="border border-gray-300 rounded px-2 py-2 outline-none"
                                >
                                    <option value="Order Placed">
                                        Order Placed
                                    </option>
                                    <option value="Packing">Packing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Orders;
