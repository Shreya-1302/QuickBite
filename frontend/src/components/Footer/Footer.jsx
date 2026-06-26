import React from 'react'
import './Footer.css'
import { assets } from '../../assets/assets'

const Footer = () => {
  
     return (
    <div className='footer' id='footer'>
        <div className="footer-content">
            <div className="footer-content-left">
              <h2 className="logo-text">QuickBite<span className="logo-dot">.</span></h2>
              <p>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Vel molestiae modi nostrum voluptate sunt aut repellat excepturi officia praesentium eaque expedita dicta quos magni, et quis suscipit repellendus similique deleniti.</p>
              <div className="footer-social-icons">
                <img src={assets.facebook_icon} alt="" />
                <img src={assets.twitter_icon} alt="" />
                <img src={assets.linkedin_icon} alt="" />
              </div>
            </div>
            <div className="footer-content-center">
               <h2>COMPANY</h2>
               <ul>
                  <li>Home</li>
                  <li>About us</li>
                  <li>Delivery</li>
                  <li>Privacy policy</li>
               </ul>
            </div>
            <div className="footer-content-right">
                <h2>GET IN TOUCH</h2>
                <ul>
                     <li>+1-212-456-7890</li>
                     <li>contact@quickbite.com</li>
                </ul>
            </div>
        </div>
        <hr />
        <p className="footer-copyright">Copyright 2024 © QuickBite.com - All Right Reserved.</p>
    </div>
  )
  
}

export default Footer
