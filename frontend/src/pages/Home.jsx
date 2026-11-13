import { useContext, useEffect } from "react";
import TextContent from "../components/TextContent";
import LetestCollection from "../components/LetestCollection";
import BestSeller from "../components/BestSeller";
import { ShopContext } from "../contextStore/ShopContext";
import { assets } from "../../assets/assets";
import { Link } from "react-router-dom";

function Home() {
  const { setShowPara } = useContext(ShopContext);

  useEffect(() => {
    setShowPara(false);
  }, [setShowPara]);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="border border-gray-300 rounded-2xl overflow-hidden flex flex-col md:flex-row items-center bg-gray-50">
          <div className="w-full md:w-1/2 p-6 sm:p-12 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 sm:w-11 h-[2px] bg-gray-800"></span>
              <p className="font-semibold text-xs sm:text-sm tracking-wider uppercase text-gray-700">
                OUR BESTSELLERS
              </p>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 leading-tight mb-4">
              Latest Arrivals
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mb-6">
              Shop the season&apos;s must-haves with our exclusive fashion trends, premium fabric, and virtual fitting.
            </p>
            <div>
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 bg-gray-900 text-white font-medium px-6 py-3 rounded-lg hover:bg-blue-600 transition shadow"
              >
                SHOP NOW
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </div>
          <div className="w-full md:w-1/2 overflow-hidden">
            <img
              src={assets.hero_img}
              alt="Hero fashion showcase"
              className="w-full h-auto object-cover max-h-[480px]"
            />
          </div>
        </div>
      </section>

      {/* Latest Collection */}
      <TextContent text1="LATEST" text2="COLLECTIONS" />
      <LetestCollection />

      {/* Best Sellers */}
      <TextContent text1="BEST" text2="SELLERS" />
      <BestSeller />

      {/* Our Policy / Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center p-4">
            <img src={assets.exchange_icon} alt="Exchange" className="w-12 h-12 mb-4" />
            <h3 className="font-semibold text-gray-900 mb-1">Easy Exchange Policy</h3>
            <p className="text-sm text-gray-500">We offer hassle-free exchange policy within 7 days</p>
          </div>
          <div className="flex flex-col items-center p-4">
            <img src={assets.quality_icon} alt="Quality" className="w-12 h-12 mb-4" />
            <h3 className="font-semibold text-gray-900 mb-1">7 Days Return Policy</h3>
            <p className="text-sm text-gray-500">We provide 7 days free return policy</p>
          </div>
          <div className="flex flex-col items-center p-4">
            <img src={assets.support_img} alt="Support" className="w-12 h-12 mb-4" />
            <h3 className="font-semibold text-gray-900 mb-1">Best Customer Support</h3>
            <p className="text-sm text-gray-500">We provide 24/7 dedicated customer assistance</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
