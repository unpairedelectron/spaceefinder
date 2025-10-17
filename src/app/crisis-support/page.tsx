import { Phone, MessageSquare, Globe, AlertCircle, Heart, Shield, Clock } from 'lucide-react';
import LocalEmergencyServices from '@/components/crisis/LocalEmergencyServices';

// Force static generation for instant loading (life-critical)
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour

export const metadata = {
  title: 'Crisis Support | Safe Space Finder',
  description: 'Immediate help is available. Find crisis hotlines, text lines, and emergency mental health resources available 24/7.',
};

export default function CrisisSupportPage() {
  const crisisResources = [
    {
      name: '988 Suicide & Crisis Lifeline',
      type: 'hotline',
      phone: '988',
      description: 'Free, confidential 24/7 support for people in distress. Call or text 988.',
      availability: '24/7',
      languages: ['English', 'Spanish'],
      icon: Phone,
      color: 'red',
    },
    {
      name: 'Crisis Text Line',
      type: 'text',
      phone: '741741',
      description: 'Text HOME to 741741 for free, 24/7 crisis support via text message.',
      availability: '24/7',
      languages: ['English', 'Spanish'],
      icon: MessageSquare,
      color: 'blue',
    },
    {
      name: 'The Trevor Project',
      type: 'hotline',
      phone: '1-866-488-7386',
      description: '24/7 crisis support for LGBTQ+ young people. Also text START to 678-678.',
      availability: '24/7',
      languages: ['English'],
      icon: Heart,
      color: 'purple',
    },
    {
      name: 'Veterans Crisis Line',
      type: 'hotline',
      phone: '988 (Press 1)',
      description: 'Free, confidential support for veterans and their families.',
      availability: '24/7',
      languages: ['English', 'Spanish'],
      icon: Shield,
      color: 'yellow',
    },
    {
      name: 'SAMHSA National Helpline',
      type: 'hotline',
      phone: '1-800-662-4357',
      description: 'Treatment referral and information for mental health and substance use.',
      availability: '24/7',
      languages: ['English', 'Spanish'],
      icon: Globe,
      color: 'green',
    },
    {
      name: 'NAMI Helpline',
      type: 'hotline',
      phone: '1-800-950-6264',
      description: 'Information, resources, and support for mental health questions.',
      availability: 'Mon-Fri 10am-10pm ET',
      languages: ['English', 'Spanish'],
      icon: Phone,
      color: 'indigo',
    },
  ];

  const warningSigns = [
    'Talking about wanting to die or hurt oneself',
    'Looking for ways to end one\'s life',
    'Talking about feeling hopeless or having no purpose',
    'Talking about feeling trapped or in unbearable pain',
    'Talking about being a burden to others',
    'Increasing use of alcohol or drugs',
    'Withdrawing from activities or people',
    'Dramatic mood changes',
  ];

  const colorClasses: Record<string, { bg: string; icon: string }> = {
    red: { bg: 'bg-red-100', icon: 'text-red-600' },
    blue: { bg: 'bg-blue-100', icon: 'text-blue-600' },
    purple: { bg: 'bg-purple-100', icon: 'text-purple-600' },
    yellow: { bg: 'bg-yellow-100', icon: 'text-yellow-600' },
    green: { bg: 'bg-green-100', icon: 'text-green-600' },
    indigo: { bg: 'bg-indigo-100', icon: 'text-indigo-600' },
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Emergency Banner */}
      <div className="bg-red-600 text-white py-3 md:py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2 text-sm md:text-base font-medium">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-bold">Medical Emergency?</span>
            </div>
            <a 
              href="tel:911"
              className="bg-white text-red-600 px-6 py-2 rounded-lg font-bold hover:bg-red-50 transition-colors text-lg min-h-[48px] flex items-center"
              aria-label="Call 911 for emergency services"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call 911 Now
            </a>
          </div>
        </div>
      </div>

      {/* Hero Section with Prominent 988 Button */}
      <section className="bg-gradient-to-br from-red-600 via-rose-500 to-pink-600 text-white py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              You're Not Alone
              <br className="hidden sm:block" />
              <span className="text-red-200">Help is Available 24/7</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-red-100 mb-8 max-w-3xl mx-auto">
              If you're in crisis or thinking about suicide, immediate help is available right now.
            </p>
            
            {/* ONE-TAP CALLING - LIFE CRITICAL FEATURE */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 md:p-8 max-w-2xl mx-auto space-y-4">
              <p className="text-xl md:text-2xl font-bold mb-4">Crisis Support Available Now</p>
              
              {/* 988 Call Button */}
              <a 
                href="tel:988"
                className="block bg-white text-red-600 px-8 py-6 rounded-xl font-bold hover:bg-red-50 transition-all text-2xl md:text-3xl min-h-[80px] flex items-center justify-center gap-3 shadow-lg hover:shadow-xl mb-4"
                aria-label="Call 988 Suicide and Crisis Lifeline"
              >
                <Phone className="w-8 h-8" />
                Call 988
              </a>
              
              {/* Text 988 Button */}
              <a 
                href="sms:988"
                className="block bg-white/20 text-white border-2 border-white px-8 py-4 rounded-xl font-bold hover:bg-white/30 transition-all text-xl md:text-2xl min-h-[64px] flex items-center justify-center gap-3"
                aria-label="Text 988 Suicide and Crisis Lifeline"
              >
                <MessageSquare className="w-6 h-6" />
                Text 988
              </a>
              
              <p className="text-base md:text-lg text-red-100 mt-4">
                Free & Confidential - English & Spanish - Available 24/7
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Crisis Resources */}
      <section className="py-12 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Immediate Support Resources
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              All services are free, confidential, and available when you need them
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-6xl mx-auto">
            {crisisResources.map((resource, index) => {
              const Icon = resource.icon;
              const colors = colorClasses[resource.color];
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl border-2 border-gray-100 hover:border-red-200 p-6 md:p-8 transition-all hover:shadow-lg"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`${colors.bg} w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 md:w-7 md:h-7 ${colors.icon}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">
                        {resource.name}
                      </h3>
                      {/* ONE-TAP CALLING - Make phone number a prominent button */}
                      <a
                        href={`tel:${resource.phone.replace(/[^0-9]/g, '')}`}
                        className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-700 transition-colors text-lg md:text-xl min-h-[48px]"
                        aria-label={`Call ${resource.name} at ${resource.phone}`}
                      >
                        <Phone className="w-5 h-5" />
                        {resource.phone}
                      </a>
                    </div>
                  </div>

                  <p className="text-base md:text-lg text-gray-600 mb-4 leading-relaxed">
                    {resource.description}
                  </p>

                  <div className="flex flex-wrap gap-3 text-base text-gray-900">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{resource.availability}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      <span>{resource.languages.join(', ')}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Local Emergency Services with Geolocation */}
      <LocalEmergencyServices />

      {/* Warning Signs */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 text-center">
              Warning Signs of Crisis
            </h2>
            <p className="text-lg text-gray-600 mb-8 text-center">
              If you or someone you know shows these signs, reach out for help immediately:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {warningSigns.map((sign, index) => (
                <div key={index} className="flex items-start gap-3 bg-white p-4 md:p-6 rounded-xl shadow-sm">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-base md:text-lg text-gray-700">{sign}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What to Do */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">
              If Someone is in Crisis
            </h2>
            <div className="bg-white rounded-2xl border-2 border-red-100 p-6 md:p-8 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">1. Take it seriously</h3>
                <p className="text-gray-600">Trust your instincts. If you think someone is at risk, act immediately.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">2. Listen without judgment</h3>
                <p className="text-gray-600">Let them know you care and want to help. Don't minimize their feelings.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">3. Get professional help</h3>
                <p className="text-gray-600">Call 988 or another crisis hotline. Don't leave them alone if possible.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">4. Remove means of self-harm</h3>
                <p className="text-gray-600">Safely remove access to firearms, medications, or other harmful items if possible.</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">5. Follow up</h3>
                <p className="text-gray-600">Check in on them regularly. Continue to show support and care.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 md:py-16 bg-gradient-to-r from-red-600 to-rose-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            Don't Wait - Reach Out Now
          </h2>
          <p className="text-lg sm:text-xl text-red-100 mb-8 max-w-2xl mx-auto">
            Crisis counselors are available 24/7 to provide support, information, and hope.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:988"
              className="inline-flex items-center justify-center bg-white text-red-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-red-50 transition-all shadow-lg"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call 988
            </a>
            <a
              href="sms:741741&body=HOME"
              className="inline-flex items-center justify-center border-2 border-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white hover:text-red-600 transition-all"
            >
              <MessageSquare className="w-5 h-5 mr-2" />
              Text HOME to 741741
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
