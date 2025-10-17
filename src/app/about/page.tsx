import Link from 'next/link';
import { Heart, Users, Shield, Sparkles, Target, Globe, Mail } from 'lucide-react';
import ContactForm from '@/components/forms/ContactForm';

export const metadata = {
  title: 'About Us | Safe Space Finder',
  description: 'Learn about our mission to make mental health support accessible, inclusive, and welcoming for everyone.',
};

export default function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: 'Inclusivity',
      description: 'We champion spaces that welcome everyone, regardless of identity or background.',
      color: 'blue',
    },
    {
      icon: Shield,
      title: 'Accessibility',
      description: 'We prioritize information about physical, sensory, and financial accessibility.',
      color: 'green',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Our platform is built by and for the community it serves.',
      color: 'purple',
    },
    {
      icon: Sparkles,
      title: 'Quality Care',
      description: 'We verify providers and ensure high standards of mental health support.',
      color: 'yellow',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Mental Health Providers' },
    { number: '50,000+', label: 'Successful Sessions' },
    { number: '100+', label: 'Cities Covered' },
    { number: '4.8/5', label: 'Average Rating' },
  ];

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    yellow: 'bg-yellow-100 text-yellow-600',
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white py-16 sm:py-20 md:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Globe className="w-4 h-4" />
              <span>Making Mental Health Care Accessible</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              About Safe Space Finder
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-purple-100 max-w-3xl mx-auto">
              We're on a mission to make mental health support accessible, inclusive, and welcoming for everyone.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-12 sm:py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center mb-8">
              <Target className="w-12 h-12 md:w-16 md:h-16 text-purple-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-6">
              Our Mission
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed text-center mb-8">
              Safe Space Finder is dedicated to helping individuals find welcoming, inclusive, and accessible mental health support. 
              We believe everyone deserves quality mental health care in an environment where they feel safe, understood, and respected.
            </p>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed text-center">
              Our platform connects people with verified therapists, counselors, support groups, and mental health resources 
              that prioritize inclusivity, accessibility, and culturally competent care.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">
                  {stat.number}
                </div>
                <div className="text-sm sm:text-base md:text-lg text-purple-100">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-12 sm:py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Core Values
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 max-w-7xl mx-auto">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="bg-white p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 text-center group"
                >
                  <div className={`${colorClasses[value.color]} w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-8 h-8 md:w-10 md:h-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-sm sm:text-base md:text-lg text-gray-600 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-12 sm:py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
              What We Offer
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              {[
                'Verified mental health providers and therapists',
                'Telehealth and virtual therapy options',
                'Community forums for peer support',
                'Facilitated support groups',
                '24/7 crisis resources and hotlines',
                'Detailed accessibility and inclusivity information',
                'LGBTQ+ affirming providers',
                'Culturally competent care options',
                'Sliding scale and low-cost resources',
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3 md:gap-4 bg-white p-4 md:p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex-shrink-0 w-7 h-7 md:w-8 md:h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm md:text-base">{index + 1}</span>
                  </div>
                  <p className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed flex-1">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Join Community CTA */}
      <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Users className="w-12 h-12 md:w-16 md:h-16 text-purple-600 mx-auto mb-6" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              Join Our Community
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 mb-8 max-w-3xl mx-auto leading-relaxed">
              Safe Space Finder is powered by community contributions. You can help by:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-10 text-left">
              {[
                'Adding new providers to our database',
                'Writing honest reviews about your experiences',
                'Updating accessibility information',
                'Sharing the platform with others who need support',
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3 bg-white p-4 md:p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <Heart className="w-5 h-5 md:w-6 md:h-6 text-purple-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
            <p className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-8 max-w-2xl mx-auto">
              Together, we can build a more inclusive and accessible mental health care system.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/spaces"
                className="inline-flex items-center justify-center bg-purple-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold hover:bg-purple-700 transition-all duration-300 text-sm sm:text-base md:text-lg shadow-lg hover:shadow-xl min-h-[56px]"
              >
                Find a Provider
              </Link>
              <Link
                href="/community"
                className="inline-flex items-center justify-center border-2 border-purple-600 text-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold hover:bg-purple-50 transition-all duration-300 text-sm sm:text-base md:text-lg min-h-[56px]"
              >
                Join Community
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-12 sm:py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <Mail className="w-12 h-12 md:w-16 md:h-16 text-purple-600 mx-auto mb-6" />
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Get in Touch
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Have questions, feedback, or want to contribute? We'd love to hear from you.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
