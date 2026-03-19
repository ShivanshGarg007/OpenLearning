import { useState } from 'react';

export default function CommunityChat() {
  const [message, setMessage] = useState('');

  return (
    <div className="w-full min-h-full">

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-h-full relative bg-[#F4F0E4]">
        <header className="h-20 px-8 border-b border-[#E5E1D6]/60 flex items-center justify-between shrink-0 bg-[#F4F0E4]/80 backdrop-blur-sm z-10 sticky top-0">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#537D96] text-[20px]">tag</span>
              <h2 className="font-bold text-lg text-[#1a1a1a]" style={{ fontFamily: "'Lexend', sans-serif" }}>General-Chat</h2>
            </div>
            <p className="text-xs text-[#1a1a1a]/50 pl-7">A space for general discussion and community updates.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <img alt="" className="w-8 h-8 rounded-full border-2 border-[#F4F0E4]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUEKLn5uX_mvhG4pg0AfeD49vb-m4HcXDbOTYkdf62_8rbG02H-gKP7ns-em8cG56shR6bVIAuYecjtPrHVxICNJ3IFzR7sNb5v4uJOMf1jbCZvrqXC-vQFeHIhbd2ANdsWRnnZ_A83w4X3q2fEd6tDcWGkqaoT48_vxkOCdsRIIFqZFXCAe9_93mbd2fvUIWdCmoPBpQ4hN6YbUPHmYrd_MgOIZrx1FFBFWcHeLVqbr44YKqceqq4fwufl4IX6TLkV61B5C4KxJEU" />
              <img alt="" className="w-8 h-8 rounded-full border-2 border-[#F4F0E4]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAsP03HsM-KH4BYDaKTzT-wOzslpl-GeFlgJnmnY1xm0UG0cgNUNxeQUxUbmwdZeXC-lMt-djNXLwWH5eg9dBDl1FS5pKoy_1PFVaBVMXdi7mNwbJmDYMAZrAfyZjexZkNZ6X_Wcg3lFL9uM5fKPWNSk9pRqSmGYGyVWqnK4m3hz5tb9IHIb-3_6ReAdKCh0BEb9n3rDDMGjNPUBhTE2lFJcwmcdmzmkbeNHxW0lYCL3zCK08jzbEbE7bBlzp7IlzItAAF6Sj4I-Zac" />
              <img alt="" className="w-8 h-8 rounded-full border-2 border-[#F4F0E4]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAH5Xk95KVQHL02Q4tvNRTm2UPsYlT0vsDymN_ku5J_Mlfhoi_aV2x-TLvvyxVbmgZnIVjQnPm8uIBQhb4-QnbJ-vxaHX0_OR7xm-iEkrACTYFikBUNjNvBYlyhO6so8Ob7CRZbMwKQT558wFa5M0kh3iZwhHkudX1-Pwz4SEKzR2BjCy3ryGFXjt9XLugmx0PGUZfxY-zaXAH9WHmH_eWN_KnFzqcsnbnyiNXIJ6GPka6BO2REOVJRvwLjFCBH7kAIkK3QAlrCFmjh" />
              <div className="w-8 h-8 rounded-full border-2 border-[#F4F0E4] bg-[#EBEBEB] flex items-center justify-center text-xs font-medium text-[#1a1a1a]/60">+12</div>
            </div>
            <div className="h-6 w-px bg-[#DCDCDC]"></div>
            <button className="flex items-center gap-2 text-sm font-medium text-[#1a1a1a]/60 hover:text-[#537D96] transition-colors">
              <span className="material-symbols-outlined text-[20px]">search</span>
            </button>
            <button className="flex items-center gap-2 text-sm font-medium text-[#1a1a1a]/60 hover:text-[#537D96] transition-colors">
              <span className="material-symbols-outlined text-[20px]">more_vert</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="flex items-center justify-center py-4">
            <div className="bg-black/5 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide text-[#1a1a1a]/40 uppercase">Today</div>
          </div>

          {/* Elena's message */}
          <div className="flex gap-4 max-w-3xl">
            <img alt="Elena" className="w-10 h-10 rounded-full border border-white shadow-sm object-cover shrink-0 mt-1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDMXvM3WkpRXEtbuwkvSrqsjZ-2J7FbEY_MQsh7XHfV8DmZh1I0vwAWYUjlZa7mUFh2YxlqbzD7fMulctYvoC6wXhW1zEu5uJbtcOaVqqJzChNTCv-W2RCjFCeDjw9d2XaBG5ebbrmemLroGAA6-h-6mC1v-NATkMEPCbumqm9vTrkfvCiBQWSnW2lZoez0iyelBF_GfhllOif3iydOdVTQL-eS3sGRXEy70K1T0r_FJRpJeyCAe2xfNG04DkGnXovcCG53vOoELsW0" />
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-[#1a1a1a]">Elena Rossi</span>
                <span className="text-xs text-[#1a1a1a]/40">10:42 AM</span>
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm text-[#1a1a1a] border border-black/5 leading-relaxed">
                <p>Has anyone checked out the new design system update? The typography scale feels much more balanced now.</p>
              </div>
            </div>
          </div>

          {/* David's message */}
          <div className="flex gap-4 max-w-3xl">
            <img alt="David" className="w-10 h-10 rounded-full border border-white shadow-sm object-cover shrink-0 mt-1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBivqgGmc4GqsKT08mUftV6eRO5K4yFrrVxk5d7GxzBui90Z-GeCQlb5rEBBXH2_MuS-5uaE3HBGWgfopGELjA1Sa8NKgO9BTWESqDkNwq7a52KIJupzQCICcstPiN00K3x_gC46bzoM4yfQU83XK9Rh2fMIbtINT0Ac9CNPbJZSGVPwDKSpuSj2OW6lvYSo0fr3ZRdMGWfc-K16Sf2y5uAq3IwRpbFRuqyAkknol0Gb1mwcBAul9tJn5C2AGviZBd_-X8BDhd_ysON" />
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-[#1a1a1a]">David Chen</span>
                <span className="text-xs text-[#1a1a1a]/40">10:45 AM</span>
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm text-[#1a1a1a] border border-black/5 leading-relaxed">
                <p>Yes! I particularly love the new serif headings. Gives it such a premium editorial feel.</p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <button className="bg-white border border-[#DCDCDC]/60 rounded-full px-2 py-0.5 text-xs flex items-center gap-1 hover:bg-gray-50 transition-colors shadow-sm">
                  <span>👍</span> <span className="text-[#1a1a1a]/60">2</span>
                </button>
              </div>
            </div>
          </div>

          {/* My message */}
          <div className="flex gap-4 max-w-3xl ml-auto flex-row-reverse">
            <img alt="Me" className="w-10 h-10 rounded-full border border-white shadow-sm object-cover shrink-0 mt-1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDF8psBPMZqqqxoEoKOGS5xcjZ530AUzXDmac7WUCVd6Wiju_P5aa4z_GklNfNNGDlsAMsQUOEJOMIcnKURiXzcOnF0iv78HzmRMXkGmwGzhaBSXz3TJMF9ki1yR4llv9M3sSJ7cr2tO0rnN4A0As827E2EGRK1iawzL7NN5vr2Qo1maVLgsKIBjs8lnH0LCq1LG9nYck4okQ4XB-WIv6jwXmEXBjrlfXfSbU0ikf5okxWmUY7qKVSlb-RqnsySJEpAkuzzjpwSSOZC" />
            <div className="flex flex-col gap-1 items-end">
              <div className="flex items-baseline gap-2 flex-row-reverse">
                <span className="font-semibold text-[#1a1a1a]">You</span>
                <span className="text-xs text-[#1a1a1a]/40">10:48 AM</span>
              </div>
              <div className="bg-[#537D96]/10 p-4 rounded-2xl rounded-tr-sm text-[#1a1a1a] border border-[#537D96]/20 leading-relaxed text-right">
                <p>I'm implementing it right now on the dashboard. The spacing variables are a lifesaver.</p>
              </div>
            </div>
          </div>

          {/* Sarah's message */}
          <div className="flex gap-4 max-w-3xl">
            <img alt="Sarah" className="w-10 h-10 rounded-full border border-white shadow-sm object-cover shrink-0 mt-1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCyVn7WhMF8XV2CncnHUbmH6-VLcMvWOSHLvsNfnDWN6NKNG-5ocXTI6fbLs517Cf_9Vjh2CBz_zXO1268NpKshrXSjfCWtidnQIy1OoWlnOx9-dRyNLBpqUqXCXhHDm-ggU9muUaja5Mzb1SYkOX3ysKHEC5Vt11lr4Nb4evw71p2V19gQlZJ8-4rfZfo1IdjzKVVNBjzWA0bBoXTNUHAQc6Q0VSWziOaqvkaBEnE4wZB883i7hK5NNaFjjoq3mZmtL5XwA8PnwlAb" />
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-[#1a1a1a]">Sarah Jenks</span>
                <span className="text-xs text-[#1a1a1a]/40">10:52 AM</span>
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm text-[#1a1a1a] border border-black/5 leading-relaxed">
                <p>Could you share a screenshot? I'm curious how it handles dense data tables.</p>
              </div>
              <div className="mt-2 relative group w-64 h-40 bg-gray-100 rounded-xl overflow-hidden border border-black/5 cursor-pointer">
                <img alt="Dashboard preview" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9EJzuFpqiIekdAqbe40TKLcNZ2EPUuY6Z9rrrtZ2PDdhPFvAVRyEQgy_OUJDQz9zDTs98SMTuXmZhMCqeJ0PGi1sxlyMawHtcF7ByfopQ6TSS6Y5sA2jybpLGOD5gT4044PpTvruJ8nEe_z6ZuixXoIpQTgpj1u6rux49Xn4orWAoQaMW0iEPTiyBrNrAhMDpIvC7lqvnF5qpkIvAN2Libnd0KvNhOU7WKGAB9a2ytb48hNxM5IIdTx_YkmxqzY8WelHxWw1Al320" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
              </div>
            </div>
          </div>

          {/* Typing indicator */}
          <div className="flex gap-4 max-w-3xl items-end opacity-60">
            <div className="w-10 h-10 flex items-center justify-center"></div>
            <div className="px-4 py-2 bg-transparent text-xs text-[#1a1a1a]/50 italic">
              Sarah is typing...
            </div>
          </div>
          <div className="h-4"></div>
        </div>

        {/* Message Input */}
        <div className="p-6 bg-[#F4F0E4]/95 backdrop-blur-md">
          <div className="bg-white rounded-2xl border border-[#E5E1D6] p-2 flex flex-col gap-2 relative z-20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]">
            <textarea
              className="w-full bg-transparent border-0 focus:ring-0 text-[#1a1a1a] placeholder-[#1a1a1a]/30 resize-none py-3 px-4 min-h-[50px] max-h-[150px]"
              placeholder="Type your message..."
              rows="1"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            ></textarea>
            <div className="flex items-center justify-between px-2 pb-1">
              <div className="flex items-center gap-1">
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                </button>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">image</span>
                </button>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">mood</span>
                </button>
                <div className="h-4 w-px bg-[#DCDCDC] mx-1"></div>
                <button className="p-2 text-[#1a1a1a]/40 hover:text-[#537D96] hover:bg-[#537D96]/5 rounded-full transition-all">
                  <span className="material-symbols-outlined text-[20px]">mic</span>
                </button>
              </div>
              <button className="bg-[#537D96] text-white hover:bg-[#456b82] px-6 py-2 rounded-xl text-sm font-medium shadow-md shadow-[#537D96]/20 transition-all flex items-center gap-2">
                <span>Send</span>
                <span className="material-symbols-outlined text-[16px]">send</span>
              </button>
            </div>
          </div>
          <div className="text-center mt-3">
            <p className="text-[10px] text-[#1a1a1a]/30">Enter to send, Shift + Enter for new line</p>
          </div>
        </div>
      </main>
    </div>
  );
}
