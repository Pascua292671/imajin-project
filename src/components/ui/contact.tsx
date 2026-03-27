"use client";
import React from "react";
export const ContactPage = () => {

    return (
    <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold mb-4 text-rose-600">Contact Us</h1>
        {/* <p className="text-gray-700 dark:text-gray-300">
        Have questions, feedback, or partnership ideas? We’d love to hear from you!<br />
        📧 <a href="mailto:support@cosconnect.com" className="text-rose-500 hover:underline">support@cosconnect.com</a>
        </p> */}
                <p className="text-center mt-6">
            📧 Send your resume or portfolio to{" "}
            <a
                    href="mailto:cosconnect.team@gmail.com"
                    className="text-rose-600 hover:underline"
            >
                    cosconnectHelp.team@gmail.com
            </a>{" "}
            and be part of our next sprint!
                </p>
    </div>
    );
}
export default ContactPage
