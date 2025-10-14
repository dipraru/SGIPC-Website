import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Code2, 
  Trophy, 
  Users, 
  BookOpen, 
  Target, 
  Zap, 
  Award, 
  TrendingUp,
  Calendar,
  ChevronRight,
  Sparkles,
  Star,
  Clock,
  MessageCircle
} from 'lucide-react';
import { blogAPI } from '../services/api';

const Home = () => {
  const [typedText, setTypedText] = useState('');
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const fullText = 'Solve. Compete. Excel.';

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setTypedText(fullText.substring(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, []);

  // Fetch recent blogs from API
  useEffect(() => {
    const fetchRecentBlogs = async () => {
      try {
        setLoadingBlogs(true);
        const response = await blogAPI.getAllBlogs('recent', '', '');
        // Get only the 3 most recent blogs
        setRecentBlogs(response.data?.slice(0, 3) || []);
      } catch (error) {
        console.error('Error fetching recent blogs:', error);
        setRecentBlogs([]);
      } finally {
        setLoadingBlogs(false);
      }
    };

    fetchRecentBlogs();
  }, []);

  // Mock data for contests
  const upcomingContests = [
    { id: 1, name: 'SGIPC Weekly Contest #45', date: 'Oct 25, 2025', time: '8:00 PM', participants: 127 },
    { id: 2, name: 'Beginner Programming Marathon', date: 'Oct 28, 2025', time: '3:00 PM', participants: 89 },
    { id: 3, name: 'Advanced Algorithm Challenge', date: 'Nov 02, 2025', time: '9:00 PM', participants: 156 },
  ];

  const achievements = [
    { icon: Trophy, value: '150+', label: 'Contests Held', color: 'text-yellow-500' },
    { icon: Users, value: '500+', label: 'Active Members', color: 'text-blue-500' },
    { icon: Award, value: '50+', label: 'Awards Won', color: 'text-purple-500' },
    { icon: Code2, value: '1000+', label: 'Problems Solved', color: 'text-green-500' },
  ];

  const features = [
    {
      icon: Trophy,
      title: 'Competitive Contests',
      description: 'Participate in regular programming contests and compete with fellow programmers.',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: BookOpen,
      title: 'Learning Resources',
      description: 'Access curated tutorials, articles, and materials to enhance your coding skills.',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Form teams, collaborate on projects, and participate in team-based contests.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Target,
      title: 'Problem Archive',
      description: 'Practice with our extensive collection of algorithmic problems from various judges.',
      color: 'from-green-500 to-emerald-500'
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 grid-background opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-light-100/50 to-light-50 dark:from-transparent dark:via-dark-950/50 dark:to-dark-950"></div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 text-primary-500 dark:text-code-green opacity-20 animate-float">
          <Code2 className="h-16 w-16" />
        </div>
        <div className="absolute top-40 right-20 text-primary-500 opacity-20 animate-float" style={{ animationDelay: '1s' }}>
          <Trophy className="h-20 w-20" />
        </div>
        <div className="absolute bottom-20 left-1/4 text-accent-yellow dark:text-code-yellow opacity-20 animate-float" style={{ animationDelay: '2s' }}>
          <Zap className="h-12 w-12" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 border border-primary-300 dark:border-primary-700/50 rounded-full mb-8">
              <Sparkles className="h-4 w-4 text-primary-600 dark:text-primary-400" />
              <span className="text-primary-700 dark:text-primary-400 font-medium">Welcome to SGIPC</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Programming Club</span>
              <br />
              <span className="text-light-900 dark:text-white">of Excellence</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-light-700 dark:text-dark-300 mb-4 font-mono">
              {typedText}
              <span className="animate-pulse">|</span>
            </p>
            
            <p className="text-lg text-light-600 dark:text-dark-400 max-w-2xl mx-auto mb-10">
              Join SGIPC to enhance your competitive programming skills, collaborate with talented programmers, 
              and participate in exciting coding challenges.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-3">
                Join SGIPC
                <ChevronRight className="inline-block ml-2 h-5 w-5" />
              </Link>
              <Link to="/contests" className="btn-outline text-lg px-8 py-3">
                View Contests
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                return (
                  <div key={index} className="card text-center hover:scale-105 transition-transform">
                    <Icon className={`h-10 w-10 ${achievement.color} mx-auto mb-3`} />
                    <div className="text-3xl font-bold text-light-900 dark:text-white mb-1">{achievement.value}</div>
                    <div className="text-sm text-light-600 dark:text-dark-400">{achievement.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-light-900 dark:text-white mb-4">
              Why Choose <span className="gradient-text">SGIPC?</span>
            </h2>
            <p className="text-lg text-light-600 dark:text-dark-400 max-w-2xl mx-auto">
              We provide everything you need to excel in competitive programming and software development.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="card group hover:scale-105 transition-all cursor-pointer"
                >
                  <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${feature.color} p-3 mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-full w-full text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-light-900 dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-light-600 dark:text-dark-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Contests */}
      <section className="py-20 bg-light-200/50 dark:bg-dark-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-white mb-2">
                Upcoming Contests
              </h2>
              <p className="text-light-600 dark:text-dark-400">Don't miss out on these exciting challenges!</p>
            </div>
            <Link to="/contests" className="btn-outline hidden md:flex items-center">
              View All
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingContests.map((contest) => (
              <div key={contest.id} className="card hover:scale-105 transition-all group cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <span className="px-3 py-1 bg-green-100 dark:bg-code-green/20 text-green-700 dark:text-code-green text-xs font-bold rounded-full">
                    UPCOMING
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-light-900 dark:text-white mb-3 group-hover:text-primary-500 transition-colors">
                  {contest.name}
                </h3>
                
                <div className="space-y-2 text-sm text-light-600 dark:text-dark-400">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    {contest.date}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    {contest.time}
                  </div>
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    {contest.participants} registered
                  </div>
                </div>

                <button className="w-full mt-4 btn-primary">
                  Register Now
                </button>
              </div>
            ))}
          </div>

          <Link to="/contests" className="md:hidden btn-outline w-full mt-6 flex items-center justify-center">
            View All Contests
            <ChevronRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Recent Blogs */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-white mb-2">
                Recent Blogs
              </h2>
              <p className="text-light-600 dark:text-dark-400">Learn from the community's knowledge</p>
            </div>
            <Link to="/blogs" className="btn-outline hidden md:flex items-center">
              View All
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {loadingBlogs ? (
            <div className="text-center py-12">
              <div className="inline-block h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-light-600 dark:text-dark-400">Loading blogs...</p>
            </div>
          ) : recentBlogs.length === 0 ? (
            <div className="card text-center py-12">
              <BookOpen className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-light-900 dark:text-white mb-2">No blogs yet</h3>
              <p className="text-light-600 dark:text-dark-400 mb-6">
                Be the first to share your knowledge!
              </p>
              <Link to="/blogs" className="btn-primary">
                Create a Blog
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentBlogs.map((blog) => (
                <Link 
                  key={blog._id} 
                  to="/blogs"
                  className="card hover:scale-105 transition-all group cursor-pointer"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="h-10 w-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                      {blog.author?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-light-900 dark:text-white">
                        {blog.author?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-light-500 dark:text-dark-500">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-light-900 dark:text-white mb-4 group-hover:text-primary-500 transition-colors">
                    {blog.title}
                  </h3>

                  <div className="flex items-center justify-between text-sm text-light-600 dark:text-dark-400 pt-4 border-t border-light-300 dark:border-dark-800">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1 text-green-600 dark:text-code-green" />
                        {blog.likesCount || 0}
                      </span>
                      <span className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {blog.commentsCount || 0}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Link to="/blogs" className="md:hidden btn-outline w-full mt-6 flex items-center justify-center">
            View All Blogs
            <ChevronRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/20 to-purple-900/20"></div>
        <div className="absolute inset-0 grid-background opacity-10"></div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Star className="h-16 w-16 text-primary-500 mx-auto mb-6 animate-pulse" />
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-dark-300 mb-10">
            Join SGIPC today and become part of a thriving community of passionate programmers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              Register Now
            </Link>
            <Link to="/about" className="btn-secondary text-lg px-8 py-3">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-900 border-t border-dark-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Code2 className="h-8 w-8 text-primary-500" />
                <span className="text-xl font-bold gradient-text">SGIPC</span>
              </div>
              <p className="text-dark-400 text-sm">
                Building the next generation of problem solvers and innovators.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-dark-400 text-sm">
                <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Us</Link></li>
                <li><Link to="/contests" className="hover:text-primary-400 transition-colors">Contests</Link></li>
                <li><Link to="/problems" className="hover:text-primary-400 transition-colors">Problems</Link></li>
                <li><Link to="/teams" className="hover:text-primary-400 transition-colors">Teams</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Community</h4>
              <ul className="space-y-2 text-dark-400 text-sm">
                <li><Link to="/blogs" className="hover:text-primary-400 transition-colors">Blogs</Link></li>
                <li><Link to="/resources" className="hover:text-primary-400 transition-colors">Resources</Link></li>
                <li><Link to="/leaderboard" className="hover:text-primary-400 transition-colors">Leaderboard</Link></li>
                <li><Link to="/events" className="hover:text-primary-400 transition-colors">Events</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-dark-400 text-sm">
                <li>Email: sgipc@university.edu</li>
                <li>Phone: +880 123 456 789</li>
                <li>Location: Your University Campus</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-dark-800 pt-8 text-center text-dark-400 text-sm">
            <p>&copy; 2025 SGIPC - Programming Club. All rights reserved.</p>
            <p className="mt-2">Made with <span className="text-red-500">❤</span> by SGIPC Team</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
