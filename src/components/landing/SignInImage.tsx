"use client";

import { motion } from "framer-motion";

export function SignInImage() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-black/10" />
      <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-12 text-white">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center"
        >
          <h2 className="text-4xl font-bold mb-4">Welcome Back!</h2>
          <p className="text-lg opacity-90 mb-8">
            Sign in to continue your creative journey
          </p>
          
          {/* Decorative illustration */}
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-64 h-64 mx-auto"
          >
            <svg
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full"
            >
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.4)" />
                </linearGradient>
              </defs>
              <path
                fill="url(#gradient)"
                d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.6,81.4,29.2,73.1,42.8C64.8,56.4,53.8,69,39.8,76.8C25.8,84.6,8.8,87.6,-7.1,87.1C-23,86.6,-37.9,82.6,-51.4,74.6C-64.9,66.6,-77,54.6,-83.8,40.1C-90.6,25.6,-92.1,8.6,-89.7,-7.4C-87.3,-23.4,-81,-38.4,-71.2,-50.8C-61.4,-63.2,-48.1,-73,-33.6,-79.4C-19.1,-85.8,-3.4,-88.8,10.8,-87.1C25,-85.4,30.6,-83.6,44.7,-76.4Z"
                transform="translate(100 100)"
              />
            </svg>
          </motion.div>
        </motion.div> 
        
        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl" />
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </div>
    </motion.div>
  );
}
