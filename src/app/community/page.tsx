import Link from 'next/link';
import { MessageSquare, Users, Heart, Shield, TrendingUp, Clock } from 'lucide-react';

export const metadata = {
  title: 'Community Forums | Safe Space Finder',
  description: 'Join our supportive community. Share experiences, find support, and connect with others on similar mental health journeys.',
};

export default function CommunityPage() {
  // Indian City-specific Support Groups & NGOs - Priority for trial launch
  const indianSupportGroups = [
    {
      city: 'Mumbai',
      groups: [
        {
          name: 'AASRA Mumbai Chapter',
          type: 'Suicide Prevention & Crisis Support',
          description: 'In-person support groups and crisis counseling services',
          languages: ['English', 'Hindi', 'Marathi'],
          meetings: 'Weekly - Saturdays 4:00 PM IST',
          contact: '+91-22-27546669',
          email: 'aasrahelpline@yahoo.com',
          location: 'Andheri West, Mumbai',
        },
        {
          name: 'iCall Support Group - TISS',
          type: 'Emotional Support & Counseling',
          description: 'Group therapy and peer support sessions run by TISS professionals',
          languages: ['English', 'Hindi', 'Marathi'],
          meetings: 'Bi-weekly - Wednesdays 6:00 PM IST',
          contact: '022-25521111',
          email: 'icall@tiss.edu',
          location: 'Chembur, Mumbai',
        },
        {
          name: 'Mpower The Foundation',
          type: 'Mental Health Awareness & Support',
          description: 'Youth-focused mental health support groups and workshops',
          languages: ['English', 'Hindi'],
          meetings: 'Monthly meetups and online sessions',
          contact: '',
          email: '',
          website: 'https://mpowerminds.com',
          location: 'Colaba, Mumbai',
        },
      ],
    },
    {
      city: 'Delhi',
      groups: [
        {
          name: 'Vandrevala Foundation Delhi Chapter',
          type: 'Mental Health Support & Counseling',
          description: 'Free counseling and support group sessions',
          languages: ['English', 'Hindi', 'Punjabi'],
          meetings: 'Weekly - Thursdays 5:30 PM IST',
          contact: '1860-2662-345',
          email: '',
          location: 'Saket, New Delhi',
        },
        {
          name: 'VIMHANS Community Support',
          type: 'Psychiatric Care & Support Groups',
          description: 'Hospital-based support groups for various mental health conditions',
          languages: ['English', 'Hindi'],
          meetings: 'Weekly - Multiple timeslots',
          contact: '011-41656565',
          email: '',
          location: 'Nehru Nagar, Delhi',
        },
        {
          name: 'White Swan Foundation Delhi',
          type: 'Mental Health Education & Support',
          description: 'Community education programs and peer support networks',
          languages: ['English', 'Hindi'],
          meetings: 'Monthly workshops and support circles',
          contact: '',
          email: '',
          website: 'https://www.whiteswanfoundation.org',
          location: 'Greater Kailash, Delhi',
        },
      ],
    },
    {
      city: 'Bangalore',
      groups: [
        {
          name: 'NIMHANS Support Groups',
          type: 'Professional Mental Health Support',
          description: 'Expert-led support groups for anxiety, depression, and other conditions',
          languages: ['English', 'Hindi', 'Kannada'],
          meetings: 'Weekly - Multiple groups available',
          contact: '080-46110007',
          email: '',
          location: 'Hosur Road, Bangalore',
        },
        {
          name: 'The Live Love Laugh Foundation',
          type: 'Depression & Anxiety Support',
          description: 'Peer support groups and awareness programs founded by Deepika Padukone',
          languages: ['English', 'Hindi', 'Kannada'],
          meetings: 'Bi-weekly and online sessions',
          contact: '',
          email: '',
          website: 'https://www.thelivelovelaughfoundation.org',
          location: 'Indiranagar, Bangalore',
        },
        {
          name: 'Mindful Gurukul Bangalore',
          type: 'Mindfulness & Mental Wellness',
          description: 'Meditation-based support groups and wellness programs',
          languages: ['English', 'Kannada', 'Tamil'],
          meetings: 'Weekly - Sundays 10:00 AM IST',
          contact: '',
          email: '',
          location: 'Koramangala, Bangalore',
        },
      ],
    },
    {
      city: 'Pune',
      groups: [
        {
          name: 'Connecting NGO Pune',
          type: 'Youth Mental Health Support',
          description: 'Peer support groups for students and young professionals',
          languages: ['English', 'Hindi', 'Marathi'],
          meetings: 'Weekly - Fridays 6:00 PM IST',
          contact: '020-26050534',
          email: '',
          location: 'Shivajinagar, Pune',
        },
        {
          name: 'Sangath Pune Chapter',
          type: 'Mental Health & Wellness',
          description: 'Community-based mental health support and counseling',
          languages: ['English', 'Hindi', 'Marathi'],
          meetings: 'Bi-weekly sessions',
          contact: '',
          email: '',
          website: 'https://www.sangath.in',
          location: 'Kothrud, Pune',
        },
      ],
    },
    {
      city: 'Chennai',
      groups: [
        {
          name: 'SNEHA Chennai Support Groups',
          type: 'Suicide Prevention & Crisis Support',
          description: 'In-person counseling and support groups for crisis intervention',
          languages: ['English', 'Tamil', 'Hindi'],
          meetings: 'Weekly - Multiple timeslots',
          contact: '044-24640050',
          email: 'help@snehaindia.org',
          location: 'Besant Nagar, Chennai',
        },
        {
          name: 'Schizophrenia Research Foundation (SCARF)',
          type: 'Mental Health Support & Research',
          description: 'Support groups for various mental health conditions and families',
          languages: ['English', 'Tamil'],
          meetings: 'Weekly support groups',
          contact: '044-26402277',
          email: '',
          website: 'https://www.scarfindia.org',
          location: 'Anna Nagar, Chennai',
        },
      ],
    },
  ];

  const forumCategories = [
    {
      id: 'anxiety-depression',
      name: 'Anxiety & Depression',
      description: 'Share experiences and coping strategies for anxiety and depression',
      icon: '😌',
      posts: 1247,
      members: 3421,
      color: 'blue',
    },
    {
      id: 'recovery',
      name: 'Recovery & Healing',
      description: 'Stories of recovery, healing journeys, and hope',
      icon: '🌱',
      posts: 892,
      members: 2156,
      color: 'green',
    },
    {
      id: 'relationships',
      name: 'Relationships & Social',
      description: 'Navigating relationships, social anxiety, and connection',
      icon: '💝',
      posts: 654,
      members: 1834,
      color: 'pink',
    },
    {
      id: 'lgbtq',
      name: 'LGBTQ+ Mental Health',
      description: 'Safe space for LGBTQ+ mental health discussions',
      icon: '🏳️‍🌈',
      posts: 543,
      members: 1623,
      color: 'purple',
    },
    {
      id: 'veterans',
      name: 'Veterans & PTSD',
      description: 'Support for veterans and PTSD experiences',
      icon: '🎖️',
      posts: 421,
      members: 987,
      color: 'yellow',
    },
    {
      id: 'caregivers',
      name: 'Caregivers & Support',
      description: 'For those supporting loved ones with mental health challenges',
      icon: '🤝',
      posts: 789,
      members: 2134,
      color: 'indigo',
    },
  ];

  const features = [
    {
      icon: Shield,
      title: 'Safe & Moderated',
      description: 'Our community is actively moderated to ensure a supportive environment',
    },
    {
      icon: Users,
      title: 'Peer Support',
      description: 'Connect with others who understand your experiences',
    },
    {
      icon: Heart,
      title: 'Compassionate Space',
      description: 'Share openly in a judgment-free, supportive community',
    },
  ];

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
    green: 'bg-green-100 text-green-600 hover:bg-green-200',
    pink: 'bg-pink-100 text-pink-600 hover:bg-pink-200',
    purple: 'bg-purple-100 text-purple-600 hover:bg-purple-200',
    yellow: 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200',
    indigo: 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200',
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white py-16 md:py-24 lg:py-32">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <MessageSquare className="w-4 h-4" />
              <span>Community Support</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              You're Not Alone
              <br className="hidden sm:block" />
              <span className="text-purple-200">Join Our Community</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-purple-100 mb-8 max-w-3xl mx-auto">
              A safe, supportive space to share experiences, find encouragement, and connect with others on similar mental health journeys.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/community#forums"
                className="inline-flex items-center justify-center bg-white text-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-purple-50 transition-all shadow-lg hover:shadow-xl"
              >
                Browse Forums
              </Link>
              <Link
                href="/support-groups"
                className="inline-flex items-center justify-center border-2 border-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition-all"
              >
                Join a Support Group
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-lg transition-all text-center"
              >
                <div className="bg-purple-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm md:text-base text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Forum Categories */}
      <section id="forums" className="py-12 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Community Forums
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Find your community and join the conversation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forumCategories.map((category) => (
              <Link
                key={category.id}
                href={`/community/${category.id}`}
                className="block bg-white rounded-2xl border-2 border-gray-100 hover:border-purple-300 p-6 transition-all hover:shadow-lg group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-4xl">{category.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-1 group-hover:text-purple-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {category.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-900">
                  <div className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{category.posts.toLocaleString()} posts</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{category.members.toLocaleString()} members</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Indian Support Groups Section */}
      <section className="py-12 md:py-20 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <span>🇮🇳</span>
              <span>Local Support in India</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              In-Person Support Groups & NGOs
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Connect with local mental health organizations and support groups in major Indian cities
            </p>
          </div>

          <div className="space-y-12">
            {indianSupportGroups.map((cityData, cityIndex) => (
              <div key={cityIndex}>
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <span className="text-3xl">📍</span>
                  {cityData.city}
                </h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {cityData.groups.map((group, groupIndex) => (
                    <div
                      key={groupIndex}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-purple-200 p-6"
                    >
                      <div className="mb-4">
                        <h4 className="text-xl font-bold text-gray-900 mb-2">
                          {group.name}
                        </h4>
                        <div className="inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium mb-3">
                          {group.type}
                        </div>
                        <p className="text-gray-600 leading-relaxed">
                          {group.description}
                        </p>
                      </div>

                      {/* Languages */}
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-900 mb-2">Languages</div>
                        <div className="flex flex-wrap gap-2">
                          {group.languages.map((lang, idx) => (
                            <span
                              key={idx}
                              className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                            >
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Meetings */}
                      <div className="mb-4 flex items-start gap-2">
                        <Clock className="w-4 h-4 text-gray-900 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-gray-700">Meetings</div>
                          <div className="text-sm text-gray-600">{group.meetings}</div>
                        </div>
                      </div>

                      {/* Location */}
                      <div className="mb-4 flex items-start gap-2">
                        <Users className="w-4 h-4 text-gray-900 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-gray-700">Location</div>
                          <div className="text-sm text-gray-600">{group.location}</div>
                        </div>
                      </div>

                      {/* Contact */}
                      <div className="space-y-2 pt-4 border-t border-gray-100">
                        {group.contact && (
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Phone: </span>
                            <a href={`tel:${group.contact}`} className="text-blue-600 hover:underline">
                              {group.contact}
                            </a>
                          </div>
                        )}
                        {group.email && (
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Email: </span>
                            <a href={`mailto:${group.email}`} className="text-blue-600 hover:underline">
                              {group.email}
                            </a>
                          </div>
                        )}
                        {group.website && (
                          <div className="text-sm">
                            <a
                              href={group.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline font-medium"
                            >
                              Visit Website →
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Note about expanding to more cities */}
          <div className="mt-12 text-center bg-white p-6 rounded-2xl">
            <p className="text-gray-600 max-w-2xl mx-auto">
              <strong>More Cities Coming Soon:</strong> We're currently focused on providing comprehensive support in Mumbai, Delhi, Bangalore, Pune, and Chennai. As we expand, we'll add support groups in Hyderabad, Kolkata, Ahmedabad, and more cities across India.
            </p>
          </div>
        </div>
      </section>

      {/* Guidelines Section */}
      <section className="py-12 md:py-20 bg-purple-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 text-center">
              Community Guidelines
            </h2>
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
              <div className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-purple-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Be Kind & Supportive</h3>
                  <p className="text-sm md:text-base text-gray-600">
                    Treat others with compassion and respect. We're all here to support each other.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-purple-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Respect Privacy</h3>
                  <p className="text-sm md:text-base text-gray-600">
                    Don't share personal information or stories without permission.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-purple-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Stay On Topic</h3>
                  <p className="text-sm md:text-base text-gray-600">
                    Keep discussions relevant to the forum category and mental health support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            Ready to Connect?
          </h2>
          <p className="text-lg sm:text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Join thousands of others finding support, sharing experiences, and building connections.
          </p>
          <Link
            href="/community#forums"
            className="inline-flex items-center justify-center bg-white text-purple-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-purple-50 transition-all shadow-lg text-base md:text-lg"
          >
            Join the Community
          </Link>
        </div>
      </section>
    </div>
  );
}
