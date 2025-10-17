import Link from 'next/link';
import { Users, Calendar, Video, MapPin, Clock, CheckCircle, Star } from 'lucide-react';

export const metadata = {
  title: 'Support Groups | Safe Space Finder',
  description: 'Find and join peer-led support groups. Connect with others facing similar challenges in a structured, supportive environment.',
};

export default function SupportGroupsPage() {
  const upcomingGroups = [
    {
      id: 1,
      name: 'Anxiety Support Circle',
      category: 'Anxiety & Stress',
      facilitator: 'Sarah Johnson, LCSW',
      schedule: 'Every Wednesday at 7:00 PM PST',
      format: 'Virtual',
      members: 18,
      maxMembers: 20,
      nextMeeting: '2025-10-18',
      description: 'A supportive space for individuals dealing with anxiety. Share experiences, coping strategies, and mutual support.',
      isOpen: true,
    },
    {
      id: 2,
      name: 'Depression Recovery Group',
      category: 'Depression',
      facilitator: 'Michael Chen, PhD',
      schedule: 'Tuesdays & Thursdays at 6:30 PM EST',
      format: 'Hybrid',
      members: 15,
      maxMembers: 15,
      nextMeeting: '2025-10-17',
      description: 'Share your journey towards recovery with others who understand. Focus on hope, healing, and practical strategies.',
      isOpen: false,
    },
    {
      id: 3,
      name: 'LGBTQ+ Mental Wellness',
      category: 'LGBTQ+',
      facilitator: 'Alex Rivera, LMFT',
      schedule: 'Mondays at 8:00 PM CST',
      format: 'Virtual',
      members: 12,
      maxMembers: 20,
      nextMeeting: '2025-10-16',
      description: 'Safe space for LGBTQ+ individuals to discuss mental health, identity, and community support.',
      isOpen: true,
    },
    {
      id: 4,
      name: 'Young Adults (18-30)',
      category: 'Life Transitions',
      facilitator: 'Jamie Taylor, LMHC',
      schedule: 'Sundays at 5:00 PM PST',
      format: 'Virtual',
      members: 16,
      maxMembers: 25,
      nextMeeting: '2025-10-22',
      description: 'Navigate the challenges of young adulthood together. Career, relationships, and finding your path.',
      isOpen: true,
    },
    {
      id: 5,
      name: 'Grief & Loss Support',
      category: 'Grief',
      facilitator: 'Dr. Emily White',
      schedule: 'Wednesdays at 7:30 PM EST',
      format: 'In-Person (Seattle)',
      members: 10,
      maxMembers: 12,
      nextMeeting: '2025-10-18',
      description: 'A compassionate space to process grief and loss with others who understand your pain.',
      isOpen: true,
    },
    {
      id: 6,
      name: 'Mindfulness & Meditation',
      category: 'Wellness',
      facilitator: 'Maria Garcia, MFT',
      schedule: 'Fridays at 12:00 PM PST',
      format: 'Virtual',
      members: 22,
      maxMembers: 30,
      nextMeeting: '2025-10-20',
      description: 'Learn and practice mindfulness techniques together. Reduce stress and increase well-being.',
      isOpen: true,
    },
  ];

  const benefits = [
    'Peer support from people with similar experiences',
    'Structured, facilitated discussions',
    'Learn coping strategies and skills',
    'Reduce feelings of isolation',
    'Build lasting connections',
    'Free or low-cost options available',
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-600 via-teal-500 to-cyan-600 text-white py-16 md:py-24 lg:py-32">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Users className="w-4 h-4" />
              <span>Peer Support Groups</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Find Your Support Group
              <br className="hidden sm:block" />
              <span className="text-green-200">Connect, Share, Heal Together</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-green-100 mb-8 max-w-3xl mx-auto">
              Join facilitated peer support groups where you can share experiences, learn coping strategies, and build meaningful connections.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="#groups"
                className="inline-flex items-center justify-center bg-white text-green-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-green-50 transition-all shadow-lg hover:shadow-xl"
              >
                Browse Groups
              </Link>
              <Link
                href="/community"
                className="inline-flex items-center justify-center border-2 border-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-all"
              >
                Community Forums
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 mb-8 md:mb-12">
              Why Join a Support Group?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3 bg-white p-4 md:p-6 rounded-xl shadow-sm">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-base md:text-lg text-gray-700">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Support Groups Listing */}
      <section id="groups" className="py-12 md:py-20 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Active Support Groups
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Find a group that fits your needs and schedule
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {upcomingGroups.map((group) => (
              <div
                key={group.id}
                className="bg-white rounded-2xl border-2 border-gray-100 hover:border-green-300 p-6 md:p-8 transition-all hover:shadow-lg"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2">
                      {group.name}
                    </h3>
                    <p className="text-sm text-gray-900 mb-1">
                      Facilitated by {group.facilitator}
                    </p>
                    <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">
                      {group.category}
                    </span>
                  </div>
                  {group.isOpen ? (
                    <span className="bg-green-500 text-white text-xs font-medium px-3 py-1 rounded-full flex-shrink-0">
                      Open
                    </span>
                  ) : (
                    <span className="bg-gray-400 text-white text-xs font-medium px-3 py-1 rounded-full flex-shrink-0">
                      Full
                    </span>
                  )}
                </div>

                <p className="text-gray-600 mb-6 text-sm md:text-base">
                  {group.description}
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Calendar className="w-5 h-5 text-gray-900 flex-shrink-0" />
                    <span>{group.schedule}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    {group.format === 'Virtual' ? (
                      <>
                        <Video className="w-5 h-5 text-gray-900 flex-shrink-0" />
                        <span>Virtual Meeting</span>
                      </>
                    ) : group.format === 'Hybrid' ? (
                      <>
                        <MapPin className="w-5 h-5 text-gray-900 flex-shrink-0" />
                        <span>Hybrid (In-Person & Virtual)</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-5 h-5 text-gray-900 flex-shrink-0" />
                        <span>{group.format}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Users className="w-5 h-5 text-gray-900 flex-shrink-0" />
                    <span>
                      {group.members}/{group.maxMembers} members
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Clock className="w-5 h-5 text-gray-900 flex-shrink-0" />
                    <span>Next meeting: {new Date(group.nextMeeting).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>

                <button
                  disabled={!group.isOpen}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all ${
                    group.isOpen
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-200 text-gray-900 cursor-not-allowed'
                  }`}
                >
                  {group.isOpen ? 'Request to Join' : 'Group Full'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-r from-green-600 to-teal-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
            Want to Start Your Own Group?
          </h2>
          <p className="text-lg sm:text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Become a facilitator and create a support group for your community.
          </p>
          <Link
            href="/about"
            className="inline-flex items-center justify-center bg-white text-green-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-green-50 transition-all shadow-lg text-base md:text-lg"
          >
            Learn More
          </Link>
        </div>
      </section>
    </div>
  );
}
