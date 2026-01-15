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
  ChevronLeft,
  Sparkles,
  Star,
  Clock,
  MessageCircle,
  X,
  Quote,
  MapPin,
  GraduationCap
} from 'lucide-react';
import { blogAPI, achievementsAPI, alumniAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [typedText, setTypedText] = useState('');
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [achievements, setAchievements] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [loadingAlumni, setLoadingAlumni] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Carousel states
  const [achievementPage, setAchievementPage] = useState(0);
  const [alumniPage, setAlumniPage] = useState(0);
  
  // Modal states
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  
  const fullText = 'Solve. Compete. Excel.';
  const ITEMS_PER_PAGE = 3;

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

  // Fetch achievements and alumni for dynamic home content
  useEffect(() => {
    const load = async () => {
      try {
        setLoadingAchievements(true);
        const achData = await achievementsAPI.getAll();
        setAchievements(achData.data || []);
      } catch (error) {
        console.error('Error loading achievements:', error);
        setAchievements([]);
      } finally {
        setLoadingAchievements(false);
      }

      try {
        setLoadingAlumni(true);
        const alumniData = await alumniAPI.getAll();
        setAlumni(alumniData.data || []);
      } catch (error) {
        console.error('Error loading alumni:', error);
        setAlumni([]);
      } finally {
        setLoadingAlumni(false);
      }
    };

    load();
  }, []);

  const statHighlights = [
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

  const achievementPages = Math.ceil(achievements.length / ITEMS_PER_PAGE);
  const alumniPages = Math.ceil(alumni.length / ITEMS_PER_PAGE);

  const currentAchievements = achievements.slice(
    achievementPage * ITEMS_PER_PAGE,
    (achievementPage + 1) * ITEMS_PER_PAGE
  );

  const currentAlumni = alumni.slice(
    alumniPage * ITEMS_PER_PAGE,
    (alumniPage + 1) * ITEMS_PER_PAGE
  );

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
              {!isAuthenticated && (
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary text-lg px-8 py-3"
                >
                  Join SGIPC
                  <ChevronRight className="inline-block ml-2 h-5 w-5" />
                </button>
              )}
              <Link to="/contests" className="btn-outline text-lg px-8 py-3">
                View Contests
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
              {statHighlights.map((achievement, index) => {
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

      {/* Achievements Section */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-dark-900 dark:via-dark-900/95 dark:to-dark-900/90">
        <div className="absolute inset-0 opacity-10 dark:opacity-5">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-12">
            <div>
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-sm font-bold mb-4 shadow-lg">
                <Award className="h-5 w-5 mr-2" /> OUR ACHIEVEMENTS
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-light-900 dark:text-white mb-3">
                Celebrating <span className="gradient-text">Milestones</span>
              </h2>
              <p className="text-lg text-light-600 dark:text-dark-300 max-w-2xl">
                A showcase of our proudest moments, competitions won, and milestones reached.
              </p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="btn-primary shadow-xl">
                Manage Content
              </Link>
            )}
          </div>

          {loadingAchievements ? (
            <div className="text-center py-20">
              <div className="inline-block h-16 w-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-6 text-light-600 dark:text-dark-400 text-lg">Loading achievements...</p>
            </div>
          ) : achievements.length === 0 ? (
            <div className="card text-center py-16 backdrop-blur-sm bg-white/80 dark:bg-dark-800/80">
              <Award className="h-20 w-20 text-amber-400 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-3">No achievements yet</h3>
              <p className="text-light-600 dark:text-dark-400">Stay tuned for our upcoming milestones.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-8 mb-8">
                {currentAchievements.map((item) => (
                  <div 
                    key={item._id}
                    onClick={() => setSelectedAchievement(item)}
                    className="group relative overflow-hidden rounded-2xl cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-dark-900">
                      <img 
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90 group-hover:opacity-95 transition-opacity"></div>
                    <div className="absolute inset-0 flex flex-col justify-end p-6">
                      {item.achievedAt && (
                        <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold mb-3">
                          <Calendar className="h-4 w-4" />
                          {new Date(item.achievedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                      )}
                      <h3 className="text-2xl font-bold text-white leading-tight mb-2 line-clamp-2">{item.title}</h3>
                      <p className="text-sm text-amber-100/90 line-clamp-2">{item.description}</p>
                      <div className="mt-4 flex items-center text-amber-300 text-sm font-semibold group-hover:gap-2 transition-all">
                        <span>View Details</span>
                        <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {achievementPages > 1 && (
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => setAchievementPage(Math.max(0, achievementPage - 1))}
                    disabled={achievementPage === 0}
                    className="p-3 rounded-full bg-white dark:bg-dark-800 border-2 border-amber-500 text-amber-600 dark:text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-50 dark:hover:bg-dark-700 transition-all shadow-lg"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: achievementPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setAchievementPage(i)}
                        className={`h-3 rounded-full transition-all ${
                          i === achievementPage 
                            ? 'w-8 bg-gradient-to-r from-amber-500 to-yellow-500' 
                            : 'w-3 bg-light-300 dark:bg-dark-700 hover:bg-amber-300 dark:hover:bg-amber-700'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setAchievementPage(Math.min(achievementPages - 1, achievementPage + 1))}
                    disabled={achievementPage === achievementPages - 1}
                    className="p-3 rounded-full bg-white dark:bg-dark-800 border-2 border-amber-500 text-amber-600 dark:text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-50 dark:hover:bg-dark-700 transition-all shadow-lg"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Alumni Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-10">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-semibold mb-3">
                <Users className="h-4 w-4 mr-2" /> Our Alumni
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-white mb-2">Voices of Experience</h2>
              <p className="text-light-600 dark:text-dark-400 max-w-2xl">Hear from those who built the foundation and continue to inspire the community.</p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="btn-outline">
                Manage Home Content
              </Link>
            )}
          </div>

          {loadingAlumni ? (
            <div className="text-center py-12">
              <div className="inline-block h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-light-600 dark:text-dark-400">Loading alumni...</p>
            </div>
          ) : alumni.length === 0 ? (
            <div className="card text-center py-12">
              <Users className="h-14 w-14 text-light-400 dark:text-dark-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-light-900 dark:text-white mb-2">No alumni added yet</h3>
              <p className="text-light-600 dark:text-dark-400">Add alumni stories to inspire current members.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {alumni.map((member) => (
                <div key={member._id} className="card relative overflow-hidden hover:shadow-2xl transition-all group">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-gradient-to-br from-primary-500 to-indigo-500 flex-shrink-0 border border-light-200 dark:border-dark-800">
                      <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-light-900 dark:text-white">{member.name}</h3>
                        {member.graduationYear && (
                          <span className="text-xs px-2 py-1 rounded-full bg-light-200 dark:bg-dark-800 text-light-700 dark:text-dark-200">{member.graduationYear}</span>
                        )}
                      </div>
                      <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{member.role || 'Alumni'}</p>
                      {member.address && <p className="text-xs text-light-600 dark:text-dark-400 mt-1">{member.address}</p>}
                    </div>
                  </div>
                  {member.quote && (
                    <p className="mt-4 text-sm text-light-700 dark:text-dark-200 leading-relaxed italic">“{member.quote}”</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contests Section */}
      <section className="py-20 bg-light-200/50 dark:bg-dark-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Trophy className="h-16 w-16 text-primary-500 mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-white mb-4">
              Programming Contests
            </h2>
            <p className="text-lg text-light-600 dark:text-dark-400 max-w-2xl mx-auto mb-8">
              Participate in exciting programming contests from leading platforms like Codeforces and CodeChef. 
              Track live contests, upcoming challenges, and recent competitions all in one place.
            </p>
            <Link to="/contests" className="btn-primary text-lg px-8 py-3 inline-flex items-center">
              Explore Contests
              <ChevronRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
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
            {isAuthenticated 
              ? 'Explore contests, share knowledge, and connect with fellow programmers in our community.'
              : 'Join SGIPC today and become part of a thriving community of passionate programmers.'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!isAuthenticated && (
              <button 
                onClick={() => setShowAuthModal(true)}
                className="btn-primary text-lg px-8 py-3"
              >
                Register Now
              </button>
            )}
            <Link to="/blogs" className="btn-secondary text-lg px-8 py-3">
              {isAuthenticated ? 'Explore Blogs' : 'Learn More'}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-900 border-t border-dark-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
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
              <h4 className="text-white font-bold mb-4">Navigation</h4>
              <ul className="space-y-2 text-dark-400 text-sm">
                <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Us</Link></li>
                <li><Link to="/contests" className="hover:text-primary-400 transition-colors">Contests</Link></li>
                <li><Link to="/blogs" className="hover:text-primary-400 transition-colors">Blogs</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-dark-400 text-sm">
                <li>Email: sgipc@kuet.edu.bd</li>
                <li>Phone: +8801306484270</li>
                <li>Location: KUET Campus, Khulna</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-dark-800 pt-8 text-center text-dark-400 text-sm">
            <p>&copy; 2025 SGIPC - Programming Club. All rights reserved.</p>
            <p className="mt-2">Made with <span className="text-red-500">❤</span> by SGIPC Team</p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />

      {/* Achievement Modal */}
      {selectedAchievement && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedAchievement(null)}>
          <div className="relative bg-white dark:bg-dark-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedAchievement(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="aspect-[16/9] overflow-hidden rounded-t-3xl">
              <img src={selectedAchievement.imageUrl} alt={selectedAchievement.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-8">
              {selectedAchievement.achievedAt && (
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-4">
                  <Calendar className="h-5 w-5" />
                  {new Date(selectedAchievement.achievedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              )}
              <h2 className="text-4xl font-bold text-light-900 dark:text-white mb-4">{selectedAchievement.title}</h2>
              <p className="text-lg text-light-700 dark:text-dark-200 leading-relaxed mb-6">{selectedAchievement.description}</p>
              {selectedAchievement.tags && selectedAchievement.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedAchievement.tags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-sm font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Alumni Modal */}
      {selectedAlumni && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedAlumni(null)}>
          <div className="relative bg-white dark:bg-dark-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedAlumni(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="p-8">
              <div className="flex items-start gap-6 mb-6">
                <div className="relative flex-shrink-0">
                  <div className="h-32 w-32 rounded-2xl overflow-hidden border-4 border-indigo-200 dark:border-indigo-800 shadow-xl">
                    <img src={selectedAlumni.photoUrl} alt={selectedAlumni.name} className="h-full w-full object-cover" />
                  </div>
                  {selectedAlumni.graduationYear && (
                    <div className="absolute -bottom-3 -right-3 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold shadow-lg flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      {selectedAlumni.graduationYear}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-light-900 dark:text-white mb-2">{selectedAlumni.name}</h2>
                  <p className="text-xl text-indigo-600 dark:text-indigo-400 font-semibold mb-3">{selectedAlumni.role || 'Alumni'}</p>
                  {selectedAlumni.address && (
                    <p className="text-light-600 dark:text-dark-400 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-indigo-500" />
                      {selectedAlumni.address}
                    </p>
                  )}
                </div>
              </div>
              {selectedAlumni.quote && (
                <div className="relative p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border-l-4 border-indigo-500">
                  <Quote className="h-10 w-10 text-indigo-300 dark:text-indigo-700 opacity-50 mb-3" />
                  <p className="text-lg text-light-700 dark:text-dark-200 leading-relaxed italic">
                    "{selectedAlumni.quote}"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
