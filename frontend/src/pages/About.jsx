import { assets } from "../../assets/assets";

function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* About Intro */}
      <section className="space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            ABOUT <span className="text-gray-500 font-semibold">US</span>
          </h1>
          <div className="w-16 h-1 bg-blue-600 mx-auto mt-2 rounded"></div>
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          <div className="w-full lg:w-1/2 max-w-md lg:max-w-none mx-auto overflow-hidden rounded-2xl shadow-sm border border-gray-200">
            <img
              src={assets.about_img}
              alt="About CloTheOnL"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="w-full lg:w-1/2 space-y-4 text-gray-600 leading-relaxed text-sm sm:text-base">
            <p>
              CloTheOnL was born out of a passion for innovation and a desire to revolutionize the way people shop online. Our journey began with a simple idea: to provide a platform where customers can easily discover, explore, and purchase a wide range of premium fashion products from the comfort of their homes.
            </p>
            <p>
              Since our inception, we&apos;ve worked tirelessly to curate a diverse selection of high-quality products that cater to every taste and preference. From men&apos;s and women&apos;s wear to kids&apos; collections and AI-driven virtual try-ons, we offer an extensive collection designed for modern living.
            </p>
            <div className="border-l-4 border-blue-600 pl-4 py-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Our Mission</h3>
              <p>
                Our mission at CloTheOnL is to empower customers with choice, convenience, and confidence. We&apos;re dedicated to providing a seamless shopping experience that exceeds expectations, from browsing and ordering to virtual try-ons, quick delivery, and beyond.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            WHY <span className="text-gray-500 font-semibold">CHOOSE US</span>
          </h2>
          <div className="w-16 h-1 bg-blue-600 mx-auto mt-2 rounded"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-2xl p-6 sm:p-8 bg-white shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-4">
              01
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Quality Assurance</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              We meticulously select and vet each product to ensure it meets our stringent quality and durability standards.
            </p>
          </div>

          <div className="border border-gray-200 rounded-2xl p-6 sm:p-8 bg-white shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-4">
              02
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Unmatched Convenience</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              With our user-friendly interface, seamless checkout, and hassle-free ordering process, shopping has never been easier.
            </p>
          </div>

          <div className="border border-gray-200 rounded-2xl p-6 sm:p-8 bg-white shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-4">
              03
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Exceptional Support</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Our team of dedicated specialists is always ready to assist you with inquiries, sizing guidance, and timely delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-gray-50 border border-gray-200 rounded-2xl p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-4">
        <h3 className="text-2xl font-bold text-gray-900">
          Subscribe now &amp; get 20% off
        </h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto">
          Join our newsletter community to receive exclusive previews, discounts, and latest fashion drops directly in your inbox.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thank you for subscribing!");
          }}
          className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto pt-2"
        >
          <input
            type="email"
            placeholder="Enter your email address"
            required
            className="w-full sm:w-auto flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="w-full sm:w-auto bg-gray-900 hover:bg-black text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
          >
            SUBSCRIBE
          </button>
        </form>
      </section>
    </div>
  );
}

export default About;
