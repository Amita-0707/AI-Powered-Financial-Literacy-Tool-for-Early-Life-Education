import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  TrendingUp, 
  BookOpen, 
  Users, 
  ArrowRight,
  Gamepad2,
  PieChart as PieIcon
} from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">F</div>
            <span className="text-xl font-bold dark:text-white">FinLit</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/login" className="text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-primary transition-colors">Login</Link>
            <Link to="/register" className="btn-primary py-2 px-6 text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold dark:text-white tracking-tight mb-6">
            Master Your Money with <span className="text-primary">AI-Powered</span> Literacy
          </h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 max-w-3xl mx-auto mb-10">
            Join FinLit to learn budgeting, saving, and investing through interactive modules, AI guidance, and realistic simulations.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary py-4 px-10 text-lg flex items-center group">
              Start Your Journey <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="py-4 px-10 text-lg font-bold border-2 border-gray-100 dark:border-gray-800 dark:text-white rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Continue Learning
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold dark:text-white mb-4">Everything You Need to Succeed</h2>
            <p className="text-gray-500 dark:text-gray-400">Comprehensive tools designed for your financial growth</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BookOpen size={24} />}
              title="Interactive Modules"
              description="Step-by-step lessons on budgeting, debt management, and investing essentials."
            />
            <FeatureCard 
              icon={<ShieldCheck size={24} />}
              title="AI Chatbot Mentor"
              description="Get instant answers to your financial questions from our Gemini-powered AI tutor."
            />
            <FeatureCard 
              icon={<Gamepad2 size={24} />}
              title="Real-world Simulations"
              description="Practice making financial decisions in a risk-free environment with our simulation engine."
            />
            <FeatureCard 
              icon={<TrendingUp size={24} />}
              title="Gamified Learning"
              description="Earn points, collect badges, and climb the leaderboard as you complete challenges."
            />
            <FeatureCard 
              icon={<PieIcon size={24} />}
              title="Progress Tracking"
              description="Visualize your growth with detailed charts and personalized performance analytics."
            />
            <FeatureCard 
              icon={<Users size={24} />}
              title="Community Competition"
              description="See how you rank against other learners and strive for the top spot on the leaderboard."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto bg-primary rounded-[2rem] p-10 md:p-16 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">Ready to take control?</h2>
            <p className="text-primary-foreground/80 text-lg mb-10">Join thousands of students mastering their finances with FinLit.</p>
            <Link to="/register" className="bg-white text-primary hover:bg-gray-100 py-4 px-12 rounded-2xl font-bold text-xl transition-all shadow-xl inline-block">
              Create Free Account
            </Link>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full -ml-32 -mb-32 blur-3xl"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center text-white font-bold text-sm">F</div>
            <span className="text-lg font-bold dark:text-white">FinLit</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 FinLit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="p-8 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all group">
    <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold dark:text-white mb-3">{title}</h3>
    <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
  </div>
);

export default Landing;
