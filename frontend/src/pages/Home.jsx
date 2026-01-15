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
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [typedText, setTypedText] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Preserve scroll position on refresh with smooth transition
  useEffect(() => {
    // Restore scroll position after page loads
    const savedPosition = sessionStorage.getItem('scrollPosition');
    
    if (savedPosition) {
      const scrollPosition = parseInt(savedPosition, 10);
      
      // Wait for initial render, then scroll smoothly
      requestAnimationFrame(() => {
        window.scrollTo({
          top: scrollPosition,
          behavior: 'smooth'
        });
      });
      
      sessionStorage.removeItem('scrollPosition');
    }

    // Save scroll position before unload
    const handleBeforeUnload = () => {
      sessionStorage.setItem('scrollPosition', window.scrollY.toString());
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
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

  // Scroll progress bar for home page
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, percent)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress);
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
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

  // Calculate gradient color based on scroll progress
  const getScrollGradient = () => {
    if (scrollProgress < 25) {
      // Hero section: blue → indigo → purple
      return 'from-blue-500 via-indigo-500 to-purple-600';
    } else if (scrollProgress < 40) {
      // Features section: purple → indigo → blue
      return 'from-purple-500 via-indigo-500 to-blue-500';
    } else if (scrollProgress < 55) {
      // Achievements section: cyan → teal → emerald
      return 'from-cyan-500 via-teal-500 to-emerald-500';
    } else if (scrollProgress < 70) {
      // Alumni section: emerald → green → lime
      return 'from-emerald-500 via-green-500 to-lime-500';
    } else if (scrollProgress < 85) {
      // Mission section: yellow → amber → orange
      return 'from-yellow-500 via-amber-500 to-orange-500';
    } else {
      // Blogs section: purple → pink → red
      return 'from-purple-500 via-pink-500 to-red-500';
    }
  };

  return (
    <div className="min-h-screen">
      {/* Scroll progress line under navbar */}
      <div className="fixed top-16 left-0 right-0 z-40 pointer-events-none">
        <div className="h-1 bg-light-200/60 dark:bg-dark-800/70 backdrop-blur-sm">
          <div
            className={`h-full bg-gradient-to-r ${getScrollGradient()} transition-all duration-300 ease-out`}
            style={{ width: `${scrollProgress}%` }}
          ></div>
        </div>
      </div>

      {/* Hero Section - Enhanced */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50/50 to-purple-50/30 dark:from-dark-950 dark:via-blue-950/20 dark:to-indigo-950/10">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 grid-background opacity-20 dark:opacity-10"></div>
        
        {/* Gradient Overlays - Enhanced */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-[700px] h-[700px] bg-gradient-to-br from-blue-400/20 to-indigo-500/20 dark:from-blue-600/10 dark:to-indigo-700/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[700px] h-[700px] bg-gradient-to-br from-indigo-400/20 to-purple-500/20 dark:from-indigo-600/10 dark:to-purple-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-purple-400/10 to-blue-500/10 dark:from-purple-600/5 dark:to-blue-700/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '3s' }}></div>
        </div>
        
        {/* Floating Elements - Enhanced */}
        <div className="absolute top-32 left-10 text-blue-500 dark:text-blue-400 opacity-10 animate-float">
          <Code2 className="h-20 w-20" />
        </div>
        <div className="absolute top-48 right-20 text-indigo-500 dark:text-indigo-400 opacity-10 animate-float" style={{ animationDelay: '1s' }}>
          <Trophy className="h-24 w-24" />
        </div>
        <div className="absolute bottom-40 left-1/3 text-purple-500 dark:text-purple-400 opacity-10 animate-float" style={{ animationDelay: '2s' }}>
          <Rocket className="h-16 w-16" />
        </div>

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-5xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-blue-500/20 dark:via-indigo-500/20 dark:to-purple-500/20 backdrop-blur-xl border-2 border-blue-300/30 dark:border-indigo-600/30 rounded-full mb-8 shadow-2xl">
              <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-pulse" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 dark:from-blue-300 dark:via-indigo-300 dark:to-purple-300 font-bold tracking-wide text-sm uppercase">Welcome to SGIPC</span>
              <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400 animate-pulse" />
            </div>
            
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-extrabold mb-8 leading-tight">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 drop-shadow-2xl">
                SGIPC
              </span>
            </h1>
            
            <div className="mb-8 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 blur-2xl"></div>
              <p className="relative text-2xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 dark:from-blue-300 dark:via-indigo-300 dark:to-purple-300 font-mono font-bold tracking-wider">
                {typedText}
                <span className="animate-pulse text-indigo-600 dark:text-indigo-400">|</span>
              </p>
            </div>
            
            <p className="text-xl md:text-2xl text-light-600 dark:text-dark-300 max-w-4xl mx-auto mb-12 leading-relaxed font-medium">
              Empowering <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 font-bold">programmers</span> to excel in competitive coding, collaborate on innovative projects, and push the boundaries of <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 font-bold">problem-solving</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-16">
              {!isAuthenticated && (
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="group relative px-12 py-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-bold text-lg rounded-2xl shadow-2xl hover:shadow-indigo-500/50 transition-all duration-300 hover:scale-105 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity"></div>
                  <span className="relative flex items-center gap-2">
                    <Rocket className="h-6 w-6" />
                    Join SGIPC Now
                    <ChevronRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              )}
              <Link 
                to="/contests" 
                className="px-12 py-5 bg-white dark:bg-dark-800 backdrop-blur-xl border-3 border-indigo-600 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold text-lg rounded-2xl hover:bg-indigo-50 dark:hover:bg-dark-700 transition-all duration-300 shadow-xl hover:scale-105 hover:shadow-indigo-500/30"
              >
                <span className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Explore Contests
                </span>
              </Link>
            </div>

            {/* Quick Stats - Premium */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {statHighlights.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div 
                    key={index} 
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-indigo-400/10 to-purple-400/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                    <div className="relative backdrop-blur-xl bg-white/80 dark:bg-dark-800/80 text-center p-8 rounded-3xl hover:scale-110 hover:shadow-2xl transition-all duration-500 border-2 border-blue-200/50 dark:border-indigo-800/50 hover:border-indigo-400 dark:hover:border-indigo-600">
                      <div className={`inline-flex p-5 rounded-2xl bg-gradient-to-br ${stat.color} mb-4 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                        <Icon className="h-12 w-12 text-white" />
                      </div>
                      <div className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 mb-3">
                        {stat.value}
                      </div>
                      <div className="text-sm font-bold text-light-600 dark:text-dark-300 uppercase tracking-wider">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Premium */}
      <section className="py-32 relative overflow-hidden bg-gradient-to-b from-purple-50/30 via-indigo-50/40 to-blue-50/30 dark:from-indigo-950/10 dark:via-blue-950/15 dark:to-cyan-950/10">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-purple-400/15 to-indigo-500/15 dark:from-purple-600/8 dark:to-indigo-700/8 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/15 to-blue-500/15 dark:from-indigo-600/8 dark:to-blue-700/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 dark:from-purple-500/20 dark:via-indigo-500/20 dark:to-blue-500/20 backdrop-blur-xl border-2 border-indigo-300/30 dark:border-indigo-600/30 font-bold text-sm mb-6 shadow-xl">
              <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mr-2 animate-pulse" />
              <span className="text-purple-700 dark:text-purple-300">WHY CHOOSE US</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-extrabold text-light-900 dark:text-white mb-8 leading-tight">
              Why Choose <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 dark:from-purple-400 dark:via-indigo-400 dark:to-blue-400">SGIPC?</span>
            </h2>
            <p className="text-xl md:text-2xl text-light-600 dark:text-dark-300 leading-relaxed">
              We provide everything you need to excel in competitive programming and software development with <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400">world-class resources</span> and community support.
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
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-20 rounded-3xl transition-all duration-500 blur-2xl`}></div>
                  <div className="relative backdrop-blur-xl bg-white/90 dark:bg-dark-800/90 p-8 rounded-3xl hover:scale-105 hover:shadow-2xl transition-all duration-500 cursor-pointer border-2 border-indigo-200/50 dark:border-indigo-800/50 hover:border-indigo-400 dark:hover:border-indigo-600 h-full flex flex-col">
                    <div className={`inline-flex p-5 rounded-2xl bg-gradient-to-br ${feature.color} mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 self-start`}>
                      <Icon className="h-12 w-12 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r from-indigo-600 to-blue-600 dark:group-hover:from-indigo-400 dark:group-hover:to-blue-400 transition-all">
                      {feature.title}
                    </h3>
                    <p className="text-light-600 dark:text-dark-300 leading-relaxed font-medium flex-grow">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Achievements Section - Premium Design */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-blue-50/40 via-cyan-50/50 to-teal-50/40 dark:from-cyan-950/10 dark:via-teal-950/15 dark:to-emerald-950/10">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-cyan-400/20 to-teal-500/20 dark:from-cyan-600/10 dark:to-teal-700/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-teal-400/20 to-emerald-500/20 dark:from-teal-600/10 dark:to-emerald-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-6 mb-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 text-white text-sm font-bold mb-6 shadow-xl">
                <Award className="h-6 w-6 mr-2 animate-bounce" /> 
                OUR ACHIEVEMENTS
              </div>
              <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
                Celebrating <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-teal-600">Milestones</span>
              </h2>
              <p className="text-xl text-light-600 dark:text-dark-300 leading-relaxed">
                A showcase of our proudest moments, competitions won, and milestones reached. Every achievement tells a story of dedication and excellence.
              </p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white font-bold rounded-xl shadow-2xl hover:scale-105 transition-all duration-300">
                <span className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Manage Content
                </span>
              </Link>
            )}
          </div>

          {loadingAchievements ? (
            <LoadingSpinner size="large" message="Loading achievements..." />
          ) : achievements.length === 0 ? (
            <div className="card text-center py-20 backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-amber-200 dark:border-amber-800">
              <Award className="h-24 w-24 text-amber-400 mx-auto mb-8" />
              <h3 className="text-3xl font-bold text-light-900 dark:text-white mb-4">No achievements yet</h3>
              <p className="text-lg text-light-600 dark:text-dark-400">Stay tuned for our upcoming milestones and victories.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-8 mb-12 transition-all duration-500 ease-in-out">
                {currentAchievements.map((item) => (
                  <div 
                    key={item._id}
                    onClick={() => setSelectedAchievement(item)}
                    className="group relative overflow-hidden rounded-3xl cursor-pointer transform transition-all duration-700 hover:scale-[1.02] hover:shadow-2xl animate-fadeIn"
                  >
                    {/* Image Container */}
                    <div className="aspect-[4/3] overflow-hidden bg-dark-900">
                      <img 
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transform group-hover:scale-125 transition-transform duration-1000"
                      />
                    </div>
                    
                    {/* Gradient Overlay - Lighter for better photo visibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent group-hover:from-black/80 group-hover:via-black/40 transition-all duration-500"></div>
                    
                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-6">
                      {item.achievedAt && (
                        <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold mb-3 bg-black/60 backdrop-blur-md rounded-full px-3 py-1.5 w-fit shadow-lg">
                          <Calendar className="h-4 w-4" />
                          {new Date(item.achievedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
                        </div>
                      )}
                      <h3 className="text-2xl font-extrabold text-white leading-tight mb-2 line-clamp-2 drop-shadow-2xl">
                        {item.title}
                      </h3>
                      <p className="text-sm text-white/95 line-clamp-1 leading-relaxed mb-4 drop-shadow-lg">
                        {item.description}
                      </p>
                      <div className="flex items-center text-cyan-300 text-sm font-bold group-hover:gap-2 transition-all">
                        <span className="bg-cyan-600/80 backdrop-blur-md px-4 py-2 rounded-full shadow-lg">View Details</span>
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
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-cyan-500 text-cyan-600 dark:text-cyan-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-cyan-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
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
                            ? 'w-12 h-4 bg-gradient-to-r from-cyan-500 to-teal-500 shadow-lg' 
                            : 'w-4 h-4 bg-light-300 dark:bg-dark-700 hover:bg-cyan-300 dark:hover:bg-cyan-700 hover:scale-125'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setAchievementPage(Math.min(achievementPages - 1, achievementPage + 1))}
                    disabled={achievementPage === achievementPages - 1}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-cyan-500 text-cyan-600 dark:text-cyan-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-cyan-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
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
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-teal-50/40 via-emerald-50/50 to-green-50/40 dark:from-emerald-950/10 dark:via-green-950/15 dark:to-lime-950/10">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-emerald-400/20 to-green-500/20 dark:from-emerald-600/10 dark:to-green-700/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-green-400/20 to-lime-500/20 dark:from-green-600/10 dark:to-lime-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap gap-6 mb-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 text-white text-sm font-bold mb-6 shadow-xl">
                <Users className="h-6 w-6 mr-2 animate-bounce" /> 
                OUR ALUMNI
              </div>
              <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
                Voices of <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-green-600">Experience</span>
              </h2>
              <p className="text-xl text-light-600 dark:text-dark-300 leading-relaxed">
                Hear from those who built the foundation and continue to inspire the community. Their journeys light the way for future generations.
              </p>
            </div>
            {isAdmin && (
              <Link to="/admin/home-content" className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold rounded-xl shadow-2xl hover:scale-105 transition-all duration-300">
                <span className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Manage Content
                </span>
              </Link>
            )}
          </div>

          {loadingAlumni ? (
            <LoadingSpinner size="large" message="Loading alumni stories..." />
          ) : alumni.length === 0 ? (
            <div className="card text-center py-20 backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-emerald-200 dark:border-emerald-800">
              <Users className="h-24 w-24 text-emerald-400 mx-auto mb-8" />
              <h3 className="text-3xl font-bold text-light-900 dark:text-white mb-4">No alumni added yet</h3>
              <p className="text-lg text-light-600 dark:text-dark-400">Add alumni stories to inspire current members.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-8 mb-12 transition-all duration-500 ease-in-out">
                {currentAlumni.map((member) => (
                  <div 
                    key={member._id}
                    onClick={() => setSelectedAlumni(member)}
                    className="group relative overflow-hidden rounded-3xl backdrop-blur-sm bg-white/90 dark:bg-dark-800/90 border-2 border-emerald-200 dark:border-emerald-900/50 p-7 cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-700 animate-fadeIn"
                  >
                    {/* Animated Glow Effect */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                    
                    <div className="relative">
                      {/* Profile Photo - Reduced size */}
                      <div className="flex justify-center mb-6">
                        <div className="relative group/photo">
                          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full blur-md group-hover/photo:blur-lg transition-all"></div>
                          <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-white dark:border-dark-700 shadow-2xl transform group-hover:scale-110 transition-transform duration-500">
                            <img src={member.photoUrl} alt={member.name} className="h-full w-full object-cover" />
                          </div>
                          {member.graduationYear && (
                            <div className="absolute -bottom-2 -right-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 text-white text-xs font-bold shadow-xl animate-pulse">
                              <span className="flex items-center gap-1">
                                <GraduationCap className="h-3.5 w-3.5" />
                                {member.graduationYear}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Info - Reduced spacing */}
                      <div className="text-center mb-4">
                        <h3 className="text-xl font-extrabold text-light-900 dark:text-white mb-1.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {member.name}
                        </h3>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-base mb-2">
                          {member.role || 'Alumni'}
                        </p>
                        {member.address && (
                          <p className="text-xs text-light-600 dark:text-dark-400 flex items-center justify-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                            <span className="font-medium">{member.address}</span>
                          </p>
                        )}
                      </div>
                      
                      {/* Quote - More compact */}
                      {member.quote && (
                        <div className="relative bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 p-4 rounded-xl border-l-4 border-emerald-500">
                          <Quote className="h-8 w-8 text-emerald-300 dark:text-emerald-700 opacity-50 mb-2" />
                          <p className="text-xs text-light-700 dark:text-dark-200 leading-relaxed italic line-clamp-3 font-medium">
                            "{member.quote}"
                          </p>
                        </div>
                      )}
                      
                      {/* Read More Button */}
                      <div className="mt-8 text-center">
                        <span className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-bold group-hover:gap-3 transition-all bg-emerald-100 dark:bg-emerald-900/30 px-6 py-3 rounded-full">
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
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-emerald-500 text-emerald-600 dark:text-emerald-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-emerald-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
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
                            ? 'w-12 h-4 bg-gradient-to-r from-emerald-500 to-green-500 shadow-lg' 
                            : 'w-4 h-4 bg-light-300 dark:bg-dark-700 hover:bg-emerald-300 dark:hover:bg-emerald-700 hover:scale-125'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setAlumniPage(Math.min(alumniPages - 1, alumniPage + 1))}
                    disabled={alumniPage === alumniPages - 1}
                    className="group p-4 rounded-full bg-white dark:bg-dark-800 border-3 border-emerald-500 text-emerald-600 dark:text-emerald-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-emerald-50 dark:hover:bg-dark-700 hover:scale-110 transition-all shadow-2xl"
                  >
                    <ChevronRight className="h-7 w-7" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Our Goal Section - NEW */}
      <section className="py-24 relative bg-gradient-to-br from-green-50/40 via-lime-50/50 to-yellow-50/40 dark:from-lime-950/10 dark:via-yellow-950/15 dark:to-amber-950/10">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-lime-400/20 to-yellow-500/20 dark:from-lime-600/10 dark:to-yellow-700/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-yellow-400/20 to-amber-500/20 dark:from-yellow-600/10 dark:to-amber-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-5xl mx-auto mb-16">
            <div className="inline-flex items-center px-5 py-2.5 rounded-full bg-gradient-to-r from-lime-500 to-yellow-500 text-white text-sm font-bold mb-6 shadow-xl">
              <Target className="h-6 w-6 mr-2 animate-bounce" /> 
              OUR MISSION
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-6 leading-tight">
              Our <span className="bg-clip-text text-transparent bg-gradient-to-r from-lime-600 to-yellow-600">Goal</span>
            </h2>
            <p className="text-xl text-light-600 dark:text-dark-300 leading-relaxed">
              To cultivate a thriving community of passionate programmers who excel in competitive coding, 
              collaborate on innovative projects, and continuously push the boundaries of problem-solving.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-lime-400/10 to-yellow-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all"></div>
              <div className="relative card p-8 hover:scale-105 transition-all duration-500 border-2 border-transparent hover:border-lime-300 dark:hover:border-lime-700">
                <div className="inline-flex p-5 rounded-2xl bg-gradient-to-br from-lime-500 to-yellow-500 mb-6 shadow-xl">
                  <Trophy className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-4">Excel in Competitions</h3>
                <p className="text-light-600 dark:text-dark-400 leading-relaxed">
                  Train members to compete at national and international programming contests, achieving top ranks in platforms like Codeforces, CodeChef, and AtCoder.
                </p>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-amber-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all"></div>
              <div className="relative card p-8 hover:scale-105 transition-all duration-500 border-2 border-transparent hover:border-yellow-300 dark:hover:border-yellow-700">
                <div className="inline-flex p-5 rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-500 mb-6 shadow-xl">
                  <Users className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-4">Build Community</h3>
                <p className="text-light-600 dark:text-dark-400 leading-relaxed">
                  Foster a collaborative environment where members mentor each other, share knowledge, and grow together through team contests and workshops.
                </p>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 to-orange-500/10 rounded-3xl blur-xl group-hover:blur-2xl transition-all"></div>
              <div className="relative card p-8 hover:scale-105 transition-all duration-500 border-2 border-transparent hover:border-amber-300 dark:hover:border-amber-700">
                <div className="inline-flex p-5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 mb-6 shadow-xl">
                  <Rocket className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-light-900 dark:text-white mb-4">Innovate & Create</h3>
                <p className="text-light-600 dark:text-dark-400 leading-relaxed">
                  Encourage members to apply algorithmic thinking to real-world problems, develop innovative solutions, and contribute to open-source projects.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Blogs - Enhanced */}
      <section className="py-24 bg-gradient-to-b from-yellow-50/30 via-amber-50/40 to-orange-50/30 dark:from-amber-950/10 dark:via-orange-950/15 dark:to-red-950/10">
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
            <LoadingSpinner size="default" message="Loading latest blogs..." />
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

      {/* Call to Action - Enhanced (Only show when not authenticated) */}
      {!isAuthenticated && (
      <section className="py-24 relative overflow-hidden bg-gradient-to-br from-orange-50/50 via-red-50/60 to-pink-50/50 dark:from-red-950/15 dark:via-pink-950/20 dark:to-rose-950/15">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-red-400/20 to-pink-500/20 dark:from-red-600/10 dark:to-pink-700/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-pink-400/20 to-rose-500/20 dark:from-pink-600/10 dark:to-rose-700/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
        </div>
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex p-6 rounded-full bg-gradient-to-r from-red-500 to-pink-500 shadow-2xl mb-8">
            <Star className="h-20 w-20 text-white animate-pulse" />
          </div>
          <h2 className="text-5xl md:text-6xl font-extrabold text-light-900 dark:text-white mb-8">
            Ready to Start Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-pink-600">Journey</span>?
          </h2>
          <p className="text-2xl text-light-700 dark:text-dark-200 mb-12 leading-relaxed">
            Join SGIPC today and become part of a thriving community of passionate programmers and innovators.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button 
              onClick={() => setShowAuthModal(true)}
              className="px-12 py-5 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold text-xl rounded-xl shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Register Now
            </button>
            <Link to="/about" className="px-12 py-5 bg-white dark:bg-dark-800 border-3 border-red-600 dark:border-red-500 text-red-600 dark:text-red-400 font-bold text-xl rounded-xl hover:bg-red-50 dark:hover:bg-dark-700 transition-all duration-300 hover:scale-105">
              Learn More
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* Footer - Enhanced */}
      <footer className="bg-gradient-to-br from-rose-950/20 via-dark-900 to-dark-950 border-t-2 border-red-900/20 py-16">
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
              className="absolute top-6 right-6 z-10 p-3 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white transition-all hover:scale-110 shadow-xl"
            >
              <X className="h-7 w-7" />
            </button>
            
            <div className="relative aspect-[16/9] overflow-hidden rounded-t-3xl">
              <img 
                src={selectedAchievement.imageUrl} 
                alt={selectedAchievement.title} 
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-cyan-900/20 to-transparent"></div>
            </div>
            
            <div className="p-10">
              {selectedAchievement.achievedAt && (
                <div className="inline-flex items-center gap-3 text-cyan-700 dark:text-cyan-300 text-base font-bold mb-6 bg-cyan-100 dark:bg-cyan-900/30 px-6 py-3 rounded-full border-2 border-cyan-300 dark:border-cyan-700">
                  <Calendar className="h-6 w-6" />
                  {new Date(selectedAchievement.achievedAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
              )}
              
              <h2 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-teal-600 dark:from-cyan-400 dark:to-teal-400 mb-6 leading-tight">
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
                      className="px-5 py-2 rounded-full bg-gradient-to-r from-cyan-100 to-teal-100 dark:from-cyan-900/30 dark:to-teal-900/30 text-cyan-700 dark:text-cyan-300 text-base font-bold border-2 border-cyan-300 dark:border-cyan-700"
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
              className="absolute top-6 right-6 z-10 p-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white transition-all hover:scale-110 shadow-xl"
            >
              <X className="h-7 w-7" />
            </button>
            
            <div className="p-10">
              <div className="flex items-start gap-8 mb-10">
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl blur-xl"></div>
                  <div className="relative h-40 w-40 rounded-2xl overflow-hidden border-4 border-white dark:border-dark-700 shadow-2xl">
                    <img 
                      src={selectedAlumni.photoUrl} 
                      alt={selectedAlumni.name} 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  {selectedAlumni.graduationYear && (
                    <div className="absolute -bottom-4 -right-4 px-5 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 text-white text-base font-bold shadow-xl flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      {selectedAlumni.graduationYear}
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h2 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-400 dark:to-green-400 mb-3">
                    {selectedAlumni.name}
                  </h2>
                  <p className="text-2xl text-emerald-600 dark:text-emerald-400 font-bold mb-4">
                    {selectedAlumni.role || 'Alumni'}
                  </p>
                  {selectedAlumni.address && (
                    <p className="text-lg text-light-600 dark:text-dark-300 flex items-center gap-2">
                      <MapPin className="h-6 w-6 text-emerald-500" />
                      <span className="font-medium">{selectedAlumni.address}</span>
                    </p>
                  )}
                </div>
              </div>
              
              {selectedAlumni.quote && (
                <div className="relative p-8 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 rounded-2xl border-l-4 border-emerald-500 shadow-lg">
                  <Quote className="h-12 w-12 text-emerald-300 dark:text-emerald-700 opacity-50 mb-4" />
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
