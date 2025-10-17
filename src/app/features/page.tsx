import { Metadata } from 'next';
import Link from 'next/link';
import { 
  Search, 
  Shield, 
  Award, 
  Building2, 
  Camera, 
  Heart,
  Accessibility,
  Brain,
  Globe,
  Users,
  Star,
  CheckCircle,
  TrendingUp,
  ArrowRight
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Advanced Features | Safe Space Finder',
  description: 'Discover our comprehensive features for finding inclusive, accessible mental health care',
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white py-16 sm:py-20 md:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              <span>Something for Everyone</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Advanced Features for<br className="hidden sm:block" />Inclusive Mental Health Care
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-purple-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Powerful tools to find, verify, and provide safe, accessible mental health support
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/spaces"
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white text-purple-600 font-semibold rounded-xl hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl min-h-[56px] text-sm sm:text-base md:text-lg"
              >
                Start Searching
              </Link>
              <Link
                href="/business/dashboard"
                className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all min-h-[56px] text-sm sm:text-base md:text-lg"
              >
                For Businesses
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* For Users Section */}
      <section className="py-16 sm:py-20 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Users className="w-4 h-4" />
              FOR USERS
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Find Your Perfect Safe Space
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Advanced tools to discover mental health providers that truly meet your needs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
            <FeatureCard
              icon={Search}
              iconColor="text-blue-600"
              iconBg="bg-blue-100"
              title="Advanced Search & Filtering"
              description="Filter by accessibility, LGBTQ+ friendly, autism-friendly, cultural diversity, and 15+ other criteria"
              features={[
                'Wheelchair accessible',
                'LGBTQ+ affirming',
                'Neurodiversity support',
                'Cultural competency'
              ]}
              link="/search"
            />
            <FeatureCard
              icon={Shield}
              iconColor="text-orange-600"
              iconBg="bg-orange-100"
              title="Safety Scoring System"
              description="Community-verified safety ratings on a 0-100 scale with detailed breakdowns"
              features={[
                'Accessibility score',
                'Inclusivity score',
                'Safety & verification',
                'Real-time updates'
              ]}
              badge="0-100 Scale"
            />
            <FeatureCard
              icon={Camera}
              iconColor="text-green-600"
              iconBg="bg-green-100"
              title="Photo Verification"
              description="View community-verified photos of facilities, accessibility features, and spaces"
              features={[
                'Verified by community',
                'Entrance & accessibility',
                'Interior spaces',
                'Restrooms & parking'
              ]}
              badge="Community Verified"
            />
          </div>

          <div className="mt-8 md:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
            <FeatureHighlight
              icon={Heart}
              title="Privacy-First Design"
              description="Optional anonymous reviews, private profiles, and full control over your data. We protect your privacy while you find the support you need."
              color="purple"
            />
            <FeatureHighlight
              icon={Globe}
              title="Offline Capability"
              description="Access saved providers, crisis hotlines, and emergency resources even without internet connection. Always available when you need it most."
              color="cyan"
            />
          </div>
        </div>
      </section>

      {/* For Businesses Section */}
      <section className="py-16 sm:py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-600 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Building2 className="w-4 h-4" />
              FOR BUSINESSES
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Showcase Your Commitment to Inclusion
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Tools to manage your profile, earn certifications, and connect with communities
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
            <FeatureCard
              icon={Building2}
              iconColor="text-purple-600"
              iconBg="bg-purple-100"
              title="Business Dashboard"
              description="Comprehensive dashboard to manage your profile, view analytics, and engage with feedback"
              features={[
                'Profile management',
                'Analytics & insights',
                'Review responses',
                'Badge progress'
              ]}
              link="/business/dashboard"
            />
            <FeatureCard
              icon={Award}
              iconColor="text-yellow-600"
              iconBg="bg-yellow-100"
              title="Safe Space Certifications"
              description="Earn community-verified badges that showcase your inclusive practices and commitment"
              features={[
                'LGBTQ+ Affirming',
                'Verified Accessible',
                'Neurodiversity Champion',
                'Excellence Award'
              ]}
              badge="10 Badges"
            />
            <FeatureCard
              icon={TrendingUp}
              iconColor="text-green-600"
              iconBg="bg-green-100"
              title="Analytics & Insights"
              description="Understand your inclusivity metrics and community reach with detailed analytics"
              features={[
                'Profile views & trends',
                'Top search keywords',
                'Review analytics',
                'Booking conversion'
              ]}
            />
          </div>
        </div>
      </section>

      {/* Core Categories */}
      <section className="py-16 sm:py-20 md:py-24 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Core Categories
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Comprehensive filtering across accessibility, identity, and neurodiversity needs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl mx-auto">
            <CategoryCard
              icon={Accessibility}
              title="Accessibility"
              color="blue"
              items={[
                'Wheelchair accessible',
                'Sign language friendly',
                'Audio assistance',
                'Visual assistance',
                'Sensory-friendly'
              ]}
            />
            <CategoryCard
              icon={Heart}
              title="Identity & Community"
              color="purple"
              items={[
                'LGBTQ+ friendly',
                'Religious inclusive',
                'Culturally diverse',
                'Gender-neutral facilities'
              ]}
            />
            <CategoryCard
              icon={Brain}
              title="Neurodiversity"
              color="green"
              items={[
                'Autism friendly',
                'Quiet environments',
                'Sensory accommodations',
                'Clear navigation'
              ]}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 md:py-24 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 leading-tight">
              Ready to Find Your Safe Space?
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-purple-100 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join thousands of people finding inclusive, accessible mental health support
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/spaces"
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white text-purple-600 font-semibold rounded-xl hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl min-h-[56px] text-sm sm:text-base md:text-lg"
              >
                Start Searching
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all min-h-[56px] text-sm sm:text-base md:text-lg"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ 
  icon: Icon, 
  iconColor, 
  iconBg, 
  title, 
  description, 
  features, 
  badge,
  link 
}: { 
  icon: any; 
  iconColor: string; 
  iconBg: string; 
  title: string; 
  description: string; 
  features: string[]; 
  badge?: string;
  link?: string;
}) {
  const content = (
    <>
      <div className={`w-14 h-14 md:w-16 md:h-16 ${iconBg} rounded-2xl flex items-center justify-center mb-4 md:mb-6`}>
        <Icon className={`w-7 h-7 md:w-8 md:h-8 ${iconColor}`} />
      </div>
      <div className="flex items-start justify-between mb-3 gap-2">
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 leading-tight">{title}</h3>
        {badge && (
          <span className={`${iconBg} ${iconColor} text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0`}>
            {badge}
          </span>
        )}
      </div>
      <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-4 md:mb-6 leading-relaxed">{description}</p>
      <ul className="space-y-2 md:space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center gap-2 md:gap-3 text-sm sm:text-base text-gray-700">
            <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" />
            <span className="leading-relaxed">{feature}</span>
          </li>
        ))}
      </ul>
    </>
  );

  if (link) {
    return (
      <Link 
        href={link}
        className="bg-white p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-blue-300 block group"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200">
      {content}
    </div>
  );
}

