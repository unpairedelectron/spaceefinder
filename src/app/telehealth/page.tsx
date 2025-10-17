import Link from 'next/link';
import { Video, Calendar, Shield, Clock, CheckCircle, Users } from 'lucide-react';

export const metadata = {
  title: 'Telehealth Services | Safe Space Finder',
  description: 'Access mental health support from the comfort of your home through secure video sessions with licensed therapists.',
};

export default function TelehealthPage() {
  const features = [
    {
      icon: Video,
      title: 'Secure Video Sessions',
      description: 'HIPAA-compliant encrypted video calls for your privacy and security.',
    },
    {
      icon: Calendar,
      title: 'Flexible Scheduling',
      description: 'Book appointments that fit your schedule, including evenings and weekends.',
    },
    {
      icon: Shield,
      title: 'Licensed Therapists',
      description: 'Connect with verified, licensed mental health professionals.',
    },
    {
      icon: Clock,
      title: '24/7 Access',
      description: 'Crisis support and resources available anytime you need them.',
    },
  ];

  // Indian Telehealth Platforms - Priority for trial launch
  const indianPlatforms = [
    {
      name: 'Practo',
      description: 'India\'s largest online healthcare platform with 24/7 doctor consultations',
      services: ['Video Consultation', 'In-Person', 'Prescriptions', 'Medicine Delivery'],
      languages: ['English', 'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Kannada', 'Malayalam', 'Marathi'],
      pricing: '₹199 - ₹1,500 per consultation',
      availability: '24/7',
      website: 'https://www.practo.com',
      specialties: ['General Medicine', 'Psychiatry', 'Psychology', 'Therapy', 'Counseling'],
      features: ['Instant booking', 'Follow-up consultations', 'Digital prescriptions', 'Medicine delivery'],
    },
    {
      name: '1mg',
      description: 'Comprehensive online healthcare with doctor consultations and medicine delivery',
      services: ['Video Consultation', 'Chat', 'Prescriptions', 'Lab Tests', 'Medicine Delivery'],
      languages: ['English', 'Hindi'],
      pricing: '₹99 - ₹999 per consultation',
      availability: '24/7',
      website: 'https://www.1mg.com',
      specialties: ['General Health', 'Mental Health', 'Chronic Conditions', 'Lifestyle Medicine'],
      features: ['Affordable pricing', 'Quick consultations', 'Medication reminders', 'Health records'],
    },
    {
      name: 'Tata Health (Tata 1mg)',
      description: 'Trusted healthcare services from Tata Group with comprehensive care',
      services: ['Video Consultation', 'Diagnostics', 'Medicine Delivery', 'Lab Tests'],
      languages: ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada'],
      pricing: '₹149 - ₹1,200 per consultation',
      availability: '24/7',
      website: 'https://www.tata1mg.com',
      specialties: ['Family Medicine', 'Mental Health', 'Women\'s Health', 'Preventive Care'],
      features: ['Tata quality assurance', 'Comprehensive health packages', 'Home sample collection'],
    },
    {
      name: 'mfine',
      description: 'AI-powered health assistant connecting you with top doctors',
      services: ['Video Consultation', 'Chat', 'AI Symptom Checker', 'Diagnostic Tests'],
      languages: ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Bengali'],
      pricing: '₹199 - ₹800 per consultation',
      availability: '24/7',
      website: 'https://www.mfine.co',
      specialties: ['Mental Health', 'Chronic Disease', 'Women\'s Health', 'Pediatrics'],
      features: ['AI-powered triage', 'Priority doctor network', 'Health tracking', 'Medicine delivery'],
    },
    {
      name: 'Apollo 24/7',
      description: 'Online healthcare from India\'s most trusted hospital chain - Apollo Hospitals',
      services: ['Video Consultation', 'In-Person', 'Medicine Delivery', 'Diagnostics', 'Emergency'],
      languages: ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'],
      pricing: '₹300 - ₹1,500 per consultation',
      availability: '24/7',
      website: 'https://www.apollo247.com',
      specialties: ['All Medical Specialties', 'Mental Health', 'Emergency Care', 'Second Opinion'],
      features: ['Apollo hospital network', 'Expert consultations', 'Home healthcare', 'Health checkups'],
    },
    {
      name: 'DocsApp',
      description: 'Instant doctor consultations in multiple Indian languages',
      services: ['Video Consultation', 'Chat', 'Voice Call', 'Prescriptions'],
      languages: ['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Malayalam', 'Bengali', 'Marathi'],
      pricing: '₹199 - ₹699 per consultation',
      availability: '24/7',
      website: 'https://www.docsapp.in',
      specialties: ['General Medicine', 'Mental Health', 'Pediatrics', 'Dermatology'],
      features: ['Under 30 minutes', 'Multiple language support', 'Affordable pricing', 'Follow-ups'],
    },
  ];

  const benefits = [
    'Access care from anywhere',
    'No travel time required',
    'More scheduling flexibility',
    'Reduced stigma and increased privacy',
    'Same quality care as in-person',
    'Lower cost options available',
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-16 md:py-24 lg:py-32">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Video className="w-4 h-4" />
              <span>Virtual Mental Health Care</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Therapy From Anywhere,
              <br className="hidden sm:block" />
              <span className="text-blue-200">Just a Click Away</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Connect with licensed therapists through secure video sessions. Quality mental health care on your schedule.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/spaces?format=virtual"
                className="inline-flex items-center justify-center bg-white text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
              >
                Find a Therapist
              </Link>
              <Link
                href="/crisis-support"
                className="inline-flex items-center justify-center border-2 border-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all"
              >
                Need Help Now?
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 md:py-20 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Telehealth?
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Modern mental health care designed for your lifestyle
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200"
              >
                <div className="bg-blue-100 w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center mb-4 md:mb-6">
                  <feature.icon className="w-6 h-6 md:w-7 md:h-7 text-blue-600" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 md:mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Indian Telehealth Platforms Section */}
      <section className="py-12 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <span>🇮🇳</span>
              <span>Available in India</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Top Telehealth Platforms in India
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Connect with licensed doctors and mental health professionals through India's most trusted online healthcare platforms
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {indianPlatforms.map((platform, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 overflow-hidden"
              >
                <div className="p-6 md:p-8">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">
                      {platform.name}
                    </h3>
                    {platform.availability === '24/7' && (
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                        24/7
                      </span>
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {platform.description}
                  </p>

                  {/* Pricing */}
                  <div className="mb-6">
                    <div className="text-sm font-medium text-gray-900 mb-1">Consultation Fees</div>
                    <div className="text-lg font-bold text-blue-600">
                      {platform.pricing}
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="mb-6">
                    <div className="text-sm font-medium text-gray-700 mb-2">Languages</div>
                    <div className="flex flex-wrap gap-2">
                      {platform.languages.slice(0, 4).map((lang, idx) => (
                        <span
                          key={idx}
                          className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                        >
                          {lang}
                        </span>
                      ))}
                      {platform.languages.length > 4 && (
                        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                          +{platform.languages.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Services */}
                  <div className="mb-6">
                    <div className="text-sm font-medium text-gray-700 mb-2">Services</div>
                    <div className="flex flex-wrap gap-2">
                      {platform.services.map((service, idx) => (
                        <span
                          key={idx}
                          className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mb-6">
                    <div className="text-sm font-medium text-gray-700 mb-2">Key Features</div>
                    <ul className="space-y-1">
                      {platform.features.slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA */}
                  <a
                    href={platform.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full bg-blue-600 text-white text-center px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Visit {platform.name}
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Note about international platforms */}
          <div className="mt-12 text-center">
            <p className="text-gray-600 max-w-2xl mx-auto">
              <strong>Note:</strong> We're currently focused on providing the best telehealth options for Indian users. International platforms will be added as we expand globally.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Benefits of Online Therapy
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Telehealth makes quality mental health care more accessible, convenient, and comfortable for everyone.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-base md:text-lg text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 md:p-8 lg:p-12 rounded-3xl">
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-2">Getting Started is Easy</h3>
                  <ol className="space-y-3 text-sm md:text-base text-gray-600">
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
                      <span>Browse our verified therapists</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
                      <span>Book an appointment online</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
                      <span>Join your secure video session</span>
                    </li>
                  </ol>
                </div>
                <div className="bg-blue-600 text-white p-6 rounded-2xl">
                  <Users className="w-8 h-8 mb-3" />
                  <p className="text-sm font-medium mb-1">Trusted by Thousands</p>
                  <p className="text-2xl md:text-3xl font-bold">10,000+</p>
                  <p className="text-sm text-blue-100">successful sessions completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg sm:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Connect with a licensed therapist today and take the first step toward better mental health.
          </p>
          <Link
            href="/spaces?format=virtual"
            className="inline-flex items-center justify-center bg-white text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-blue-50 transition-all shadow-lg text-base md:text-lg"
          >
            Browse Therapists
          </Link>
        </div>
      </section>
    </div>
  );
}
