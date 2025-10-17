import { Metadata } from 'next';
import Link from 'next/link';
import { 
  Building2, 
  TrendingUp, 
  Users, 
  Star, 
  Heart,
  Eye,
  Camera,
  Settings,
  Award,
  MessageSquare,
  BarChart3,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  MapPin,
  Edit
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Business Dashboard | Safe Space Finder',
  description: 'Manage your business profile, view analytics, and engage with the community',
};

export default function BusinessDashboardPage() {
  // Sample data - would come from database
  const businessData = {
    name: 'Mindful Wellness Center',
    type: 'Community Center',
    location: 'San Francisco, CA',
    safetyScore: 92,
    totalReviews: 127,
    averageRating: 4.8,
    totalViews: 3542,
    profileCompleteness: 85,
    badges: [
      'LGBTQ+ Affirming',
      'Verified Accessible',
      'Community Verified',
    ],
    recentFeedback: [
      {
        id: 1,
        user: 'Alex M.',
        rating: 5,
        comment: 'Incredibly welcoming and inclusive space. Staff is well-trained.',
        date: '2 days ago',
        type: 'positive',
      },
      {
        id: 2,
        user: 'Jordan K.',
        rating: 4,
        comment: 'Great services, but parking can be challenging.',
        date: '5 days ago',
        type: 'constructive',
      },
      {
        id: 3,
        user: 'Sam R.',
        rating: 5,
        comment: 'The sensory-friendly room is a game changer!',
        date: '1 week ago',
        type: 'positive',
      },
    ],
    analytics: {
      viewsThisMonth: 847,
      viewsLastMonth: 695,
      reviewsThisMonth: 12,
      bookingsThisMonth: 34,
      topSearchKeywords: ['anxiety therapy', 'lgbtq friendly', 'sliding scale'],
    },
  };

  const viewsGrowth = ((businessData.analytics.viewsThisMonth - businessData.analytics.viewsLastMonth) / businessData.analytics.viewsLastMonth * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8 sm:py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl flex items-center justify-center flex-shrink-0">
                <Building2 className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
                  {businessData.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-blue-100">
                  <span className="text-sm md:text-base">{businessData.type}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm md:text-base">{businessData.location}</span>
                  </div>
                </div>
              </div>
            </div>
            <Link
              href="/business/edit"
              className="flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-all shadow-lg text-sm md:text-base"
            >
              <Edit className="w-4 h-4 md:w-5 md:h-5" />
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <StatCard
            icon={Shield}
            label="Safety Score"
            value={businessData.safetyScore.toString()}
            suffix="/100"
            trend="+5"
            color="blue"
          />
          <StatCard
            icon={Star}
            label="Average Rating"
            value={businessData.averageRating.toString()}
            suffix="/5.0"
            sublabel={`${businessData.totalReviews} reviews`}
            color="yellow"
          />
          <StatCard
            icon={Eye}
            label="Profile Views"
            value={businessData.totalViews.toLocaleString()}
            trend={`+${viewsGrowth}%`}
            sublabel="this month"
            color="purple"
          />
          <StatCard
            icon={Award}
            label="Badges Earned"
            value={businessData.badges.length.toString()}
            sublabel="certifications"
            color="green"
          />
        </div>

        {/* Profile Completeness */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6 md:mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900">Profile Completeness</h3>
              <p className="text-sm text-gray-600">Complete your profile to attract more clients</p>
            </div>
            <span className="text-2xl md:text-3xl font-bold text-blue-600">
              {businessData.profileCompleteness}%
            </span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
              style={{ width: `${businessData.profileCompleteness}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ActionItem 
              completed={true}
              text="Add profile photo"
            />
            <ActionItem 
              completed={true}
              text="List services offered"
            />
            <ActionItem 
              completed={false}
              text="Upload facility photos"
            />
            <ActionItem 
              completed={false}
              text="Add accessibility details"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            {/* Analytics */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg md:text-xl font-bold text-gray-900">Analytics Overview</h3>
                <Link 
                  href="/business/analytics"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View Details →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <MetricBox
                  label="Views This Month"
                  value={businessData.analytics.viewsThisMonth}
                  icon={Eye}
                  color="blue"
                />
                <MetricBox
                  label="New Reviews"
                  value={businessData.analytics.reviewsThisMonth}
                  icon={MessageSquare}
                  color="green"
                />
                <MetricBox
                  label="Bookings"
                  value={businessData.analytics.bookingsThisMonth}
                  icon={CheckCircle}
                  color="purple"
                />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Top Search Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {businessData.analytics.topSearchKeywords.map((keyword, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Feedback */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg md:text-xl font-bold text-gray-900">Recent Feedback</h3>
                <Link 
                  href="/business/reviews"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All →
                </Link>
              </div>

              <div className="space-y-4">
                {businessData.recentFeedback.map((feedback) => (
                  <FeedbackCard key={feedback.id} feedback={feedback} />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6 md:space-y-8">
            {/* Badges */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4">Your Badges</h3>
              <div className="space-y-3">
                {businessData.badges.map((badge, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg"
                  >
                    <Award className="w-5 h-5 text-purple-600 flex-shrink-0" />
                    <span className="text-sm font-medium text-gray-900">{badge}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/business/badges"
                className="mt-4 block w-full py-2 text-center text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                View All Badges
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <QuickActionLink 
                  href="/business/photos"
                  icon={Camera}
                  text="Upload Photos"
                />
                <QuickActionLink 
                  href="/business/policies"
                  icon={Shield}
                  text="Update Policies"
                />
                <QuickActionLink 
                  href="/business/settings"
                  icon={Settings}
                  text="Settings"
                />
                <QuickActionLink 
                  href="/business/support"
                  icon={MessageSquare}
                  text="Contact Support"
                />
              </div>
            </div>

            {/* Resources */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border-2 border-purple-200 p-4 sm:p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">💡 Resources</h3>
              <p className="text-sm text-gray-700 mb-4">
                Learn how to improve your inclusivity and attract more clients
              </p>
              <Link
                href="/business/resources"
                className="inline-flex items-center gap-2 text-sm font-semibold text-purple-600 hover:text-purple-700"
              >
                View Resources
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  suffix, 
  trend, 
  sublabel, 
  color 
}: { 
  icon: any; 
  label: string; 
  value: string; 
  suffix?: string; 
  trend?: string; 
  sublabel?: string;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600',
    green: 'bg-green-100 text-green-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
      <div className={`w-10 h-10 md:w-12 md:h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center mb-3 md:mb-4`}>
        <Icon className="w-5 h-5 md:w-6 md:h-6" />
      </div>
      <div className="text-xs md:text-sm text-gray-600 mb-1">{label}</div>
      <div className="flex items-end gap-1">
        <div className="text-2xl md:text-3xl font-bold text-gray-900">{value}</div>
        {suffix && <div className="text-base md:text-lg text-gray-900 mb-1">{suffix}</div>}
      </div>
      {trend && (
        <div className="text-xs md:text-sm text-green-600 font-medium mt-1">↑ {trend}</div>
      )}
      {sublabel && (
        <div className="text-xs text-gray-900 mt-1">{sublabel}</div>
      )}
    </div>
  );
}

function ActionItem({ completed, text }: { completed: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      {completed ? (
        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" />
      ) : (
        <div className="w-5 h-5 border-2 border-gray-300 rounded-full flex-shrink-0" />
      )}
      <span className={`text-sm ${completed ? 'text-gray-900 line-through' : 'text-gray-700'}`}>
        {text}
      </span>
    </div>
  );
}

function MetricBox({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'text-blue-600 bg-blue-50',
    green: 'text-green-600 bg-green-50',
    purple: 'text-purple-600 bg-purple-50',
  };

  return (
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-10 h-10 ${colorClasses[color]} rounded-lg mb-2`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-600">{label}</div>
    </div>
  );
}

function FeedbackCard({ feedback }: { feedback: any }) {
  return (
    <div className="p-4 bg-gray-50 rounded-xl">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
            {feedback.user[0]}
          </div>
          <div>
            <div className="font-medium text-gray-900 text-sm">{feedback.user}</div>
            <div className="flex items-center gap-1">
              {[...Array(feedback.rating)].map((_, i) => (
                <Star key={i} className="w-3 h-3 text-yellow-500" fill="currentColor" />
              ))}
            </div>
          </div>
        </div>
        <span className="text-xs text-gray-900">{feedback.date}</span>
      </div>
      <p className="text-sm text-gray-700">{feedback.comment}</p>
      <div className="mt-2">
        <span className={`text-xs px-2 py-1 rounded-full ${
          feedback.type === 'positive' 
            ? 'bg-green-100 text-green-700' 
            : 'bg-yellow-100 text-yellow-700'
        }`}>
          {feedback.type === 'positive' ? '😊 Positive' : '💡 Constructive'}
        </span>
      </div>
    </div>
  );
}

function QuickActionLink({ href, icon: Icon, text }: { href: string; icon: any; text: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
    >
      <Icon className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" />
      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{text}</span>
    </Link>
  );
}