function FeatureHighlight({ 
  icon: Icon, 
  title, 
  description, 
  color 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    purple: 'from-purple-600 to-pink-600',
    cyan: 'from-cyan-600 to-blue-600',
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} text-white p-6 sm:p-8 md:p-10 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300`}>
      <Icon className="w-10 h-10 md:w-12 md:h-12 mb-4 md:mb-6 opacity-90" />
      <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 md:mb-4 leading-tight">{title}</h3>
      <p className="text-purple-100 text-sm sm:text-base md:text-lg leading-relaxed">{description}</p>
    </div>
  );
}

function CategoryCard({ 
  icon: Icon, 
  title, 
  color, 
  items 
}: { 
  icon: any; 
  title: string; 
  color: string; 
  items: string[];
}) {
  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
    green: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
  };

  const colors = colorClasses[color];

  return (
    <div className={`bg-white p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-md transition-all border-2 ${colors.border}`}>
      <div className={`w-12 h-12 md:w-14 md:h-14 ${colors.bg} rounded-xl flex items-center justify-center mb-4 md:mb-6`}>
        <Icon className={`w-6 h-6 md:w-7 md:h-7 ${colors.text}`} />
      </div>
      <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">{title}</h3>
      <ul className="space-y-2.5 md:space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-2.5 md:gap-3 text-sm sm:text-base md:text-lg text-gray-700">
            <div className={`w-2 h-2 ${colors.bg} rounded-full flex-shrink-0`} />
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
