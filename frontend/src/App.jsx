import { useState, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import TopNavbar from './components/common/TopNavbar';
import StudentWorkspacePage from './pages/StudentWorkspacePage';
import StaffEscalationPage from './pages/StaffEscalationPage';
import VerifyHarnessPage from './pages/VerifyHarnessPage';
import AuditExplorerPage from './pages/AuditExplorerPage';
import Sprint2Page from './pages/Sprint2Page';
import MyPetitionsPage from './pages/MyPetitionsPage';
import PolicyStudioPage from './pages/PolicyStudioPage';
import VerifyCredentialPage from './pages/VerifyCredentialPage';
import DynamicPetitionModal from './components/forms/DynamicPetitionModal';
import WelcomeOnboardingModal from './components/common/WelcomeOnboardingModal';
import CustomProfileModal from './components/forms/CustomProfileModal';
import api, { switchRoleAuth, DEMO_ACCOUNTS } from './services/api';
import getSocket from './services/socket';
import MarkdownRenderer from './components/common/MarkdownRenderer';

export default function App() {
  // Phase 6: Hỗ trợ mở trực tiếp cổng xác thực QR công khai (/verify/:recordHash hoặc ?verify=<hash>) KHÔNG cần đăng nhập
  const [publicVerifyHash, setPublicVerifyHash] = useState(() => {
    try {
      const pathMatch = window.location.pathname.match(/^\/verify\/([^/]+)$/);
      if (pathMatch) return decodeURIComponent(pathMatch[1]);
      const params = new URLSearchParams(window.location.search);
      return params.get('verify') || '';
    } catch {
      return '';
    }
  });

  const openPublicVerify = (recordHash) => {
    const clean = String(recordHash || '').trim();
    if (!clean) return;
    setPublicVerifyHash(clean);
    try {
      window.history.pushState({}, '', `/verify/${encodeURIComponent(clean)}`);
    } catch {
      // Bỏ qua lỗi history trên môi trường hạn chế
    }
  };

  const closePublicVerify = () => {
    setPublicVerifyHash('');
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // Bỏ qua
    }
    if (authStatus !== 'ready') {
      initializeDemoSession();
    }
  };

  // Tài khoản hiện tại được chọn (mặc định sinh viên ACTIVE Nguyễn Văn Mẫu)
  const [currentAccountKey, setCurrentAccountKey] = useState('STUDENT_ACTIVE');
  const [authStatus, setAuthStatus] = useState('loading');
  const [authError, setAuthError] = useState('');

  // Tab đang hoạt động: Mặc định là Trợ lý Sinh viên thân thiện, trừ khi có URL query ?tab=verify dành cho BGK
  const getInitialTab = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'verify') return 'VERIFY_HARNESS';
      if (params.get('tab') === 'policy-studio') return 'POLICY_STUDIO';
    } catch {
      // Bỏ qua lỗi URL nếu có
    }
    return 'STUDENT_ASSISTANT';
  };
  const [activeTab, setActiveTab] = useState(getInitialTab);

  // Popup Onboarding chào mừng 30 giây (mặc định tắt để tránh che khuất giao diện khi tải trang)
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Hồ sơ sinh viên tùy biến (lưu cục bộ trên máy của sinh viên đó)
  const [customProfile, setCustomProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('eduref_custom_student');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [customProfileModalOpen, setCustomProfileModalOpen] = useState(false);

  // Trạng thái Socket.IO
  const [socketConnected, setSocketConnected] = useState(false);

  // Số lượng đơn chờ cán bộ xử lý (ESCALATED) để hiển thị trên Sidebar
  const [pendingCount, setPendingCount] = useState(0);

  // Dynamic Petition Form Modal state
  const [dynamicModal, setDynamicModal] = useState({
    isOpen: false,
    petitionType: null,
  });

  // Prompt tự động truyền vào Student Workspace Chat khi nộp từ Modal
  const [externalPrompt, setExternalPrompt] = useState(null);

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const initializeDemoSession = async () => {
    setAuthStatus('loading');
    setAuthError('');
    const user = await switchRoleAuth('STUDENT_ACTIVE');
    if (!user) {
      setAuthStatus('error');
      setAuthError('Không thể khởi tạo phiên demo. Kiểm tra backend và ALLOW_DEMO_ROLE_SWITCH.');
      return;
    }
    setCurrentAccountKey('STUDENT_ACTIVE');
    setAuthStatus('ready');
  };

  // Chỉ khởi tạo phiên JWT demo khi KHÔNG mở cổng xác thực công khai /verify/:recordHash
  useEffect(() => {
    if (!publicVerifyHash) {
      initializeDemoSession();
    }
  }, []);

  // Lắng nghe Socket.IO
  useEffect(() => {
    if (authStatus !== 'ready') return undefined;
    const socket = getSocket();

    const onConnect = () => {
      setSocketConnected(true);
    };

    const onDisconnect = () => {
      setSocketConnected(false);
    };

    const onEscalated = (data) => {
      setPendingCount((prev) => prev + 1);
      showToast(`Đơn ${data.requestCode || ''} đã được AI chuyển tiếp lên Cán bộ PĐT thẩm định!`, 'warning');
    };

    const onStatusUpdated = (data) => {
      showToast(`Hồ sơ ${data.requestCode || ''} vừa được cập nhật trạng thái: ${data.status}`, 'success');
      fetchPendingCount();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('petition_escalated', onEscalated);
    socket.on('petition_status_updated', onStatusUpdated);

    if (socket.connected) {
      setSocketConnected(true);
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('petition_escalated', onEscalated);
      socket.off('petition_status_updated', onStatusUpdated);
    };
  }, [authStatus]);

  // Lấy số lượng đơn ESCALATED
  const fetchPendingCount = async () => {
    try {
      const res = await api.get('/petitions?status=ESCALATED');
      if (res.data?.success) {
        setPendingCount((res.data.data || []).length);
      }
    } catch {
      // Bỏ qua nếu lỗi mạng
    }
  };

  useEffect(() => {
    if (authStatus === 'ready') fetchPendingCount();
  }, [currentAccountKey, authStatus]);

  // Xử lý đổi vai trò
  const handleRoleChange = async (newAccountKey) => {
    if (newAccountKey === 'CUSTOM_STUDENT') {
      if (customProfile) {
        if (customProfile.token) {
          localStorage.setItem('eduref_token', customProfile.token);
          localStorage.setItem('eduref_role_key', 'CUSTOM_STUDENT');
          window.dispatchEvent(new Event('eduref-auth-changed'));
        }
        setCurrentAccountKey('CUSTOM_STUDENT');
        setActiveTab('STUDENT_ASSISTANT');
        showToast(`Đã chuyển sang hồ sơ của bạn: ${customProfile.name} (${customProfile.code})`, 'info');
      } else {
        setCustomProfileModalOpen(true);
      }
      return;
    }

    const authenticatedUser = await switchRoleAuth(newAccountKey);
    if (!authenticatedUser) {
      showToast('Không thể chuyển vai trò demo. Vui lòng kiểm tra cấu hình backend.', 'warning');
      return;
    }
    setCurrentAccountKey(newAccountKey);

    const account = DEMO_ACCOUNTS[newAccountKey];
    if (account) {
      if (account.type === 'STAFF' || account.type === 'DEAN') {
        if (activeTab !== 'POLICY_STUDIO') {
          setActiveTab('STAFF_ESCALATION');
        }
        showToast(`Đã chuyển sang vai trò: ${account.name} (${account.role})`, 'info');
      } else {
        if (activeTab !== 'POLICY_STUDIO') {
          setActiveTab('STUDENT_ASSISTANT');
        }
        showToast(`Đã chuyển sang góc nhìn Sinh viên: ${account.name} (${account.code})`, 'info');
      }
    }
  };

  // P0: Render trang xác thực QR công khai TRƯỚC khi kiểm tra authStatus (bên thứ 3 mở ẩn danh không bị chặn login)
  if (publicVerifyHash) {
    return (
      <VerifyCredentialPage
        initialRecordHash={publicVerifyHash}
        onBackHome={closePublicVerify}
      />
    );
  }

  if (authStatus !== 'ready') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B3B82] px-4 text-white">
        <div className="w-full max-w-md rounded-2xl border border-blue-400/30 bg-[#082C64] p-7 text-center shadow-2xl">
          <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shadow-md text-amber-300">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-base font-bold text-white tracking-wide">SovGate AI · Sovereign Policy &amp; Digital Credential Engine</h1>
          {authStatus === 'loading' ? (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-blue-200">
              <span className="w-2 h-2 rounded-full bg-blue-300 animate-ping"></span>
              <span>Đang kết nối SovGate AI · Nền tảng Quy chế &amp; Hành chính số…</span>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm text-rose-300"><MarkdownRenderer content={authError} inline /></p>
              <button onClick={initializeDemoSession} className="mt-4 rounded-lg bg-white hover:bg-slate-100 px-4 py-2 text-xs font-bold text-[#0B3B82] shadow-sm transition-colors cursor-pointer">
                Thử kết nối lại
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Mở modal biểu mẫu động
  const handleOpenDynamicForm = (type) => {
    setDynamicModal({
      isOpen: true,
      petitionType: type,
    });
  };

  // Nộp nội dung từ modal vào khung chat của AI kèm dữ liệu/ảnh đính kèm
  const handleSubmitToChat = (promptText, extraData = {}) => {
    setActiveTab('STUDENT_ASSISTANT');
    setExternalPrompt(typeof promptText === 'string' ? { text: promptText, ...extraData } : promptText);
  };

  // Nộp đơn trực tiếp thành công từ modal
  const handlePetitionCreated = (petition) => {
    showToast(`Đã tạo hồ sơ ${petition.requestCode} thành công!`, 'success');
    setActiveTab('MY_PETITIONS');
    fetchPendingCount();
  };

  return (
    <div className="h-screen flex flex-col bg-[#F0F4F9] overflow-hidden font-sans select-none text-slate-800">
      
      {/* 1. Header trên cùng: Brand SovGate AI + Top Navigation Tabs + 1-Click Role Switcher */}
      <TopNavbar
        currentAccountKey={currentAccountKey}
        onRoleChange={handleRoleChange}
        socketConnected={socketConnected}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pendingCount={pendingCount}
        customProfile={customProfile}
        onOpenCustomProfile={() => setCustomProfileModalOpen(true)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
      />

      {/* Phase 5: Dải Mode Band toàn cục phân tách rõ môi trường thử nghiệm và vận hành thật */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-1 text-[11px] text-amber-950 flex items-center justify-between gap-2 shrink-0">
        <span className="font-bold tracking-wide truncate">
          CHẾ ĐỘ DEMO SANDBOX · DỮ LIỆU GIẢ LẬP
        </span>
        <span className="hidden md:inline text-amber-800 truncate">
          Nguyên tắc D2: AI chỉ tiền kiểm, quyết định chính thức thuộc Cán bộ · Sẵn sàng chuyển LIVE khi gắn API Key VNPT AI
        </span>
      </div>

      {/* 2. Phần thân: Toàn bộ 100% chiều rộng màn hình cho nội dung chính */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Màn hình chính */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#F0F4F9] relative">
          
          {/* Toast Notification Floating */}
          {toast && (
            <div
              className={`absolute top-4 right-4 z-50 px-4 py-2.5 rounded-lg shadow-lg border text-xs font-semibold flex items-center gap-2 animate-slide-in transition-all ${
                toast.type === 'warning'
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-blue-50 text-blue-900 border-blue-300'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-current"></span>
              <span><MarkdownRenderer content={toast.message} inline /></span>
            </div>
          )}

          {/* 1. Trang Trợ lý AI Sinh viên: Giữ nguyên trạng thái (Keep-Alive) để không bị mất chat/terminal khi đổi vai trò hoặc chuyển tab */}
          <div className={`flex-1 h-full overflow-hidden ${activeTab === 'STUDENT_ASSISTANT' ? 'flex' : 'hidden'}`}>
            <StudentWorkspacePage
              key={currentAccountKey === 'CUSTOM_STUDENT' ? customProfile?.code || currentAccountKey : currentAccountKey}
              currentAccountKey={currentAccountKey}
              customProfile={customProfile}
              onOpenDynamicForm={handleOpenDynamicForm}
              externalPrompt={externalPrompt}
              onClearExternalPrompt={() => setExternalPrompt(null)}
              onSwitchTab={setActiveTab}
            />
          </div>

          {activeTab === 'MY_PETITIONS' && (
            <div className="flex-1 h-full overflow-y-auto w-full">
              <MyPetitionsPage
                currentAccountKey={currentAccountKey}
                onContinueDraft={draft => handleSubmitToChat('Tiếp tục hồ sơ đã nộp.', { workflowDraft: draft })}
                onOpenVerifyHash={openPublicVerify}
              />
            </div>
          )}

          {activeTab === 'STAFF_ESCALATION' && (
            <div className="flex-1 h-full overflow-y-auto w-full">
              <StaffEscalationPage
                currentAccountKey={currentAccountKey}
                onOpenVerifyHash={openPublicVerify}
              />
            </div>
          )}

          {activeTab === 'POLICY_STUDIO' && (
            <div className="flex-1 h-full overflow-y-auto w-full">
              <PolicyStudioPage
                currentAccountKey={currentAccountKey}
                onSwitchTab={setActiveTab}
                onSwitchRole={handleRoleChange}
                onOpenVerifyHash={openPublicVerify}
              />
            </div>
          )}

          {activeTab === 'VERIFY_HARNESS' && (
            <div className="flex-1 h-full overflow-y-auto w-full">
              <VerifyHarnessPage />
            </div>
          )}

          {activeTab === 'AUDIT_EXPLORER' && (
            <div className="flex-1 h-full overflow-y-auto w-full">
              <AuditExplorerPage />
            </div>
          )}
          {activeTab === 'SPRINT_2' && (
            <Sprint2Page key={currentAccountKey} currentAccountKey={currentAccountKey} />
          )}
        </main>
      </div>

      {/* 3. Modal nộp đơn học vụ sinh động */}
      <DynamicPetitionModal
        isOpen={dynamicModal.isOpen}
        onClose={() => setDynamicModal({ isOpen: false, petitionType: null })}
        petitionType={dynamicModal.petitionType}
        currentAccountKey={currentAccountKey}
        customProfile={customProfile}
        onSubmitToChat={handleSubmitToChat}
        onPetitionCreated={handlePetitionCreated}
      />

      {/* 4. Modal Hướng dẫn trải nghiệm 30 giây (Onboarding) */}
      <WelcomeOnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onSelectTestPrompt={(promptText) => handleSubmitToChat(promptText)}
        onOpenCustomProfile={() => {
          setOnboardingOpen(false);
          setCustomProfileModalOpen(true);
        }}
      />

      {/* 5. Modal Tạo / Cập nhật hồ sơ sinh viên tùy biến */}
      <CustomProfileModal
        isOpen={customProfileModalOpen}
        onClose={() => setCustomProfileModalOpen(false)}
        currentProfile={customProfile}
        onProfileSaved={(savedProfile) => {
          setCustomProfile(savedProfile);
          setCurrentAccountKey('CUSTOM_STUDENT');
          setActiveTab('STUDENT_ASSISTANT');
          showToast(`Đã lưu và kích hoạt hồ sơ: ${savedProfile.name}`, 'success');
        }}
      />
    </div>
  );
}
