import { Footer } from "react-day-picker";
import Navbar from "../landing/Header";


const WelcomePage = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-center mb-6">Welcome to Imajin</h1>
                <p className="text-lg text-center text-gray-700">
                    Discover and share your imagination with the world.
                </p>
            </div>
            <Footer />
            <div className ="min-h-screen bg-gray-50">
                <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-center mb-6">Welcome to Imajin</h1>
                <p className="text-lg text-center text-gray-700">
                    Discover and share your imagination with the world.
                </p>
            </div>
        </div>
        </div>
)};
export default WelcomePage;