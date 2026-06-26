import React, { useContext, useState, useEffect } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../context/StoreContext'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const PlaceOrder = () => {
    
    const { getTotalCartAmount, token, food_list, cartItems, url, setCartItems } = useContext(StoreContext);
    const navigate = useNavigate();

    const [address, setAddress] = useState({
        firstName: "",
        lastName: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zipcode: "",
        country: "",
        phone: ""
    });

    const onChangeHandler = (event) => {
        const name = event.target.name;
        const value = event.target.value;
        setAddress(data => ({ ...data, [name]: value }));
    };

    useEffect(() => {
        if (!token) {
            navigate('/cart');
            alert("Please sign in to checkout.");
        } else if (getTotalCartAmount() === 0) {
            navigate('/cart');
        }
    }, [token]);

    const loadRazorpayScript = () =>
      new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });

    const placeOrder = async (event) => {
        event.preventDefault();
        
        if (!(await loadRazorpayScript())) {
            return alert("Razorpay SDK failed to load");
        }

        let orderItems = [];
        food_list.forEach((item) => {
            if (cartItems[item._id] > 0) {
                let itemInfo = { ...item, quantity: cartItems[item._id] };
                orderItems.push(itemInfo);
            }
        });

        let totalAmount = getTotalCartAmount() + 2;

        try {
            const { data } = await axios.post(`${url}/api/order/razorpay`, {
                items: orderItems,
                amount: totalAmount,
                address
            }, { headers: { token } });

            if (data.success) {
                const options = {
                    key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_dummykey123",
                    amount: data.razorpayOrder.amount,
                    currency: data.razorpayOrder.currency,
                    name: "QuickBite Food Delivery",
                    description: "Food Delivery Payment",
                    order_id: data.razorpayOrder.id,
                    handler: async (result) => {
                        try {
                            const verifyRes = await axios.post(`${url}/api/order/verify`, {
                                ...result,
                                orderId: data.orderId
                            }, { headers: { token } });
                            if (verifyRes.data.success) {
                                setCartItems({});
                                navigate("/myorders");
                            } else {
                                alert(verifyRes.data.message);
                            }
                        } catch (err) {
                            console.error("Verification failed", err);
                            alert("Payment verification request failed.");
                        }
                    },
                    prefill: {
                        name: `${address.firstName} ${address.lastName}`,
                        email: address.email,
                        contact: address.phone
                    },
                    theme: { color: "#ff5722" }
                };

                // Fallback for simulated checkout if standard keys are dummy
                if (options.key === "rzp_test_dummykey123" || !window.Razorpay) {
                    const confirmPayment = window.confirm("Simulated Razorpay Checkout.\nClick OK to simulate successful payment verification.");
                    if (confirmPayment) {
                        options.handler({
                            razorpay_order_id: data.razorpayOrder.id,
                            razorpay_payment_id: `pay_mock_${Date.now()}`,
                            razorpay_signature: "mock_signature"
                        });
                    } else {
                        alert("Payment cancelled.");
                    }
                } else {
                    const rzp = new window.Razorpay(options);
                    rzp.open();
                }
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error("Error placing order", error);
            alert("Failed to place order.");
        }
    };

    return (
        <form onSubmit={placeOrder} className='place-order'>
          <div className="place-order-left">
            <p className="title">Delivery Information</p>
            <div className="multi-fields">
              <input name='firstName' onChange={onChangeHandler} value={address.firstName} type="text" placeholder='First Name' required />
              <input name='lastName' onChange={onChangeHandler} value={address.lastName} type="text" placeholder='Last Name' required />
            </div>
            <input name='email' onChange={onChangeHandler} value={address.email} type="email" placeholder='Email address' required />
            <input name='street' onChange={onChangeHandler} value={address.street} type="text" placeholder='Street' required />
            <div className="multi-fields">
              <input name='city' onChange={onChangeHandler} value={address.city} type="text" placeholder='City' required />
              <input name='state' onChange={onChangeHandler} value={address.state} type="text" placeholder='State' required />
            </div>
            <div className="multi-fields">
              <input name='zipcode' onChange={onChangeHandler} value={address.zipcode} type="text" placeholder='Zip code' required />
              <input name='country' onChange={onChangeHandler} value={address.country} type="text" placeholder='Country' required />
            </div>
            <input name='phone' onChange={onChangeHandler} value={address.phone} type="text" placeholder='Phone' required />
          </div>
          <div className="place-order-right">
            <div className="cart-total">
               <h2>Cart Total</h2>
               <div>
                  <div className="cart-total-details">
                   <p>Subtotal</p>
                   <p>₹{getTotalCartAmount()}</p>
                 </div>
                 <hr/>
                 <div className="cart-total-details">
                   <p>Delivery Fee</p>
                   <p>₹{getTotalCartAmount()===0?0:2}</p>
                 </div>
                 <hr/>
                 <div className="cart-total-details">
                   <b>Total</b>
                   <b>₹{getTotalCartAmount()===0?0:getTotalCartAmount()+2}</b>
                 </div>
               </div>
               <button type='submit'>PROCEED TO PAYMENT</button>
            </div>
          </div>
        </form>
    )
}

export default PlaceOrder
