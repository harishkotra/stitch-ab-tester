import { Terminal, Zap, Layers, BarChart3, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-indigo-500/30">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/20 blur-[120px] rounded-full -z-10" />
        
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>Powered by Google Stitch SDK</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50"
          >
            Instant A/B <br /> Test Generator
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Stop guessing. Start generating. Transform a single prompt into a complete A/B test suite with 3 distinct variations in under 60 seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a href="#try" className="px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-indigo-50 transition-all flex items-center gap-2 group">
              Try it now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-mono text-indigo-300">
              npm run ab-test
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 border-t border-white/5 bg-white/[0.02]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/20">
                <Zap className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold">Lightning Fast</h3>
              <p className="text-slate-400 leading-relaxed">
                Generate high-fidelity UI screens and screenshots programmatically using the latest Stitch SDK.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                <Layers className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold">AI Variations</h3>
              <p className="text-slate-400 leading-relaxed">
                Automatically explore different layouts, color palettes, and imagery to find the best performing design.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center border border-rose-500/20">
                <BarChart3 className="w-6 h-6 text-rose-400" />
              </div>
              <h3 className="text-xl font-bold">Visual Dashboard</h3>
              <p className="text-slate-400 leading-relaxed">
                Compare your results side-by-side in a beautiful, auto-generated dashboard with live prototypes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="try" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-b from-white/[0.05] to-transparent p-12 rounded-[40px] border border-white/10">
            <h2 className="text-3xl font-bold mb-12 text-center">How it works</h2>
            
            <div className="space-y-8">
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">1</div>
                <div>
                  <h4 className="font-bold mb-1">Define your vision</h4>
                  <p className="text-slate-400">Pass a prompt describing your landing page or UI component.</p>
                </div>
              </div>
              
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">2</div>
                <div>
                  <h4 className="font-bold mb-1">Run the command</h4>
                  <div className="mt-4 bg-black p-4 rounded-xl border border-white/10 font-mono text-indigo-300 text-sm">
                    npm run ab-test -- "A SaaS landing page for a dev tool"
                  </div>
                </div>
              </div>
              
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">3</div>
                <div>
                  <h4 className="font-bold mb-1">Compare & Deploy</h4>
                  <p className="text-slate-400">Review the generated dashboard and download the HTML for your favorite variant.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-6 mb-8">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Production Ready
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Fully Customizable
          </div>
        </div>
        <p className="text-slate-600 text-sm">
          &copy; 2026 Instant A/B Test Generator. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
