import React, { useContext, useEffect } from 'react'
import './Verify.css'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../../services/api'
import { StoreActionsContext } from '../../context/StoreContext'

// Landing page after Stripe Checkout: confirms the payment, then moves on.
const Verify = () => {

    const [searchParams] = useSearchParams()
    const success = searchParams.get('success')
    const orderId = searchParams.get('orderId')
    const navigate = useNavigate()
    const { clearCart, reloadCart } = useContext(StoreActionsContext)

    useEffect(() => {
        api.verifyPayment(success, orderId).then((response) => {
            if (response.success) {
                clearCart() // paid: the slip is done, show the order
                navigate('/orders', { state: { paidOrderId: orderId } }) // shows "Payment successful" once
            } else {
                reloadCart() // cancelled: bring the kept slip back for another try
                navigate('/')
            }
        })
    }, [])

    return (
        <div className='verify'>
            <div className='spinner'></div>
        </div>
    )
}

export default Verify
