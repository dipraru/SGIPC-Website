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
  GraduationCap,
  Rocket,
  Heart,
  Eye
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
    { icon: Trophy, value: '150+', label: 'Contests Held', color: 'from-yellow-500 to-orange-500' },
    { icon: Users, value: '500+', label: 'Active Members', color: 'from-blue-500 to-cyan-500' },
    { icon: Award, value: '50+', label: 'Awards Won', color: 'from-purple-500 to-pink-500' },
    { icon: Code2, value: '1000+', label: 'Problems Solved', color: 'from-green-500 to-emerald-500' },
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
      {/* Hero Section - Enhanced */}
      <section className="relative pt-32 pb-24 overflow-hidden bg-gradient-to-br from-light-50 via-primary-50/30 to-accent-yellow/10 dark:from-dark-950 dark:via-dark-900 dark:to-dark-950">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 grid-background opacity-20 dark:opacity-10"></div>
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-400/20 dark:bg-primary-600/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-yellow/20 dark:bg-code-yellow/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 text-primary-500 dark:text-code-green opacity-20 animate-float">
          <Code2 className="h-20 w-20" />
        </div>
        <div className="absolute top-40 right-20 text-yellow-500 dark:text-code-yellow opacity-20 animate-float" style={{ animationDelay: '1s' }}>
          <Trophy className="h-24 w-24" />
        </div>
        <div className="absolute bottom-32 left-1/3 text-purple-500 opacity-20 animate-float" style={{ animationDelay: '2s' }}>
          <Rocket className="h-16 w-16" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-primary-100 to-purple-100 dark:from-primary-900/40 dark:to-purple-900/40 border-2 border-primary-300 dark:border-primary-700/50 rounded-full mb-8 shadow-lg">
              <Sparkles className="h-5 w-5 text-primary-600 dark:text-primary-400 animate-pulse" />
              <span className="text-primary-700 dark:text-primary-300 font-bold tracking-wide">Welcome to SGIPC</span>
              <Sparkles className="h-5 w-5 text-primary-600 dark:text-primary-400 animate-pulse" />
            </div>
            
            <h1 className="text-6xl md:text-8xl font-extrabold mb-8 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 via-purple-600 to-pink-600 dark:from-primary-400 dark:via-purple-400 dark:to-pink-400">
                Programming Club
              </span>
              <br />
              <span className="text-light-900 dark:text-white">of Excellence</span>
            </h1>
            
            <div className="mb-6">
              <p className="text-2xl md:text-3xl text-light-700 dark:text-dark-300 font-mono font-bold tracking-wider">
                {typedText}
                <span className="animate-pulse text-primary-500">|</span>
              </p>
            </div>
            
            <p className="text-xl text-light-600 dark:text-dark-400 max-w-3xl mx-auto mb-12 leading-relaxed">
              Join SGIPC to enhance your competitive programming skills, collaborate with talented programmers, 
              and participate in exciting coding challenges. Build your future with us!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-16">
              {!isAuthenticated && (
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="group relative px-10 py-4 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-bold text-lg rounded-xl shadow-2xl hover:shadow-primary-500/50 transition-all duration-300 hover:scale-105"
                >
                  <span className="flex items-center gap-2">
                    Join SGIPC Now
                    <ChevronRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              )}
              <Link 
                to="/contests" 
                className="px-10 py-4 bg-white dark:bg-dark-800 border-2 border-primary-600 dark:border-primary-500 text-primary-600 dark:text-primary-400 font-bold text-lg rounded-xl hover:bg-primary-50 dark:hover:bg-dark-700 transition-all duration-300 shadow-lg hover:scale-105"
              >
                Explore Contests
              </Link>
            </div>

            {/* Quick Stats - Enhanced */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {statHighlights.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div 
                    key={index} 
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity"></div>
                    <div className="relative card text-center p-6 hover:scale-110 hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-primary-300 dark:hover:border-primary-700">
                      <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${stat.color} mb-4 shadow-lg`}>
                        <Icon className="h-10 w-10 text-white" />
                      </div>
                      <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-light-900 to-light-700 dark:from-white dark:to-dark-200 mb-2">
                        {stat.value}
                      </div>
                      <div className="text-sm font-semibold text-light-600 dark:text-dark-400 uppercase tracking-wide">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Enhanced */}
      <section className="py-24 relative bg-white dark:bg-dark-950">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-50/30 to-transparent dark:via-primary-950/10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-block px-5 py-2 rounded-full bg-gradient-to-r from-primary-100 to-purple-100 dark:from-primary-900/30 dark:to-purple-900/30 text-primary-700 dark:text-primary-300 font-bold text-sm mb-6 shadow-md">
              WHY CHOOSE US
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6">
              Why Choose <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-purple-600">SGIPC?</span>
            </h2>
            <p className="text-xl text-light-600 dark:text-dark-400 max-w-3xl mx-auto">
              We provide everything you need to excel in competitive programming and software development with world-class resources and community support.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="group relative"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 rounded-3xl transition-all duration-500 blur-xl`}></div>
                  <div className="relative card p-8 hover:scale-105 hover:shadow-2xl transition-all duration-500 cursor-pointer border-2 border-transparent hover:border-primary-200 dark:hover:border-primary-800">
                    <div className={`inline-flex p-5 rounded-2xl bg-gradient-to-br ${feature.color} mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                      <Icon className="h-12 w-12 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-4 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-light-600 dark:text-dark-400 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Achievements Section - Premium Design */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-dark-950 dark:via-amber-950/20 dark:to-dark-950">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-yellow-400/30 to-orange-500/30 dark:from-yellow-600/20 dark:to-orange-700/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-amber-400/30 to-yellow-500/30 dark:from-amber-600/20 dark:to-yellow-700/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-6 mb-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-sm font-bold mb-6 shadow-xl">
                <Award className="h-6 w-6 mr-2 animate-bounce" /> 
                OUR ACHIEVEMENTS
              </div>
              <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
                Celebrating <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-600 to-yellow-600">Milestones</span>
              </h2>
              <p className="text-xl text-light-600 dark:text-dark-300 leading-relaxed">
                A showcase of our proudest moments, competitions won, and milestones reached. Every achievement tells a story of dedication and excellence.
              </p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="px-8 py-4 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white font-bold rounded-xl shadow-2xl hover:scale-105 transition-all duration-300">
                <span className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Manage Content
                </span>
              </Link>
            )}
          </div>

          {loadingAchievements ? (
            <div className="text-center py-24">
              <div className="inline-block h-20 w-20 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-8 text-light-600 dark:text-dark-400 text-xl font-semibold">Loading achievements...</p>
            </div>
          ) : achievements.length === 0 ? (
            <div className="card text-center py-20 backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-amber-200 dark:border-amber-800">
              <Award className="h-24 w-24 text-amber-400 mx-auto mb-8" />
              <h3 className="text-3xl font-bold text-light-900 dark:text-white mb-4">No achievements yet</h3>
              <p className="text-lg text-light-600 dark:text-dark-400">Stay tuned for our upcoming milestones and victories.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-8 mb-12">
                {currentAchievements.map((item) => (
                  <div 
                    key={item._id}
                    onClick={() => setSelectedAchievement(item)}
                    className="group relative overflow-hidden rounded-3xl cursor-pointer transform transition-all duration-700 hover:scale-105 hover:shadow-2xl"
                  >
                    {/* Image Container */}
                    <div className="aspect-[4/3] overflow-hidden bg-dark-900">
                      <img 
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transform group-hover:scale-125 transition-transform duration-1000"
                      />
                    </div>
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500"></div>
                    
                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-8">
                      {item.achievedAt && (
                        <div className="flex items-center gap-2 text-amber-300 text-sm font-bold mb-4 bg-black/40 backdrop-blur-sm rounded-full px-4 py-2 w-fit">
                          <Calendar className="h-5 w-5" />
                          {new Date(item.achievedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                      )}
                      <h3 className="text-3xl font-extrabold text-white leading-tight mb-3 line-clamp-2 drop-shadow-lg">
                        {item.title}
                      </h3>
                      <p className="text-sm text-amber-100/90 line-clamp-2 leading-relaxed mb-4">
                        {item.description}
                      </p>
                      <div className="flex items-center text-amber-300 text-sm font-bold group-hover:gap-2 transition-all">
                        <span className="bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">View Full Story</span>
                        <ChevronRight className="h-5 w-5 transform group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Carousel Navigation */}
              {achievementPages > 1 && (
                <div className="flex items-center justify-center gap-6">
                  <button
                    onClick={() => setAchievementPage(Math.max(0, achievementPage - 1))}
                    disabled={achievementPage === 0}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-amber-500 text-amber-600 dark:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-amber-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
                  >
                    <ChevronLeft className="h-7 w-7" />
                  </button>
                  
                  <div className="flex items-center gap-3">
                    {Array.from({ length: achievementPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setAchievementPage(i)}
                        className={`rounded-full transition-all duration-500 ${
                          i === achievementPage 
                            ? 'w-12 h-4 bg-gradient-to-r from-amber-500 to-yellow-500 shadow-lg' 
                            : 'w-4 h-4 bg-light-300 dark:bg-dark-700 hover:bg-amber-300 dark:hover:bg-amber-700 hover:scale-125'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setAchievementPage(Math.min(achievementPages - 1, achievementPage + 1))}
                    disabled={achievementPage === achievementPages - 1}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-amber-500 text-amber-600 dark:text-amber-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-amber-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
                  >
                    <ChevronRight className="h-7 w-7" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Alumni Section - Premium Design */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-dark-950 dark:via-indigo-950/20 dark:to-dark-950">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/30 to-purple-500/30 dark:from-indigo-600/20 dark:to-purple-700/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-purple-400/30 to-pink-500/30 dark:from-purple-600/20 dark:to-pink-700/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-6 mb-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold mb-6 shadow-xl">
                <Users className="h-6 w-6 mr-2 animate-bounce" /> 
                OUR ALUMNI
              </div>
              <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
                Voices of <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Experience</span>
              </h2>
              <p className="text-xl text-light-600 dark:text-dark-300 leading-relaxed">
                Hear from those who built the foundation and continue to inspire the community. Their journeys light the way for future generations.
              </p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-2xl hover:scale-105 transition-all duration-300">
                <span className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Manage Content
                </span>
              </Link>
            )}
          </div>

          {loadingAlumni ? (
            <div className="text-center py-24">
              <div className="inline-block h-20 w-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-8 text-light-600 dark:text-dark-400 text-xl font-semibold">Loading alumni...</p>
            </div>
          ) : alumni.length === 0 ? (
            <div className="card text-center py-20 backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-indigo-200 dark:border-indigo-800">
              <Users className="h-24 w-24 text-indigo-400 mx-auto mb-8" />
              <h3 className="text-3xl font-bold text-light-900 dark:text-white mb-4">No alumni added yet</h3>
              <p className="text-lg text-light-600 dark:text-dark-400">Add alumni stories to inspire current members.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-8 mb-12">
                {currentAlumni.map((member) => (
                  <div 
                    key={member._id}
                    onClick={() => setSelectedAlumni(member)}
                    className="group relative overflow-hidden rounded-3xl backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-indigo-200 dark:border-indigo-900/50 p-10 cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-700"
                  >
                    {/* Animated Glow Effect */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                    
                    <div className="relative">
                      {/* Profile Photo */}
                      <div className="flex justify-center mb-8">
                        <div className="relative group/photo">
                          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-md group-hover/photo:blur-lg transition-all"></div>
                          <div className="relative h-40 w-40 rounded-full overflow-hidden border-4 border-white dark:border-dark-700 shadow-2xl transform group-hover:scale-110 transition-transform duration-500">
                            <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
                          </div>
                          {member.graduationYear && (
                            <div className="absolute -bottom-3 -right-3 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold shadow-xl animate-pulse">
                              <span className="flex items-center gap-1">
                                <GraduationCap className="h-4 w-4" />
                                {member.graduationYear}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Info */}
                      <div className="text-center mb-6">
                        <h3 className="text-2xl font-extrabold text-light-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {member.name}
                        </h3>
                        <p className="text-indigo-600 dark:text-indigo-400 font-bold text-lg mb-3">
                          {member.role || 'Alumni'}
                        </p>
                        {member.address && (
                          <p className="text-sm text-light-600 dark:text-dark-400 flex items-center justify-center gap-2">
                            <MapPin className="h-4 w-4 text-indigo-500" />
                            <span className="font-medium">{member.address}</span>
                          </p>
                        )}
                      </div>
                      
                      {/* Quote */}
                      {member.quote && (
                        <div className="relative bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 p-6 rounded-2xl border-l-4 border-indigo-500">
                          <Quote className="h-10 w-10 text-indigo-300 dark:text-indigo-700 opacity-50 mb-3" />
                          <p className="text-sm text-light-700 dark:text-dark-200 leading-relaxed italic line-clamp-3 font-medium">
                            "{member.quote}"
                          </p>
                        </div>
                      )}
                      
                      {/* Read More Button */}
                      <div className="mt-8 text-center">
                        <span className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-bold group-hover:gap-3 transition-all bg-indigo-100 dark:bg-indigo-900/30 px-6 py-3 rounded-full">
                          Read Full Story
                          <ChevronRight className="h-5 w-5 transform group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Carousel Navigation */}
              {alumniPages > 1 && (
                <div className="flex items-center justify-center gap-6">
                  <button
                    onClick={() => setAlumniPage(Math.max(0, alumniPage - 1))}
                    disabled={alumniPage === 0}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-indigo-500 text-indigo-600 dark:text-indigo-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-indigo-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
                  >
                    <ChevronLeft className="h-7 w-7" />
                  </button>
                  
                  <div className="flex items-center gap-3">
                    {Array.from({ length: alumniPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setAlumniPage(i)}
                        className={`rounded-full transition-all duration-500 ${
                          i === alumniPage 
                            ? 'w-12 h-4 bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg' 
                            : 'w-4 h-4 bg-light-300 dark:bg-dark-700 hover:bg-indigo-300 dark:hover:bg-indigo-700 hover:scale-125'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setAlumniPage(Math.min(alumniPages - 1, alumniPage + 1))}
                    disabled={alumniPage === alumniPages - 1}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-indigo-500 text-indigo-600 dark:text-indigo-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-indigo-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
                  >
                    <ChevronRight className="h-7 w-7" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Contests Section - Enhanced */}
      <section className="py-24 relative bg-gradient-to-br from-light-50 to-primary-50/30 dark:from-dark-950 dark:to-primary-950/10">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-400/10 dark:bg-yellow-600/5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex p-6 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 shadow-2xl mb-8">
              <Trophy className="h-20 w-20 text-white animate-bounce" />
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6">
              Programming <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-600 to-orange-600">Contests</span>
            </h2>
            <p className="text-xl text-light-600 dark:text-dark-400 mb-10 leading-relaxed">
              Participate in exciting programming contests from leading platforms like Codeforces and CodeChef. 
              Track live contests, upcoming challenges, and recent competitions all in one place.
            </p>
            <Link to="/contests" className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-xl rounded-xl shadow-2xl hover:scale-105 transition-all duration-300">
              Explore All Contests
              <ChevronRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Blogs - Enhanced */}
      <section className="py-24 bg-white dark:bg-dark-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <div className="inline-block px-5 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300 font-bold text-sm mb-4">
                KNOWLEDGE SHARING
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold text-light-900 dark:text-white mb-3">
                Recent <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">Blogs</span>
              </h2>
              <p className="text-lg text-light-600 dark:text-dark-400">Learn from the community's knowledge and experiences</p>
            </div>
            <Link to="/blogs" className="hidden md:flex items-center gap-2 px-6 py-3 border-2 border-purple-600 dark:border-purple-500 text-purple-600 dark:text-purple-400 font-bold rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-all hover:scale-105">
              View All
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {loadingBlogs ? (
            <div className="text-center py-16">
              <div className="inline-block h-16 w-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-6 text-light-600 dark:text-dark-400 text-lg font-semibold">Loading blogs...</p>
            </div>
          ) : recentBlogs.length === 0 ? (
            <div className="card text-center py-16 border-2 border-purple-200 dark:border-purple-800">
              <BookOpen className="h-20 w-20 text-purple-400 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-3">No blogs yet</h3>
              <p className="text-light-600 dark:text-dark-400 mb-8">
                Be the first to share your knowledge!
              </p>
              <Link to="/blogs" className="btn-primary inline-block">
                Create a Blog
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentBlogs.map((blog) => (
                <Link 
                  key={blog._id} 
                  to="/blogs"
                  className="group card hover:scale-105 hover:shadow-2xl transition-all duration-500 cursor-pointer border-2 border-transparent hover:border-purple-300 dark:hover:border-purple-700"
                >
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="relative h-14 w-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                      {blog.author?.name?.charAt(0) || 'U'}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 opacity-0 group-hover:opacity-50 blur-xl transition-opacity"></div>
                    </div>
                    <div>
                      <p className="text-base font-bold text-light-900 dark:text-white">
                        {blog.author?.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-light-500 dark:text-dark-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-light-900 dark:text-white mb-4 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
                    {blog.title}
                  </h3>

                  <div className="flex items-center justify-between text-sm text-light-600 dark:text-dark-400 pt-5 border-t-2 border-light-200 dark:border-dark-800">
                    <div className="flex items-center space-x-5">
                      <span className="flex items-center gap-1 font-semibold">
                        <Heart className="h-5 w-5 text-red-500" />
                        {blog.likesCount || 0}
                      </span>
                      <span className="flex items-center gap-1 font-semibold">
                        <MessageCircle className="h-5 w-5 text-blue-500" />
                        {blog.commentsCount || 0}
                      </span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-purple-600 group-hover:translate-x-2 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          )}

          <Link to="/blogs" className="md:hidden btn-outline w-full mt-8 flex items-center justify-center gap-2 py-4 text-lg font-bold">
            View All Blogs
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Call to Action - Enhanced */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-primary-900 via-purple-900 to-pink-900 dark:from-primary-950 dark:via-purple-950 dark:to-pink-950">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
        </div>
        <div className="absolute inset-0 grid-background opacity-10"></div>
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex p-6 rounded-full bg-white/10 backdrop-blur-sm mb-8">
            <Star className="h-20 w-20 text-yellow-400 animate-pulse" />
          </div>
          <h2 className="text-5xl md:text-6xl font-extrabold text-white mb-8">
            Ready to Start Your Journey?
          </h2>
          <p className="text-2xl text-white/90 mb-12 leading-relaxed">
            {isAuthenticated 
              ? 'Explore contests, share knowledge, and connect with fellow programmers in our vibrant community.'
              : 'Join SGIPC today and become part of a thriving community of passionate programmers and innovators.'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            {!isAuthenticated && (
              <button 
                onClick={() => setShowAuthModal(true)}
                className="px-12 py-5 bg-white hover:bg-gray-100 text-primary-900 font-bold text-xl rounded-xl shadow-2xl hover:scale-105 transition-all duration-300"
              >
                Register Now
              </button>
            )}
            <Link to="/blogs" className="px-12 py-5 bg-transparent border-3 border-white text-white font-bold text-xl rounded-xl hover:bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-105">
              {isAuthenticated ? 'Explore Blogs' : 'Learn More'}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer - Enhanced */}
      <footer className="bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950 border-t-2 border-primary-900/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-r from-primary-600 to-purple-600">
                  <Code2 className="h-10 w-10 text-white" />
                </div>
                <span className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400">SGIPC</span>
              </div>
              <p className="text-dark-400 text-base leading-relaxed">
                Building the next generation of problem solvers and innovators through competitive programming and collaboration.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-extrabold text-xl mb-6">Quick Links</h4>
              <ul className="space-y-3 text-dark-400">
                <li><Link to="/about" className="hover:text-primary-400 transition-colors text-base font-medium flex items-center gap-2"><ChevronRight className="h-4 w-4" /> About Us</Link></li>
                <li><Link to="/contests" className="hover:text-primary-400 transition-colors text-base font-medium flex items-center gap-2"><ChevronRight className="h-4 w-4" /> Contests</Link></li>
                <li><Link to="/blogs" className="hover:text-primary-400 transition-colors text-base font-medium flex items-center gap-2"><ChevronRight className="h-4 w-4" /> Blogs</Link></li>
                <li><Link to="/resources" className="hover:text-primary-400 transition-colors text-base font-medium flex items-center gap-2"><ChevronRight className="h-4 w-4" /> Resources</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-extrabold text-xl mb-6">Get in Touch</h4>
              <ul className="space-y-3 text-dark-400">
                <li className="flex items-start gap-2 text-base">
                  <span className="font-bold text-primary-400">Email:</span> sgipc@kuet.edu.bd
                </li>
                <li className="flex items-start gap-2 text-base">
                  <span className="font-bold text-primary-400">Phone:</span> +8801306484270
                </li>
                <li className="flex items-start gap-2 text-base">
                  <span className="font-bold text-primary-400">Location:</span> KUET Campus, Khulna
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t-2 border-dark-800 pt-8 text-center">
            <p className="text-dark-400 text-base font-medium mb-3">
              &copy; 2025 SGIPC - Programming Club. All rights reserved.
            </p>
            <p className="text-dark-500 flex items-center justify-center gap-2">
              Made with <Heart className="h-5 w-5 text-red-500 animate-pulse" /> by <span className="font-bold text-primary-400">SGIPC Team</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />

      {/* Achievement Modal - Ultra Premium */}
      {selectedAchievement && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn" 
          onClick={() => setSelectedAchievement(null)}
        >
          <div 
            className="relative bg-white dark:bg-dark-800 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto animate-slideUp" 
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedAchievement(null)}
              className="absolute top-6 right-6 z-10 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all hover:scale-110 shadow-xl"
            >
              <X className="h-7 w-7" />
            </button>
            
            <div className="relative aspect-[16/9] overflow-hidden rounded-t-3xl">
              <img 
                src={selectedAchievement.imageUrl} 
                alt={selectedAchievement.title} 
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            </div>
            
            <div className="p-10">
              {selectedAchievement.achievedAt && (
                <div className="inline-flex items-center gap-3 text-amber-600 dark:text-amber-400 text-base font-bold mb-6 bg-amber-100 dark:bg-amber-900/30 px-6 py-3 rounded-full">
                  <Calendar className="h-6 w-6" />
                  {new Date(selectedAchievement.achievedAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              )}
              
              <h2 className="text-5xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
                {selectedAchievement.title}
              </h2>
              
              <p className="text-xl text-light-700 dark:text-dark-200 leading-relaxed mb-8">
                {selectedAchievement.description}
              </p>
              
              {selectedAchievement.tags && selectedAchievement.tags.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {selectedAchievement.tags.map((tag, i) => (
                    <span 
                      key={i} 
                      className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/30 dark:to-yellow-900/30 text-amber-700 dark:text-amber-300 text-base font-bold border-2 border-amber-300 dark:border-amber-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Alumni Modal - Ultra Premium */}
      {selectedAlumni && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn" 
          onClick={() => setSelectedAlumni(null)}
        >
          <div 
            className="relative bg-white dark:bg-dark-800 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slideUp" 
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedAlumni(null)}
              className="absolute top-6 right-6 z-10 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all hover:scale-110 shadow-xl"
            >
              <X className="h-7 w-7" />
            </button>
            
            <div className="p-10">
              <div className="flex items-start gap-8 mb-10">
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur-xl"></div>
                  <div className="relative h-40 w-40 rounded-2xl overflow-hidden border-4 border-white dark:border-dark-700 shadow-2xl">
                    <img 
                      src={selectedAlumni.photoUrl} 
                      alt={selectedAlumni.name} 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  {selectedAlumni.graduationYear && (
                    <div className="absolute -bottom-4 -right-4 px-5 py-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-base font-bold shadow-xl flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      {selectedAlumni.graduationYear}
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h2 className="text-4xl font-extrabold text-light-900 dark:text-white mb-3">
                    {selectedAlumni.name}
                  </h2>
                  <p className="text-2xl text-indigo-600 dark:text-indigo-400 font-bold mb-4">
                    {selectedAlumni.role || 'Alumni'}
                  </p>
                  {selectedAlumni.address && (
                    <p className="text-lg text-light-600 dark:text-dark-400 flex items-center gap-2">
                      <MapPin className="h-6 w-6 text-indigo-500" />
                      <span className="font-medium">{selectedAlumni.address}</span>
                    </p>
                  )}
                </div>
              </div>
              
              {selectedAlumni.quote && (
                <div className="relative p-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-2xl border-l-4 border-indigo-500 shadow-lg">
                  <Quote className="h-12 w-12 text-indigo-300 dark:text-indigo-700 opacity-50 mb-4" />
                  <p className="text-xl text-light-700 dark:text-dark-200 leading-relaxed italic font-medium">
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
