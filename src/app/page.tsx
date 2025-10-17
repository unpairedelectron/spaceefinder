import Link from 'next/link';
import HomeSearch from '@/components/home/HomeSearch';
import FeaturedSpaces from '@/components/home/FeaturedSpaces';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section with Search */}
      <section className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white py-16 sm:py-20 md:py-24 lg:py-32 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 sm:mb-6 leading-tight">
              Find Your Safe Space
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl mb-8 sm:mb-10 text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Discover inclusive, accessible, and welcoming spaces for everyone.
              Join our community in building a more inclusive world.
            </p>
            
            {/* Search Component */}
            <HomeSearch />
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mt-8">
              <Link
                href="/spaces"
                className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl text-center text-lg min-h-[56px] flex items-center justify-center"
              >
                Explore Spaces
              </Link>
              <Link
                href="/about"
                className="border-2 border-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all text-center text-lg min-h-[56px] flex items-center justify-center backdrop-blur-sm"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Spaces Section */}
      <FeaturedSpaces />

      {/* Features Section */}
      <section className="py-12 sm:py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-12">
            Why Choose Safe Space Finder?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            <div className="text-center p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow">
              <div className="text-4xl md:text-5xl mb-4">🏳️‍🌈</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Inclusive Spaces</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Find welcoming spaces for LGBTQ+, people with disabilities, and all underrepresented communities.
              </p>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow">
              <div className="text-4xl md:text-5xl mb-4">♿</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Accessibility First</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Detailed accessibility information to help you find spaces that meet your needs.
              </p>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow">
              <div className="text-4xl md:text-5xl mb-4">⭐</div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2">Community Verified</h3>
              <p className="text-sm sm:text-base text-gray-600">
                Real reviews from real people in our community you can trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-100 py-12 sm:py-16 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Start exploring safe spaces in your area today.
          </p>
          <Link
            href="/spaces"
            className="inline-block bg-blue-600 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Browse Spaces
          </Link>
        </div>
      </section>
    </div>
  );
}
