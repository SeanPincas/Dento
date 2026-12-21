import orderModel from '../models/orderModel.js'
import userModel from '../models/userModel.js'
import Stripe from 'stripe'
import validator from 'validator'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// Portfolio demo (Stripe test mode): show the test card by the Pay button.
// Set DEMO_MODE=false for a real shop.
const DEMO_MODE = process.env.DEMO_MODE !== 'false'
// This API's public https address (e.g. https://dento-backend.onrender.com).
// When set, Stripe's checkout page shows each dish's photo; Stripe can't reach
// localhost, so locally there are no photos.
const PUBLIC_API_URL = (process.env.PUBLIC_API_URL || '').replace(/\/+$/, '')

// placing user order for frontend
const placeOrder = async (req, res) => {
    // variable for frontend url
    const frontend_url = process.env.FRONTEND_URL || "http://localhost:5173"
    // creating new order
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address
        })
        // saving order to the database
        await newOrder.save()
        // The cart is only emptied once Stripe confirms payment (verifyOrder),
        // so cancelling on Stripe's page keeps the customer's slip.
        // creating line item for payment
        const line_items = req.body.items.map((item) => ({
            price_data: {
                currency: "php",
                product_data: {
                    name: item.name,
                    ...(PUBLIC_API_URL.startsWith('https://') && item.image
                        ? { images: [`${PUBLIC_API_URL}/images/${encodeURIComponent(item.image)}`] }
                        : {})
                },
                unit_amount: item.price * 100
            },
            quantity: item.quantity
        }))
        // delivery charges
        line_items.push({
            price_data: {
                currency: "php",
                product_data: {
                    name: "Delivery Charges"
                },
                unit_amount: 25 * 100
            },
            quantity: 1
        })
        // session process
        const email = req.body.address?.email
        const session = await stripe.checkout.sessions.create({
            line_items: line_items,
            mode: 'payment',
            // Pre-fill the email typed on the delivery page.
            ...(email && validator.isEmail(email) ? { customer_email: email } : {}),
            ...(DEMO_MODE ? {
                custom_text: {
                    submit: { message: 'DEMO, no real money (Stripe test mode). Card 4242 4242 4242 4242 · Expiry 12 / 34 · CVC 123 · Name Demo Guest · ZIP 1200 (if asked).' }
                }
            } : {}),
            success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`
        })
        res.json({ success: true, session_url: session.url })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Error Payment Session" })
    }
}

const verifyOrder = async (req,res) => {
    const {orderId, success} = req.body
    try {
        if (success == "true") {
            const order = await orderModel.findByIdAndUpdate(orderId,{payment:true})
            // Paid: now empty the customer's saved cart.
            if (order) await userModel.findByIdAndUpdate(order.userId, { cartData: {} })
            res.json({success:true,message:"Paid"})
        }
        else {
            await orderModel.findByIdAndDelete(orderId)
            res.json({success:false, message:"Not Paid"})
        }
    } catch (error) {
        console.log(error)
        res.json({success:false,message:"Verify Order: False"})
    }
}

// user orders for frontend
const userOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({userId:req.body.userId}).sort({ date: -1, _id: -1 }) // newest first
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false, message: "Error Order"})
    }
}

// The order statuses, in delivery order (the customer's tracker follows them).
// "Cancelled" is set by the admin (demo: no Stripe refund is made).
const ORDER_STATUSES = ["Food Processing", "Out for delivery", "Delivered", "Cancelled"]

// admin: every order, newest first
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({}).sort({ date: -1, _id: -1 })
        res.json({ success: true, data: orders, statuses: ORDER_STATUSES })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Error loading orders" })
    }
}

// admin: move an order to another status
const updateStatus = async (req, res) => {
    const { orderId, status } = req.body
    if (!ORDER_STATUSES.includes(status)) {
        return res.json({ success: false, message: "Unknown status" })
    }
    try {
        const order = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true })
        if (!order) return res.json({ success: false, message: "Order not found" })
        res.json({ success: true, message: `Order marked "${status}"`, data: order })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Error updating status" })
    }
}

export { placeOrder, verifyOrder, userOrders, listOrders, updateStatus }




