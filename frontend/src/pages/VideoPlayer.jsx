export default function VideoPlayer() {
  return (
    <div className="bg-[#F4F0E4] min-h-screen flex flex-col h-screen overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-[#44A194]">school</span>
            <span className="text-sm font-bold tracking-wider text-[#1a1a1a] uppercase" style={{ fontFamily: "'Lexend', sans-serif" }}>Open Learning OS</span>
          </div>
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-gray-500">
            <span className="material-symbols-outlined text-gray-400 text-[16px]">chevron_right</span>
            <a className="hover:text-[#44A194] transition-colors" href="#">Course: Machine Learning</a>
            <span className="material-symbols-outlined text-gray-400 text-[16px]">chevron_right</span>
            <span className="text-[#1a1a1a]">Week 3: Neural Networks</span>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
            <span className="material-symbols-outlined text-gray-600">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>
          <div className="h-8 w-8 rounded-full bg-[#537D96] text-white flex items-center justify-center font-bold text-xs cursor-pointer">JD</div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-y-auto relative">
          <div className="bg-white border-b border-gray-200 p-6 md:p-8 flex justify-center sticky top-0 z-10" style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
            <div className="w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group cursor-pointer">
              <img alt="Video thumbnail" className="w-full h-full object-cover opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC8r79NWISNssleEQ8KuLHwrSCVw7YLIRzMOPH0Bs2YIB1IpSG2T00MXQsv7ikcKALBXh5acgoJR3OgIcPzFlbLVmh40m1egh2XSrMJ_g1a4YRsY3XYFYFBhYGJfT9vbD80HAPFutOQE-FMkf5EnioVGwm3kpXItgu5Qq6cTCXTo1VJfBzKLCqPdNIKJvjyptu6bJkha8QMecCIBcg0C2oQYYXsEbXPWH5IO_ieHjleYQVP54oO66CLB8ZtaDDf3NqzuzrmATBorsyQ" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-all">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="material-symbols-outlined text-white text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                <div className="h-full w-1/3 bg-[#44A194]"></div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined cursor-pointer hover:text-[#44A194]">pause</span>
                  <span className="text-xs font-medium">12:45 / 45:00</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="material-symbols-outlined cursor-pointer hover:text-[#44A194]">closed_caption</span>
                  <span className="material-symbols-outlined cursor-pointer hover:text-[#44A194]">settings</span>
                  <span className="material-symbols-outlined cursor-pointer hover:text-[#44A194]">fullscreen</span>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mx-auto w-full p-6 md:p-8 space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-gray-200 pb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a1a] mb-2" style={{ fontFamily: "'Lexend', sans-serif" }}>Introduction to Backpropagation</h1>
                <p className="text-gray-500 text-sm md:text-base max-w-2xl">Understanding the core algorithm behind neural network training, covering chain rule and gradient descent optimization.</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-[#1a1a1a] text-sm font-medium transition-colors">
                  <span className="material-symbols-outlined text-[18px]">bookmark</span>Save
                </button>
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#537D96] hover:bg-[#426478] text-white text-sm font-medium transition-colors shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>Mark Complete
                </button>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-8 border-b border-gray-200 mb-6">
                <button className="pb-3 border-b-2 border-[#44A194] text-[#44A194] font-medium text-sm">Overview</button>
                <button className="pb-3 border-b-2 border-transparent hover:border-gray-300 text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors">Resources</button>
                <button className="pb-3 border-b-2 border-transparent hover:border-gray-300 text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors">Q&amp;A</button>
                <button className="pb-3 border-b-2 border-transparent hover:border-gray-300 text-gray-500 hover:text-gray-700 font-medium text-sm transition-colors">Notes</button>
              </div>
              <div className="prose prose-slate max-w-none text-gray-600">
                <h3 className="text-[#1a1a1a] text-lg font-semibold mb-3" style={{ fontFamily: "'Lexend', sans-serif" }}>Lesson Summary</h3>
                <p className="mb-4 leading-relaxed">Backpropagation is the essence of neural net training. It is the method of fine-tuning the weights of a neural net based on the error rate obtained in the previous epoch. Proper tuning of the weights allows you to reduce error rates and make the model reliable by increasing its generalization.</p>
                <h3 className="text-[#1a1a1a] text-lg font-semibold mb-3 mt-6" style={{ fontFamily: "'Lexend', sans-serif" }}>Key Concepts</h3>
                <ul className="list-disc pl-5 space-y-2 mb-6">
                  <li><strong>Chain Rule:</strong> How to calculate derivatives of nested functions.</li>
                  <li><strong>Loss Function:</strong> Measuring the difference between predicted and actual output.</li>
                  <li><strong>Weight Update:</strong> Adjusting parameters to minimize loss.</li>
                </ul>
              </div>
            </div>
          </div>
        </main>

        {/* AI Assistant Sidebar */}
        <aside className="w-96 bg-white border-l border-gray-200 hidden xl:flex flex-col z-20" style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#44A194]/10 flex items-center justify-center"><span className="material-symbols-outlined text-[#44A194] text-lg">smart_toy</span></div>
              <h2 className="font-semibold text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>Learning Assistant</h2>
            </div>
            <button className="text-gray-400 hover:text-[#1a1a1a] transition-colors"><span className="material-symbols-outlined">more_horiz</span></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#44A194] flex items-center justify-center shrink-0 mt-1 shadow-sm"><span className="material-symbols-outlined text-white text-sm">auto_awesome</span></div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-[#1a1a1a] border border-gray-100">
                <p className="mb-2">Hello! I'm ready to help you understand Backpropagation. Would you like a simplified analogy?</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button className="text-xs bg-gray-50 hover:bg-gray-100 text-[#44A194] border border-gray-200 px-2 py-1 rounded-md transition-colors">Explain simple analogy</button>
                  <button className="text-xs bg-gray-50 hover:bg-gray-100 text-[#44A194] border border-gray-200 px-2 py-1 rounded-md transition-colors">Quiz me</button>
                </div>
              </div>
            </div>
            <div className="flex gap-3 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-[#537D96] text-white flex items-center justify-center shrink-0 mt-1 text-xs font-bold">JD</div>
              <div className="bg-[#537D96]/10 p-3 rounded-2xl rounded-tr-none text-sm text-[#1a1a1a]"><p>How does the chain rule apply here?</p></div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#44A194] flex items-center justify-center shrink-0 mt-1 shadow-sm"><span className="material-symbols-outlined text-white text-sm">auto_awesome</span></div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-[#1a1a1a] border border-gray-100">
                <p>In backpropagation, the chain rule is used to calculate the gradient of the loss function with respect to each weight.</p>
                <p className="mt-2 text-gray-500 text-xs">Reference: <a className="text-[#44A194] hover:underline decoration-[#44A194]/30" href="#">Video timestamp 14:20</a></p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="relative">
              <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#44A194]/20 focus:border-[#44A194] outline-none transition-all placeholder-gray-400 text-[#1a1a1a] shadow-inner" placeholder="Ask a question about the lecture..." type="text" />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-[#44A194] hover:bg-teal-600 text-white rounded-lg transition-colors flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
              </button>
            </div>
            <div className="text-center mt-2"><p className="text-[10px] text-gray-400">AI can make mistakes. Check important info.</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
