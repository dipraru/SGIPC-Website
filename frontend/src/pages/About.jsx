import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Users, Trophy, BookOpen, Target, Heart, Zap, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const About = () => {
  const { isAuthenticated } = useAuth();
  const values = [
    {
      icon: Heart,
      title: 'Passion for Coding',
      description: 'We believe in fostering a genuine love for programming and problem-solving.'
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'Building a supportive environment where everyone can learn and grow together.'
    },
    {
      icon: Zap,
      title: 'Innovation',
      description: 'Encouraging creative thinking and innovative solutions to complex problems.'
    },
    {
      icon: Globe,
      title: 'Inclusivity',
      description: 'Welcoming programmers of all skill levels and backgrounds to join our community.'
    }
  ];

  const features = [
    {
      icon: Trophy,
      title: 'Competitive Programming',
      description: 'Regular contests and competitions to sharpen your problem-solving skills and compete with peers.'
    },
    {
      icon: BookOpen,
      title: 'Learning Resources',
      description: 'Access to comprehensive tutorials, blogs, and educational materials curated by our community.'
    },
    {
      icon: Code2,
      title: 'Collaborative Projects',
      description: 'Work on real-world projects with fellow members and build your portfolio.'
    }
  ];

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-purple-500/10"></div>
        <div className="absolute inset-0 grid-background opacity-5"></div>
        
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center mb-6">
            <Code2 className="h-16 w-16 text-primary-500 animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-6">
            About SGIPC
          </h1>
          <p className="text-xl text-light-700 dark:text-dark-300 max-w-3xl mx-auto leading-relaxed">
            Shah Jalal University of Science and Technology Inter-University Programming Club - 
            A thriving community dedicated to nurturing programming excellence and innovation.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-xl p-8 md:p-12 border border-light-200 dark:border-dark-800">
            <div className="flex items-center gap-3 mb-6">
              <Target className="h-10 w-10 text-primary-500" />
              <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-dark-50">
                Our Mission
              </h2>
            </div>
            <p className="text-lg text-light-700 dark:text-dark-300 leading-relaxed mb-4">
              At SGIPC, we are committed to creating a vibrant ecosystem where aspiring programmers can 
              flourish. Our mission is to provide a platform that bridges the gap between theoretical 
              knowledge and practical application, helping students become proficient problem solvers 
              and innovative thinkers.
            </p>
            <p className="text-lg text-light-700 dark:text-dark-300 leading-relaxed">
              We strive to cultivate a culture of continuous learning, collaboration, and excellence 
              in competitive programming and software development. Through regular contests, workshops, 
              and community engagement, we aim to prepare our members for successful careers in technology.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 bg-light-100 dark:bg-dark-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-light-900 dark:text-dark-50 mb-12">
            Our Core Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div 
                  key={index}
                  className="bg-white dark:bg-dark-900 rounded-xl p-6 border border-light-200 dark:border-dark-800 hover:border-primary-500 dark:hover:border-primary-500 transition-all hover:shadow-lg"
                >
                  <div className="bg-primary-500/10 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary-500" />
                  </div>
                  <h3 className="text-xl font-bold text-light-900 dark:text-dark-50 mb-2">
                    {value.title}
                  </h3>
                  <p className="text-light-600 dark:text-dark-400">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-light-900 dark:text-dark-50 mb-12">
            What We Offer
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="bg-white dark:bg-dark-900 rounded-xl p-8 border border-light-200 dark:border-dark-800 hover:shadow-xl transition-all"
                >
                  <div className="bg-gradient-to-br from-primary-500 to-purple-500 rounded-lg w-16 h-16 flex items-center justify-center mb-6">
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-light-600 dark:text-dark-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-primary-500/10 to-purple-500/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div className="bg-white dark:bg-dark-900 rounded-xl p-8 border border-light-200 dark:border-dark-800">
              <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">500+</div>
              <p className="text-light-600 dark:text-dark-400 text-lg">Active Members</p>
            </div>
            <div className="bg-white dark:bg-dark-900 rounded-xl p-8 border border-light-200 dark:border-dark-800">
              <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">100+</div>
              <p className="text-light-600 dark:text-dark-400 text-lg">Contests Organized</p>
            </div>
            <div className="bg-white dark:bg-dark-900 rounded-xl p-8 border border-light-200 dark:border-dark-800">
              <div className="text-4xl md:text-5xl font-bold gradient-text mb-2">50+</div>
              <p className="text-light-600 dark:text-dark-400 text-lg">Workshops Conducted</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-light-900 dark:text-dark-50 mb-6">
            Ready to Join Our Community?
          </h2>
          <p className="text-xl text-light-700 dark:text-dark-300 mb-10">
            {isAuthenticated 
              ? 'Explore our contests, blogs, and connect with fellow programmers in our thriving community.'
              : 'Become part of SGIPC and start your journey towards programming excellence.'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!isAuthenticated && (
              <Link to="/" className="btn-primary text-lg px-8 py-3">
                Get Started
              </Link>
            )}
            <Link to="/contests" className="btn-secondary text-lg px-8 py-3">
              {isAuthenticated ? 'View Contests' : 'Learn More'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
