import React from 'react'

export const FAQS  = () => {
return (
    <div className="container mx-auto px-4 py-12 text-center">
    <h2 className="text-3xl font-bold text-center mb-6 text-rose-600">FAQs</h2>
            <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h4 className="text-xl font-semibold">What is CosConnect?</h4>
                <p>
                CosConnect is a web-based social marketplace and rental service made for cosplayers.
                It allows users to buy, sell, rent, or share cosplay essentials and connect with the
                cosplay community.
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">What is a Lender?</h4>
                <p>
                A Lender is a user who offers cosplay items for rent. They can post costumes or
                props with rental details such as price and duration.
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">What is a Borrower?</h4>
                <p>
                A Borrower is a user who rents cosplay items from lenders. They can browse listings
                and book rentals easily.
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">Can I also sell my cosplay items?</h4>
                <p>
                Yes! You can post items for sale or rent — CosConnect supports both types of
                transactions.
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">Is CosConnect free to use?</h4>
                <p>
                Yes, creating an account, posting listings, and browsing are all free. Optional paid
                features may come later.
                </p>
                </div>

            <div>
                <h4 className="text-xl font-semibold">How do I start using CosConnect?</h4>
                <p>
                Sign up with your email, complete your profile, and start posting your cosplay
                items!
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">How does CosConnect ensure safety?</h4>
                <p>
                We encourage verified users, secure transactions, and honest feedback between
                lenders and borrowers.
                </p>
            </div>

            <div>
                <h4 className="text-xl font-semibold">Can I use CosConnect on mobile?</h4>
                <p>
                Yes! CosConnect is fully responsive and optimized for both desktop and mobile.
                </p>
            </div>
            </div>
        </div>
    );
};

export default FAQS