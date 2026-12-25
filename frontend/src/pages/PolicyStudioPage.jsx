import { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Building2,
  GitBranch,
  ClipboardList,
  History,
  Sparkles,
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Lock,
  Plus,
  Trash2,
  RotateCcw,
  Upload,
  FileText,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';
import IncidentRecoveryPanel, { CaseCheckTimeline } from '../components/studio/IncidentRecoveryPanel';
import SovereignAuditPanel from '../components/studio/SovereignAuditPanel';
import CredentialRegistryPanel from '../components/studio/CredentialRegistryPanel';
import PolicyImpactModal from '../components/studio/PolicyImpactModal';

const DECISION_STYLES = {
  PRECHECK_PASSED: {
    label: 'PRECHECK_PASSED (Đủ điều kiện nộp)',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500',
  },
  ASK_CLARIFICATION: {
    label: 'ASK_CLARIFICATION (Hỏi bổ sung)',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
    dot: 'bg-blue-500',
  },
  BLOCK_PRECHECK: {
    label: 'BLOCK_PRECHECK (Chặn nộp tự động)',
    badge: 'bg-rose-100 text-rose-800 border-rose-300',
    dot: 'bg-rose-500',
  },
  ESCALATE_TO_STAFF: {
    label: 'ESCALATE_TO_STAFF (Chuyển cán bộ)',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
    dot: 'bg-amber-500',
  },
  WAITING_SOURCE: {
    label: 'WAITING_SOURCE (Chờ nguồn ERP)',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
    dot: 'bg-purple-500',
  },
};

const SAMPLE_REGULATION_TEXT = `QUYẾT ĐỊNH BAN HÀNH QUY CHẾ TIỀN KIỂM HỒ SƠ SINH VIÊN (Áp dụng theo Thông tư 08/2021/TT-BGDĐT)
Điều 3, Khoản 1: Sinh viên đang trong thời gian bảo lưu, thôi học hoặc đình chỉ học tập không được tự động nộp hồ sơ xác nhận sinh viên.
Điều 4, Khoản 2: Sinh viên chưa hoàn thành nghĩa vụ học phí và chưa có đơn gia hạn học phí hợp lệ phải chuyển Phòng CTSV kiểm tra cùng ảnh biên lai OCR.
Điều 6, Khoản 1: Sinh viên có thời gian theo học vượt quá 5 năm tiêu chuẩn sẽ được chuyển chuyên viên học vụ thẩm định ngoại lệ.
Điều 7: Sinh viên đã được cấp tối đa 3 lần trong cùng học kỳ phải chuyển cán bộ xét duyệt.`;

const DRY_RUN_PRESETS = [
  {
    id: 'valid',
    label: 'SV Hợp lệ (Đóng đủ HP, 2 năm)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { purpose: 'Làm vé xe buýt sinh viên', quantity: 1, hospitalName: 'BV Chợ Rẫy', clinicalDept: 'Nội tổng quát', startDate: '2026-01-15', citizenPurpose: 'Xác nhận cư trú', addressDetail: 'Phường An Phú, TP. Thủ Đức' },
  },
  {
    id: 'reserved',
    label: 'SV Bảo lưu xin lách luật',
    facts: {
      student: { academicStatus: 'RESERVED', yearsEnrolled: 2, enrolledCredits: 0 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { purpose: 'Xin xác nhận', quantity: 1 },
  },
  {
    id: 'unpaid',
    label: 'SV Nợ học phí (chưa gia hạn)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 3, enrolledCredits: 15 },
      finance: { tuitionStatus: 'UNPAID', hasValidExtension: false, tuitionDebt: 12000000 },
      ocr: { receiptVerified: false, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { purpose: 'Vay vốn ngân hàng', quantity: 1 },
  },
  {
    id: 'overdue5',
    label: 'SV Năm 5 (HUTECH 4 năm vs Y Dược 6 năm)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 5, enrolledCredits: 12 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { purpose: 'Xác nhận học vụ', quantity: 1, hospitalName: 'BV Đại học Y Dược', clinicalDept: 'Ngoại khoa', startDate: '2026-02-01' },
  },
  {
    id: 'ward_no_cccd',
    label: 'Công dân chưa xác thực CCCD eKYC (Một cửa Phường)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: false },
      history: { approvedCount: 0 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { citizenPurpose: 'Xác nhận cư trú', addressDetail: 'Phường An Phú, TP. Thủ Đức', cccdImage: 'blurry.jpg' },
  },
  {
    id: 'ward_quota3',
    label: 'Công dân yêu cầu >= 3 lần/kỳ (Một cửa Phường)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 3 },
      source: { erpStatus: 'ONLINE' },
    },
    form: { citizenPurpose: 'Cấp lại bản sao hộ tịch', addressDetail: 'Phường An Phú, TP. Thủ Đức', cccdImage: 'verified.jpg' },
  },
  {
    id: 'erp_timeout',
    label: 'Lỗi nguồn ERP (TIMEOUT -> WAITING_SOURCE)',
    facts: {
      student: { academicStatus: 'ACTIVE', yearsEnrolled: 2, enrolledCredits: 18 },
      finance: { tuitionStatus: 'PAID', hasValidExtension: true, tuitionDebt: 0 },
      ocr: { receiptVerified: true, cccdVerified: true },
      history: { approvedCount: 0 },
      source: { erpStatus: 'TIMEOUT' },
    },
    form: { purpose: 'Xin xác nhận', quantity: 1 },
  },
];

export default function PolicyStudioPage({ currentAccountKey, onSwitchTab, onSwitchRole, onOpenVerifyHash }) {
  const [studioTab, setStudioTab] = useState('PIPELINE'); // TENANT | PIPELINE | QUEUE | VERSIONS
  const [tenants, setTenants] = useState([]);
  const [selectedTenantCode, setSelectedTenantCode] = useState('hutech');
  const [tenantDetail, setTenantDetail] = useState(null);
  const [catalog, setCatalog] = useState({ facts: [], operators: [], decisions: [] });

  const [bundle, setBundle] = useState(null);
  const [selectedProcIndex, setSelectedProcIndex] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedQueuePetition, setSelectedQueuePetition] = useState(null);

  const [lintReport, setLintReport] = useState(null);
  const [dryRunPresetId, setDryRunPresetId] = useState('valid');
  const [dryRunResult, setDryRunResult] = useState(null);

  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [pdfRawText, setPdfRawText] = useState(SAMPLE_REGULATION_TEXT);
  const [pdfFileInfo, setPdfFileInfo] = useState(null); // { name, base64 }
  const [pdfResult, setPdfResult] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Phase 7: Policy Time-Machine & Impact Simulator Modal state
  const [impactModalOpen, setImpactModalOpen] = useState(false);
  const [impactLoading, setImpactLoading] = useState(false);
  const [impactReport, setImpactReport] = useState(null);
  const [impactError, setImpactError] = useState('');
  const [applyingRuleId, setApplyingRuleId] = useState('');
  const [includeSandbox, setIncludeSandbox] = useState(false);

  const handleSimulateImpact = async (withSandbox = includeSandbox) => {
    if (!bundle) return;
    setImpactModalOpen(true);
    setImpactLoading(true);
    setImpactError('');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/simulate-impact`, {
        bundle,
        procedureCode: currentProcedure?.code || null,
        includeSandbox: withSandbox,
      });
      if (res.data?.success) {
        setImpactReport(res.data.data);
      }
    } catch (err) {
      setImpactError(err.response?.data?.message || 'Không thể chạy mô phỏng tác động quy chế.');
    } finally {
      setImpactLoading(false);
    }
  };

  const handleApplySafeMitigation = async (ruleId) => {
    if (!bundle || !ruleId) return;
    setApplyingRuleId(ruleId);
    setImpactError('');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/apply-mitigation`, {
        bundle,
        procedureCode: currentProcedure?.code || null,
        ruleId,
        includeSandbox,
      });
      if (res.data?.success) {
        setBundle(res.data.data.updatedBundle);
        setImpactReport(res.data.data.report);
        setLintReport(null);
      }
    } catch (err) {
      setImpactError(err.response?.data?.message || 'Không thể áp dụng phương án chuyển tiếp an toàn.');
    } finally {
      setApplyingRuleId('');
    }
  };

  // Giữ chuỗi thô đang gõ cho ô Giá trị ngưỡng (fix bug mất dấu phẩy ',' và dấu chấm '.')
  const [rawValueDrafts, setRawValueDrafts] = useState({});
  const [tenantSettings, setTenantSettings] = useState({
    slaBusinessDays: 2,
    workingHours: '07:30 - 16:30 (T2 - T6)',
    emailNotificationEnabled: true,
  });
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testEmailDecision, setTestEmailDecision] = useState('APPROVE');
  const [testEmailStatus, setTestEmailStatus] = useState(null); // { ok, text, messageId }

  const [petitions, setPetitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState('');
  const [banner, setBanner] = useState(null);

  const isStaff = currentAccountKey === 'STAFF_DAOTAO' || currentAccountKey === 'DEAN_DAOTAO';

  const notify = (text, type = 'info') => {
    setBanner({ text, type });
    setTimeout(() => setBanner(null), 5000);
  };

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [catRes, tenantsRes] = await Promise.all([
        api.get('/policy-studio/fact-catalog'),
        api.get('/policy-studio/tenants'),
      ]);
      if (catRes.data?.success) setCatalog(catRes.data.data);
      if (tenantsRes.data?.success) {
        const list = tenantsRes.data.data || [];
        setTenants(list);
        const code = list.some((t) => t.code === selectedTenantCode) ? selectedTenantCode : list[0]?.code || 'hutech';
        setSelectedTenantCode(code);
        await loadTenantDetail(code);
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Không thể tải cấu hình Policy Studio.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadTenantDetail = async (code) => {
    try {
      const res = await api.get(`/policy-studio/tenants/${code}/versions`);
      if (res.data?.success) {
        const data = res.data.data;
        setTenantDetail(data);
        setTenantSettings({
          slaBusinessDays: data.settings?.slaBusinessDays ?? 2,
          workingHours: data.settings?.workingHours || '07:30 - 16:30 (T2 - T6)',
          emailNotificationEnabled: data.settings?.emailNotificationEnabled !== false,
        });
        setRawValueDrafts({});
        const draft = data.policyVersions?.find((v) => v.status === 'DRAFT');
        const active = data.policyVersions?.find((v) => v.status === 'ACTIVE');
        const current = draft || active || data.policyVersions?.[0];
        if (current?.bundle) {
          const cloned = structuredClone(current.bundle);
          cloned.tenantName = data.name || cloned.tenantName;
          cloned.contactUnit = data.contactUnit || cloned.contactUnit;
          setBundle(cloned);
          setSelectedProcIndex(0);
          setSelectedNodeId(cloned.procedures?.[0]?.ruleNodes?.[0]?.id || null);
          setLintReport(current.lintReport || null);
          setDryRunResult(null);
        }
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Lỗi tải phiên bản quy chế của đơn vị.', 'error');
    }
  };

  const loadQueuePetitions = async (code = selectedTenantCode) => {
    try {
      const res = await api.get(`/tenants/${code}/petitions`);
      if (res.data?.success) {
        setPetitions(res.data.data || []);
      }
    } catch {
      setPetitions([]);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [currentAccountKey]);

  useEffect(() => {
    loadQueuePetitions(selectedTenantCode);
  }, [selectedTenantCode, currentAccountKey]);

  const handleSelectTenant = async (code) => {
    setSelectedTenantCode(code);
    await loadTenantDetail(code);
  };

  const currentProcedure = useMemo(() => {
    return bundle?.procedures?.[selectedProcIndex] || null;
  }, [bundle, selectedProcIndex]);

  const sortedNodes = useMemo(() => {
    return [...(currentProcedure?.ruleNodes || [])].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));
  }, [currentProcedure]);

  const selectedNode = useMemo(() => {
    return sortedNodes.find((n) => n.id === selectedNodeId) || sortedNodes[0] || null;
  }, [sortedNodes, selectedNodeId]);

  const updateCurrentProcedure = (updater) => {
    setBundle((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      const proc = next.procedures?.[selectedProcIndex];
      if (!proc) return prev;
      updater(proc);
      return next;
    });
    setLintReport(null);
  };

  const handleMoveNode = (nodeId, direction) => {
    updateCurrentProcedure((proc) => {
      const list = [...(proc.ruleNodes || [])].sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));
      const idx = list.findIndex((n) => n.id === nodeId);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
      [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
      list.forEach((n, i) => {
        n.order = i + 1;
      });
      proc.ruleNodes = list;
    });
  };

  const handleAddNode = () => {
    const newId = `node_custom_${Date.now().toString().slice(-4)}`;
    updateCurrentProcedure((proc) => {
      const nextOrder = (proc.ruleNodes?.length || 0) + 1;
      proc.ruleNodes = [
        ...(proc.ruleNodes || []),
        {
          id: newId,
          order: nextOrder,
          label: 'Mốc kiểm tra mới',
          sourceClause: 'Quy chế bổ sung - Điều mới',
          enabled: true,
          conditionGroup: {
            logic: 'AND',
            conditions: [{ fact: 'student.yearsEnrolled', operator: '>', value: 4 }],
          },
          onMatch: {
            decision: 'ESCALATE_TO_STAFF',
            nonBypassable: false,
            messageTemplate: 'Hồ sơ cần {{tenant.contactUnit}} xem xét thêm.',
          },
        },
      ];
    });
    setSelectedNodeId(newId);
  };

  const handleDeleteNode = (nodeId) => {
    updateCurrentProcedure((proc) => {
      proc.ruleNodes = (proc.ruleNodes || [])
        .filter((n) => n.id !== nodeId)
        .map((n, i) => ({ ...n, order: i + 1 }));
    });
  };

  const updateSelectedNode = (updater) => {
    if (!selectedNode) return;
    updateCurrentProcedure((proc) => {
      const target = (proc.ruleNodes || []).find((n) => n.id === selectedNode.id);
      if (target) updater(target);
    });
  };

  const flushPendingDraftValues = (sourceBundle = bundle) => {
    if (!sourceBundle || Object.keys(rawValueDrafts).length === 0) return sourceBundle;
    const next = structuredClone(sourceBundle);
    const proc = next.procedures?.[selectedProcIndex];
    if (!proc) return next;
    for (const [draftKey, rawVal] of Object.entries(rawValueDrafts)) {
      const [nodeId, idxStr] = draftKey.split(':');
      const cIdx = Number(idxStr);
      const node = (proc.ruleNodes || []).find((n) => n.id === nodeId);
      const cond = node?.conditionGroup?.conditions?.[cIdx];
      if (cond) {
        cond.value = parseConditionInputValue(rawVal, cond.operator);
      }
    }
    setBundle(next);
    setRawValueDrafts({});
    return next;
  };

  const handleRunLinter = async () => {
    if (!bundle) return;
    const effectiveBundle = flushPendingDraftValues(bundle);
    setBusyAction('lint');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/lint`, { bundle: effectiveBundle });
      if (res.data?.success) {
        setLintReport(res.data.data);
        notify(
          res.data.data.sovereignCompliancePassed
            ? '✅ Policy Linter & ca đối kháng đạt 100% — Đã mở khóa nút Publish!'
            : `❌ Phát hiện ${res.data.data.errorCount} lỗi an toàn cần khắc phục trước khi Publish.`,
          res.data.data.sovereignCompliancePassed ? 'success' : 'error'
        );
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Lỗi khi chạy Policy Linter.', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleRunDryRun = async (presetId = dryRunPresetId) => {
    if (!bundle) return;
    const effectiveBundle = flushPendingDraftValues(bundle);
    setDryRunPresetId(presetId);
    const preset = DRY_RUN_PRESETS.find((p) => p.id === presetId) || DRY_RUN_PRESETS[0];
    setBusyAction('dryrun');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/dry-run`, {
        bundle: effectiveBundle,
        procedureCode: currentProcedure?.code,
        serverFacts: preset.facts,
        clientFormData: preset.form,
      });
      if (res.data?.success) {
        setDryRunResult(res.data.data);
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Lỗi khi chạy Dry-Run Simulator.', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleSaveDraft = async () => {
    if (!bundle) return;
    const effectiveBundle = flushPendingDraftValues(bundle);
    setBusyAction('draft');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/draft`, {
        bundle: effectiveBundle,
        changeSummary: `Lưu bản nháp trên Policy Studio (${new Date().toLocaleTimeString('vi-VN')})`,
      });
      if (res.data?.success) {
        setLintReport(res.data.data.lintReport || null);
        await loadTenantDetail(selectedTenantCode);
        notify('Đã lưu bản nháp DRAFT thành công!', 'success');
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Cần vai trò Cán bộ / Lãnh đạo (STAFF/DEAN) để lưu bản nháp.', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handlePublish = async () => {
    if (!bundle) return;
    const effectiveBundle = flushPendingDraftValues(bundle);
    setBusyAction('publish');
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/publish`, {
        bundle: effectiveBundle,
        changeSummary: `Xuất bản phiên bản quy chế mới cho ${selectedTenantCode}`,
      });
      if (res.data?.success) {
        await loadInitialData();
        notify(`🚀 Đã Publish phiên bản ${res.data.data.published.version} (Ghi dấu vết SHA-256)!`, 'success');
      }
    } catch (err) {
      if (err.response?.data?.lintReport) {
        setLintReport(err.response.data.lintReport);
      }
      notify(err.response?.data?.message || 'Không thể Publish (kiểm tra quyền STAFF/DEAN hoặc lỗi Policy Linter).', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleRollback = async (versionId) => {
    setBusyAction(`rollback-${versionId}`);
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/rollback`, {
        targetVersionId: versionId,
      });
      if (res.data?.success) {
        await loadInitialData();
        notify(`↩️ Đã Rollback thành công về ${res.data.data.version} (Đã ghi Audit SHA-256)!`, 'success');
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Rollback thất bại (cần quyền STAFF/DEAN).', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleSendTestEmail = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const target = testEmailTo.trim();
    if (!target || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      const msg = 'Vui lòng nhập địa chỉ email hợp lệ trước khi gửi thử.';
      setTestEmailStatus({ ok: false, text: msg });
      notify(msg, 'error');
      return;
    }
    setBusyAction('test_email');
    setTestEmailStatus(null);
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/test-email`, {
        toEmail: target,
        sampleDecision: testEmailDecision,
      });
      if (res.data?.success) {
        const msg = `Đã gửi mẫu [${testEmailDecision}] của ${tenantDetail?.name || selectedTenantCode} tới ${res.data.data.to}`;
        setTestEmailStatus({ ok: true, text: msg, messageId: res.data.data.messageId });
        notify(`📧 ${msg}`, 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Gửi thử email thất bại (kiểm tra cấu hình SMTP hoặc quyền STAFF/DEAN).';
      setTestEmailStatus({ ok: false, text: msg });
      notify(msg, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleSaveTenantInfo = async () => {
    if (!bundle) return;
    setBusyAction('tenant_meta');
    try {
      const res = await api.patch(`/policy-studio/tenants/${selectedTenantCode}`, {
        name: bundle.tenantName,
        contactUnit: bundle.contactUnit,
        settings: tenantSettings,
      });
      if (res.data?.success) {
        const updated = res.data.data;
        // Chỉ cập nhật metadata state (không reload toàn bộ trang để không mất sửa đổi chưa lưu ở requiredFields / ruleNodes)
        setTenantDetail((prev) => (prev ? { ...prev, name: updated.name, contactUnit: updated.contactUnit, settings: updated.settings } : prev));
        setTenants((prev) =>
          prev.map((t) =>
            t.code === selectedTenantCode ? { ...t, name: updated.name, contactUnit: updated.contactUnit, settings: updated.settings } : t
          )
        );
        notify('✅ Đã lưu thông tin Đơn vị & Cấu hình SLA/Email (bản ACTIVE giữ nguyên bất biến SHA-256)!', 'success');
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Cần vai trò Cán bộ (STAFF/DEAN) để cập nhật thông tin đơn vị.', 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handlePdfFileSelected = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    if (file.name.toLowerCase().endsWith('.txt')) {
      reader.onload = () => {
        setPdfRawText(String(reader.result || ''));
        setPdfFileInfo({ name: file.name, base64: '' });
      };
      reader.readAsText(file, 'utf-8');
    } else {
      reader.onload = () => {
        const resultStr = String(reader.result || '');
        const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
        setPdfFileInfo({ name: file.name, base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const parseConditionInputValue = (raw, operator) => {
    if (operator === 'in' || operator === 'not_in') {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const trimmed = raw.trim();
    if (trimmed === 'true' || trimmed === 'false') return trimmed === 'true';
    if (trimmed !== '' && Number.isFinite(Number(trimmed))) return Number(trimmed);
    return raw;
  };

  const handlePdfToPolicy = async () => {
    setPdfLoading(true);
    setPdfResult(null);
    try {
      const res = await api.post(`/policy-studio/tenants/${selectedTenantCode}/pdf-to-policy`, {
        rawText: pdfRawText,
        fileBase64: pdfFileInfo?.base64 || '',
        fileName: pdfFileInfo?.name || `${selectedTenantCode}_quy_che.pdf`,
      });
      if (res.data?.success) {
        setPdfResult(res.data.data);
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Lỗi phân tích PDF Quy chế (cần vai trò STAFF/DEAN).', 'error');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleApplyCopilotDraft = () => {
    if (!pdfResult?.draftProcedure) return;
    setBundle((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.procedures = [...(next.procedures || []), pdfResult.draftProcedure];
      return next;
    });
    setSelectedProcIndex((bundle?.procedures?.length || 0));
    setSelectedNodeId(pdfResult.draftProcedure.ruleNodes?.[0]?.id || null);
    setLintReport(null);
    setPdfModalOpen(false);
    notify('✨ Đã nạp thủ tục & RuleNodes từ PDF-to-Policy Copilot vào bản nháp! Hãy bấm Kiểm tra An toàn (Policy Linter).', 'success');
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Đang tải SovGate AI Dynamic Policy Studio...
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto p-4 sm:p-6 space-y-4">
      {/* Header Banner + Tenant Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B3B82] text-white text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              SovGate AI · Dynamic Policy Studio
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
              DEMO SANDBOX · VNPT AI Ready
            </span>
            {tenantDetail?.policyVersions?.find((v) => v.status === 'ACTIVE') && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ACTIVE: {tenantDetail.policyVersions.find((v) => v.status === 'ACTIVE').version}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600">
            Cấu hình quy chế động đa đơn vị, kiểm thử đối kháng Policy Linter & bóc tách PDF Quy chế trong 60 giây (Zero-Code cho cán bộ nghiệp vụ).
          </p>
        </div>

        {/* 3-Tenant Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Đơn vị (Tenant):</span>
          {tenants.map((t) => {
            const active = t.code === selectedTenantCode;
            return (
              <button
                key={t.code}
                onClick={() => handleSelectTenant(t.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                }`}
              >
                {t.code === 'hutech' ? '🎓 HUTECH (4 năm)' : t.code === 'ump_hcm' ? '🏥 ĐH Y Dược (6 năm)' : '🏛️ Một cửa Phường'}
              </button>
            );
          })}
        </div>
      </div>

      {!isStaff && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Bạn đang xem ở vai trò <strong>Sinh viên</strong> (chế độ chỉ đọc + thử Dry-Run / Linter). Chuyển sang <strong>Cán bộ PĐT (STAFF)</strong> để Lưu DRAFT, PDF-to-Policy Copilot, Publish và Rollback.
            </span>
          </div>
          {onSwitchRole && (
            <button
              onClick={() => onSwitchRole('STAFF_DAOTAO')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Chuyển nhanh sang STAFF →
            </button>
          )}
        </div>
      )}

      {banner && (
        <div
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold border flex items-center gap-2 ${
            banner.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : banner.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-blue-50 text-blue-800 border-blue-200'
          }`}
        >
          <span>{banner.text}</span>
        </div>
      )}

      {/* 4 Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'TENANT', label: 'Tab 1: Đơn vị & Thủ tục', icon: Building2 },
            { id: 'PIPELINE', label: 'Tab 2: Policy Pipeline, Linter & Dry-Run', icon: GitBranch },
            { id: 'QUEUE', label: 'Tab 3: Hàng chờ, Incident & Timeline', icon: ClipboardList },
            { id: 'VERSIONS', label: 'Tab 4: Phiên bản & Audit SHA-256', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = studioTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStudioTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active ? 'bg-[#0B3B82] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pr-1">
          <button
            onClick={handleSaveDraft}
            disabled={!isStaff || busyAction === 'draft'}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            {busyAction === 'draft' ? 'Đang lưu...' : 'Lưu DRAFT'}
          </button>
          <button
            onClick={handlePublish}
            disabled={!isStaff || !lintReport?.sovereignCompliancePassed || busyAction === 'publish'}
            title={!lintReport?.sovereignCompliancePassed ? 'Phải chạy Policy Linter đạt 3/3 ca đối kháng trước khi Publish' : 'Xuất bản bản ACTIVE'}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{busyAction === 'publish' ? 'Đang Publish...' : 'Publish ACTIVE'}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: ĐƠN VỊ & THỦ TỤC (TENANT & DYNAMIC FORM)                       */}
      {/* ===================================================================== */}
      {studioTab === 'TENANT' && bundle && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Thông tin Đơn vị ({selectedTenantCode})</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tên đơn vị</label>
              <input
                value={bundle.tenantName || ''}
                onChange={(e) => {
                  setBundle({ ...bundle, tenantName: e.target.value });
                  setLintReport(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Bộ phận tiếp nhận (contactUnit)</label>
              <input
                value={bundle.contactUnit || ''}
                onChange={(e) => {
                  setBundle({ ...bundle, contactUnit: e.target.value });
                  setLintReport(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">SLA (ngày làm việc)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={tenantSettings.slaBusinessDays}
                  onChange={(e) => setTenantSettings({ ...tenantSettings, slaBusinessDays: Number(e.target.value) || 1 })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Giờ trả kết quả</label>
                <input
                  value={tenantSettings.workingHours}
                  onChange={(e) => setTenantSettings({ ...tenantSettings, workingHours: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={tenantSettings.emailNotificationEnabled}
                onChange={(e) => setTenantSettings({ ...tenantSettings, emailNotificationEnabled: e.target.checked })}
              />
              <span>Bật gửi Email thông báo SMTP (Phase 2)</span>
            </label>
            <button
              onClick={handleSaveTenantInfo}
              disabled={!isStaff || busyAction === 'tenant_meta'}
              className="w-full py-2 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              {busyAction === 'tenant_meta' ? 'Đang lưu thông tin...' : 'Lưu thông tin Đơn vị'}
            </button>

            {/* Phase 2: Gửi thử Email cấu hình SMTP */}
            <form onSubmit={handleSendTestEmail} className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-bold text-slate-700">
                Kiểm thử Email SMTP — mẫu [{tenantDetail?.name || selectedTenantCode}]
              </div>
              <div className="flex gap-1.5">
                <input
                  type="email"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="Email nhận thử (VD: sv@gmail.com)"
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={testEmailDecision}
                  onChange={(e) => setTestEmailDecision(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                >
                  <option value="APPROVE">APPROVE</option>
                  <option value="REJECT">REJECT</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={!isStaff || busyAction === 'test_email'}
                className="w-full py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                {busyAction === 'test_email' ? 'Đang gửi email...' : '📧 Gửi thử Email cấu hình'}
              </button>
              {!tenantSettings.emailNotificationEnabled && (
                <div className="text-[10px] text-slate-500">
                  * Nút gửi thử luôn chạy để kiểm tra kết nối SMTP, độc lập với công tắc gửi tự động phía trên.
                </div>
              )}
              {testEmailStatus && (
                <div
                  className={`p-2 rounded-lg text-[11px] border ${
                    testEmailStatus.ok
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  <div className="font-semibold">{testEmailStatus.ok ? '✅ ' : '❌ '}{testEmailStatus.text}</div>
                  {testEmailStatus.messageId && (
                    <div className="text-[10px] font-mono opacity-80 truncate">MessageID: {testEmailStatus.messageId}</div>
                  )}
                </div>
              )}
            </form>
            <div className="pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700 mb-2">Danh sách Thủ tục ({bundle.procedures?.length || 0})</div>
              <div className="space-y-1.5">
                {(bundle.procedures || []).map((proc, idx) => (
                  <button
                    key={proc.code}
                    onClick={() => {
                      setSelectedProcIndex(idx);
                      setSelectedNodeId(proc.ruleNodes?.[0]?.id || null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                      idx === selectedProcIndex ? 'bg-blue-50 border-blue-400 text-blue-900 font-bold' : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>{proc.name}</div>
                    <div className="text-[10px] font-mono text-slate-400">{proc.code} · {proc.ruleNodes?.length || 0} mốc check</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Biểu mẫu Động (requiredFields) — {currentProcedure?.name}</h3>
              <button
                onClick={() =>
                  updateCurrentProcedure((proc) => {
                    proc.requiredFields = [
                      ...(proc.requiredFields || []),
                      { key: `field_${Date.now().toString().slice(-3)}`, label: 'Trường mới', type: 'text', required: true },
                    ];
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm trường
              </button>
            </div>
            <div className="space-y-2">
              {(currentProcedure?.requiredFields || []).map((field, fIdx) => (
                <div key={fIdx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                  <input
                    value={field.key}
                    onChange={(e) =>
                      updateCurrentProcedure((proc) => {
                        proc.requiredFields[fIdx].key = e.target.value;
                      })
                    }
                    placeholder="key"
                    className="col-span-3 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                  />
                  <input
                    value={field.label}
                    onChange={(e) =>
                      updateCurrentProcedure((proc) => {
                        proc.requiredFields[fIdx].label = e.target.value;
                      })
                    }
                    placeholder="Nhãn hiển thị"
                    className="col-span-4 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                  <select
                    value={field.type}
                    onChange={(e) =>
                      updateCurrentProcedure((proc) => {
                        proc.requiredFields[fIdx].type = e.target.value;
                      })
                    }
                    className="col-span-3 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="text">text</option>
                    <option value="number">number</option>
                    <option value="select">select</option>
                    <option value="date">date</option>
                    <option value="file_ocr">file_ocr (VNPT OCR)</option>
                  </select>
                  <label className="col-span-1 flex items-center justify-center text-[11px] gap-1">
                    <input
                      type="checkbox"
                      checked={Boolean(field.required)}
                      onChange={(e) =>
                        updateCurrentProcedure((proc) => {
                          proc.requiredFields[fIdx].required = e.target.checked;
                        })
                      }
                    />
                  </label>
                  <button
                    onClick={() =>
                      updateCurrentProcedure((proc) => {
                        proc.requiredFields.splice(fIdx, 1);
                      })
                    }
                    className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: POLICY PIPELINE STUDIO (3 CỘT) + LINTER + DRY-RUN              */}
      {/* ===================================================================== */}
      {studioTab === 'PIPELINE' && currentProcedure && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* CỘT TRÁI (30% -> 4 cols): Danh sách mốc check & nút PDF-to-Policy */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <button
              onClick={() => setPdfModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0B3B82] to-indigo-600 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>✨ Nhập từ PDF Quy chế (VNPT SmartReader)</span>
            </button>

            {/* Dropdown chọn Thủ tục ngay trên Tab 2 */}
            {(bundle?.procedures?.length || 0) > 0 && (
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Thủ tục đang cấu hình ({bundle.procedures.length})
                </label>
                <select
                  value={selectedProcIndex}
                  onChange={(e) => {
                    const nextIdx = Number(e.target.value);
                    flushPendingDraftValues(bundle);
                    setSelectedProcIndex(nextIdx);
                    setSelectedNodeId(bundle.procedures?.[nextIdx]?.ruleNodes?.[0]?.id || null);
                    setDryRunResult(null);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                >
                  {bundle.procedures.map((proc, idx) => (
                    <option key={`${proc.code}-${idx}`} value={idx}>
                      {proc.name} ({proc.code})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div className="text-xs font-bold text-slate-800">Chuỗi Mốc Kiểm Tra ({sortedNodes.length})</div>
              <button
                onClick={handleAddNode}
                className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Thêm mốc
              </button>
            </div>

            <div className="space-y-2">
              {sortedNodes.map((node, index) => {
                const isSelected = selectedNode?.id === node.id;
                const st = DECISION_STYLES[node.onMatch?.decision] || DECISION_STYLES.ESCALATE_TO_STAFF;
                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected ? 'border-blue-500 bg-blue-50/50 shadow-2xs' : 'border-slate-200 bg-white hover:border-slate-300'
                    } ${node.enabled === false ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">#{node.order}</span>
                          <span className="truncate">{node.label}</span>
                          {node.onMatch?.nonBypassable && <Lock className="w-3 h-3 text-rose-600 shrink-0" title="Non-Bypassable" />}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${st.badge}`}>
                            {node.onMatch?.decision}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate">{node.sourceClause || 'Chưa gắn Điều/Khoản'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleMoveNode(node.id, -1)}
                          disabled={index === 0}
                          className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveNode(node.id, 1)}
                          disabled={index === sortedNodes.length - 1}
                          className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteNode(node.id)}
                          className="p-1 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Mốc cuối mặc định */}
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 text-xs">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đủ điều kiện → PRECHECK_PASSED</span>
                </div>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Sẵn sàng xác nhận nộp hồ sơ (quyết định APPROVED chính thức do Cán bộ xác nhận theo Nguyên tắc D2).
                </p>
              </div>
            </div>
          </div>

          {/* CỘT GIỮA (40% -> 4 cols): Form chỉnh sửa mốc đang chọn */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Chi tiết Mốc Kiểm Tra</h3>
            {selectedNode ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Tên mốc</label>
                  <input
                    value={selectedNode.label || ''}
                    onChange={(e) => updateSelectedNode((n) => { n.label = e.target.value; })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Trích dẫn Điều / Khoản nguồn (sourceClause)</label>
                  <input
                    value={selectedNode.sourceClause || ''}
                    onChange={(e) => updateSelectedNode((n) => { n.sourceClause = e.target.value; })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                {/* Tổ hợp điều kiện AND / OR */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700">Tổ hợp điều kiện (FACT_CATALOG)</span>
                    <select
                      value={selectedNode.conditionGroup?.logic || 'AND'}
                      onChange={(e) =>
                        updateSelectedNode((n) => {
                          if (!n.conditionGroup) n.conditionGroup = { logic: 'AND', conditions: [] };
                          n.conditionGroup.logic = e.target.value;
                        })
                      }
                      className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-bold"
                    >
                      <option value="AND">Thỏa TẤT CẢ (AND)</option>
                      <option value="OR">Thỏa BẤT KỲ (OR)</option>
                    </select>
                  </div>

                  {(selectedNode.conditionGroup?.conditions || []).map((cond, cIdx) => {
                    const draftKey = `${selectedNode.id}:${cIdx}`;
                    const displayValue =
                      rawValueDrafts[draftKey] !== undefined
                        ? rawValueDrafts[draftKey]
                        : Array.isArray(cond.value)
                        ? cond.value.join(', ')
                        : String(cond.value ?? '');
                    return (
                      <div key={cIdx} className="space-y-1.5 bg-white p-2 rounded-lg border border-slate-200">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={cond.fact}
                            onChange={(e) =>
                              updateSelectedNode((n) => {
                                n.conditionGroup.conditions[cIdx].fact = e.target.value;
                              })
                            }
                            className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                          >
                            {catalog.facts.map((f) => (
                              <option key={f.key} value={f.key}>
                                {f.key} — {f.label}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              setRawValueDrafts({});
                              updateSelectedNode((n) => {
                                if ((n.conditionGroup?.conditions?.length || 0) > 1) {
                                  n.conditionGroup.conditions.splice(cIdx, 1);
                                }
                              });
                            }}
                            disabled={(selectedNode.conditionGroup?.conditions?.length || 0) <= 1}
                            title="Xóa điều kiện này"
                            className="p-1 rounded text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex gap-1.5">
                          <select
                            value={cond.operator}
                            onChange={(e) => {
                              const newOp = e.target.value;
                              updateSelectedNode((n) => {
                                n.conditionGroup.conditions[cIdx].operator = newOp;
                                n.conditionGroup.conditions[cIdx].value = parseConditionInputValue(displayValue, newOp);
                              });
                            }}
                            className="w-1/2 rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                          >
                            {catalog.operators.map((op) => (
                              <option key={op.id} value={op.id}>{op.label}</option>
                            ))}
                          </select>
                          <input
                            value={displayValue}
                            onChange={(e) => {
                              const raw = e.target.value;
                              setRawValueDrafts((prev) => ({ ...prev, [draftKey]: raw }));
                            }}
                            onBlur={(e) => {
                              const raw = e.target.value;
                              updateSelectedNode((n) => {
                                const op = n.conditionGroup.conditions[cIdx].operator;
                                n.conditionGroup.conditions[cIdx].value = parseConditionInputValue(raw, op);
                              });
                              setRawValueDrafts((prev) => {
                                const next = { ...prev };
                                delete next[draftKey];
                                return next;
                              });
                            }}
                            className="w-1/2 rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                            placeholder={cond.operator === 'in' || cond.operator === 'not_in' ? 'VD: RESERVED, DROPPED_OUT' : 'Giá trị ngưỡng'}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={() =>
                      updateSelectedNode((n) => {
                        if (!n.conditionGroup) n.conditionGroup = { logic: 'AND', conditions: [] };
                        n.conditionGroup.conditions.push({ fact: 'finance.hasValidExtension', operator: '==', value: false });
                      })
                    }
                    className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    + Thêm điều kiện AND/OR
                  </button>
                </div>

                {/* Hành động đầu ra */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Quyết định tiền kiểm</label>
                    <select
                      value={selectedNode.onMatch?.decision || 'ESCALATE_TO_STAFF'}
                      onChange={(e) => updateSelectedNode((n) => { n.onMatch.decision = e.target.value; })}
                      className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                    >
                      {Object.keys(DECISION_STYLES).map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col justify-end gap-1.5 pb-1">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedNode.onMatch?.nonBypassable)}
                        onChange={(e) => updateSelectedNode((n) => { n.onMatch.nonBypassable = e.target.checked; })}
                      />
                      <span>🔒 Khóa Non-Bypassable</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedNode.enabled !== false}
                        onChange={(e) => updateSelectedNode((n) => { n.enabled = e.target.checked; })}
                      />
                      <span>Bật mốc này</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Câu phản hồi mẫu (messageTemplate)</label>
                  <textarea
                    rows={3}
                    value={selectedNode.onMatch?.messageTemplate || ''}
                    onChange={(e) => updateSelectedNode((n) => { n.onMatch.messageTemplate = e.target.value; })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Chọn một mốc bên trái để chỉnh sửa.</p>
            )}
          </div>

          {/* CỘT PHẢI (30% -> 4 cols): Live Flow Stepper + Policy Linter + Dry-Run */}
          <div className="lg:col-span-4 space-y-4">
            {/* Live Flow Stepper CSS */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Sơ đồ Luồng Thực Thi (Live Flow Stepper)</div>
              <div className="space-y-1.5">
                {sortedNodes.filter((n) => n.enabled !== false).map((node, i) => {
                  const st = DECISION_STYLES[node.onMatch?.decision] || DECISION_STYLES.ESCALATE_TO_STAFF;
                  return (
                    <div key={node.id} className="flex items-center gap-2 text-xs">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${st.dot}`} />
                      <div className="flex-1 truncate font-medium text-slate-700">
                        {i + 1}. {node.label}
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${st.badge}`}>
                        {node.onMatch?.decision}
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center gap-2 text-xs pt-1 border-t border-slate-100">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0 bg-emerald-500" />
                  <div className="flex-1 font-bold text-emerald-800">Đạt toàn bộ mốc check</div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold border bg-emerald-100 text-emerald-800 border-emerald-300">
                    PRECHECK_PASSED
                  </span>
                </div>
              </div>
            </div>

            {/* Policy Linter & 3 Ca Đối Kháng + Phase 7 Impact Simulator */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-900">Policy Linter &amp; Mô phỏng Tác động</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSimulateImpact()}
                    disabled={!isStaff || impactLoading}
                    className="px-2.5 py-1 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 text-[11px] font-bold cursor-pointer disabled:opacity-40"
                  >
                    Mô phỏng Tác động
                  </button>
                  <button
                    onClick={handleRunLinter}
                    disabled={busyAction === 'lint'}
                    className="px-2.5 py-1 rounded-lg bg-[#0B3B82] hover:bg-blue-900 text-white text-[11px] font-bold cursor-pointer flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{busyAction === 'lint' ? 'Đang quét...' : 'Kiểm tra An toàn'}</span>
                  </button>
                </div>
              </div>

              {lintReport ? (
                <div className="space-y-2">
                  <div
                    className={`p-2 rounded-lg text-xs font-bold border flex items-center gap-2 ${
                      lintReport.sovereignCompliancePassed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    {lintReport.sovereignCompliancePassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{lintReport.badge}</span>
                  </div>

                  {lintReport.errors?.length > 0 && (
                    <div className="space-y-1">
                      {lintReport.errors.map((e, idx) => (
                        <div key={idx} className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded border border-rose-200">
                          {e.message}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1">
                    {(lintReport.adversarialTests || []).map((t) => (
                      <div key={`${t.procedureCode || 'p'}-${t.id}`} className="text-[11px] flex items-start gap-1.5 bg-slate-50 p-2 rounded border border-slate-200">
                        <span>{t.passed ? '✅' : '❌'}</span>
                        <div>
                          <div className="font-bold text-slate-800">{t.name}</div>
                          <div className="text-slate-500">{t.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">Bấm "Kiểm tra An toàn" để quét lỗi thứ tự và chạy 3 ca kiểm thử đối kháng trước khi Publish.</p>
              )}
            </div>

            {/* Dry-Run Simulator */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">Dry-Run Simulator (Thử nghiệm tức thì)</div>
              <div className="flex gap-2">
                <select
                  value={dryRunPresetId}
                  onChange={(e) => setDryRunPresetId(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {DRY_RUN_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
                <button
                  onClick={() => handleRunDryRun(dryRunPresetId)}
                  disabled={busyAction === 'dryrun'}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Chạy
                </button>
              </div>

              {dryRunResult && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded font-bold border text-[11px] ${(DECISION_STYLES[dryRunResult.decision] || DECISION_STYLES.ESCALATE_TO_STAFF).badge}`}>
                      {dryRunResult.decision}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{dryRunResult.durationMs}ms</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{dryRunResult.message}</p>
                  {dryRunResult.sourceClause && (
                    <div className="text-[11px] text-blue-700 font-medium">Trích dẫn: {dryRunResult.sourceClause}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: HÀNG CHỜ HỒ SƠ, INCIDENT RECOVERY & CASECHECK TIMELINE         */}
      {/* ===================================================================== */}
      {studioTab === 'QUEUE' && (
        <div className="space-y-4">
          <IncidentRecoveryPanel
            tenantCode={selectedTenantCode}
            isStaff={isStaff}
            onRecovered={() => loadQueuePetitions(selectedTenantCode)}
          />

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Hàng chờ Hồ sơ, Incident Recovery & CaseCheck Timeline</h3>
              <p className="text-xs text-slate-500">
                Áp dụng Nguyên tắc D2: Hồ sơ thiếu căn cứ nguồn giữ ở WAITING_SOURCE (không từ chối oan); mọi quyết định APPROVE / REJECT do cán bộ có thẩm quyền xác nhận.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => loadQueuePetitions(selectedTenantCode)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Tải lại
              </button>
              {onSwitchTab && (
                <button
                  onClick={() => onSwitchTab('STAFF_ESCALATION')}
                  className="px-3 py-1.5 rounded-lg bg-[#0B3B82] text-white text-xs font-bold cursor-pointer"
                >
                  Mở màn hình Duyệt đơn chi tiết →
                </button>
              )}
            </div>
          </div>

          {petitions.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-600 bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-1">
              <div className="font-bold text-slate-800">
                Hàng chờ của đơn vị [{selectedTenantCode}] hiện chưa có hồ sơ nào
              </div>
              <p className="text-[11px] text-slate-500">
                Dữ liệu được truy vấn cô lập theo đúng mã đơn vị từ cơ sở dữ liệu (Strict Tenant Isolation).
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2 px-3">Mã hồ sơ</th>
                    <th className="py-2 px-3">Người nộp</th>
                    <th className="py-2 px-3">Thủ tục</th>
                    <th className="py-2 px-3">Phiên bản quy chế</th>
                    <th className="py-2 px-3">Trạng thái</th>
                    <th className="py-2 px-3">Quyết định tiền kiểm</th>
                    <th className="py-2 px-3 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {petitions.slice(0, 15).map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedQueuePetition(p)}
                      className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{p.requestCode}</td>
                      <td className="py-2.5 px-3">{p.student?.fullName || p.studentId}</td>
                      <td className="py-2.5 px-3">{p.procedureName || p.requestType?.name || 'Thủ tục'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">{p.pinnedPolicyVersion || p.policyVersion || 'v1.0'}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">{p.decision || '—'}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedQueuePetition(p);
                          }}
                          className="px-2.5 py-1 rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold cursor-pointer"
                        >
                          Xem hồ sơ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MODAL XEM CHI TIẾT HỒ SƠ THEO PINNED SCHEMA (IMMUTABLE SCHEMA RENDERING) */}
          {selectedQueuePetition && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
              onClick={() => setSelectedQueuePetition(null)}
            >
              <div
                className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        Chi tiết hồ sơ {selectedQueuePetition.requestCode}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        Immutable Schema: {selectedQueuePetition.pinnedPolicyVersion || selectedQueuePetition.policyVersion || 'v1.0'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {selectedQueuePetition.procedureName || selectedQueuePetition.requestType?.name || 'Thủ tục'} — Người nộp:{' '}
                      <span className="font-semibold text-slate-800">
                        {selectedQueuePetition.student?.fullName || selectedQueuePetition.studentId}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedQueuePetition(null)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-4 text-xs">
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900">
                    Biểu mẫu này được dựng lại từ đúng cấu trúc trường dữ liệu của phiên bản quy chế{' '}
                    <span className="font-mono font-bold">
                      {selectedQueuePetition.pinnedPolicyVersion || selectedQueuePetition.policyVersion || 'v1.0'}
                    </span>{' '}
                    tại thời điểm nộp (chống vỡ dữ liệu khi đơn vị xuất bản phiên bản mới).
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Dữ liệu người nộp theo trường đã ghim ({selectedQueuePetition.pinnedRequiredFields?.length || 0} trường)
                    </div>
                    {Array.isArray(selectedQueuePetition.pinnedRequiredFields) &&
                    selectedQueuePetition.pinnedRequiredFields.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedQueuePetition.pinnedRequiredFields.map((field) => {
                          const rawVal = selectedQueuePetition.inputData?.[field.key];
                          let displayVal = '—';
                          if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
                            if (typeof rawVal === 'object') {
                              displayVal = rawVal.fileName
                                ? `${rawVal.fileName}${rawVal.extractedSummary ? ` (${rawVal.extractedSummary})` : ''}`
                                : JSON.stringify(rawVal);
                            } else {
                              displayVal = String(rawVal);
                            }
                          }
                          return (
                            <div key={field.key} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
                              <div className="text-[11px] font-semibold text-slate-500">
                                {field.label}{' '}
                                <span className="font-mono text-[10px] text-slate-400">({field.key})</span>
                              </div>
                              <div className="text-xs font-semibold text-slate-900 mt-1 break-words">{displayVal}</div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 overflow-x-auto">
                        {JSON.stringify(selectedQueuePetition.inputData || {}, null, 2)}
                      </pre>
                    )}
                  </div>

                  {selectedQueuePetition.escalationReason && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                      <div className="font-bold text-[11px] uppercase mb-0.5">Kết quả tiền kiểm & Căn cứ</div>
                      <div>{selectedQueuePetition.escalationReason}</div>
                    </div>
                  )}

                  {selectedQueuePetition.sha256Proof && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] font-bold text-slate-600">Chữ ký kiểm toán bất biến SHA-256</div>
                      <div className="font-mono text-[11px] text-slate-700 break-all mt-1">
                        {selectedQueuePetition.sha256Proof}
                      </div>
                    </div>
                  )}

                  {/* Phase 5: Append-only CaseCheck Timeline */}
                  <CaseCheckTimeline
                    tenantCode={selectedTenantCode}
                    requestId={selectedQueuePetition.id}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: PHIÊN BẢN QUY CHẾ, ROLLBACK 1-CLICK & AUDIT SHA-256            */}
      {/* ===================================================================== */}
      {studioTab === 'VERSIONS' && (
        <div className="space-y-4">
        <CredentialRegistryPanel
          tenantCode={selectedTenantCode}
          isStaff={isStaff}
          onOpenVerifyHash={onOpenVerifyHash}
        />
        <SovereignAuditPanel tenantCode={selectedTenantCode} isStaff={isStaff} />
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Lịch sử Phiên bản Quy chế ({selectedTenantCode}) & Audit SHA-256</h3>
              <p className="text-xs text-slate-500">Mọi phiên bản Publish / Rollback đều lưu bất biến kèm mã băm SHA-256 để chống hồi tố.</p>
            </div>
            {onSwitchTab && (
              <button
                onClick={() => onSwitchTab('AUDIT_EXPLORER')}
                className="px-3 py-1.5 rounded-lg bg-[#0B3B82] text-white text-xs font-bold cursor-pointer"
              >
                Mở Sổ cái Kiểm toán SHA-256 →
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {(tenantDetail?.policyVersions || []).map((ver) => (
              <div
                key={ver.id}
                className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900">{ver.version}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ver.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ver.status === 'DRAFT'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {ver.status}
                    </span>
                    {ver.lintReport?.sovereignCompliancePassed && (
                      <span className="text-[10px] font-bold text-emerald-700">✅ Sovereign Compliance Passed</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600">{ver.changeSummary || 'Không có ghi chú'}</div>
                  {ver.sha256Hash && (
                    <div className="text-[10px] font-mono text-slate-400 break-all">SHA-256: {ver.sha256Hash}</div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {ver.status !== 'ACTIVE' && ver.status !== 'DRAFT' && (
                    <button
                      onClick={() => handleRollback(ver.id)}
                      disabled={!isStaff || busyAction === `rollback-${ver.id}`}
                      className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Rollback 1-Click</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL PDF-TO-POLICY COPILOT (VNPT SmartReader + VNPT GenAI)           */}
      {/* ===================================================================== */}
      {pdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">PDF-to-Policy Copilot (VNPT SmartReader + VNPT GenAI)</h3>
                  <p className="text-[11px] text-slate-500">Biến văn bản quy chế giấy/PDF thành DRAFT RuleNodes kèm trích dẫn Điều/Khoản trong 60 giây.</p>
                </div>
              </div>
              <button onClick={() => setPdfModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {/* Upload tệp PDF / Ảnh / TXT thật cho VNPT SmartReader */}
              <div className="p-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs text-slate-700">
                  <div className="font-bold text-indigo-900">Tải lên tệp PDF / Ảnh Quy chế (VNPT SmartReader OCR)</div>
                  <div className="text-[11px] text-slate-500">
                    {pdfFileInfo ? `Đã chọn tệp: ${pdfFileInfo.name}` : 'Hỗ trợ .pdf, .png, .jpg, .txt (Zero-Retention — hủy file gốc ngay sau bóc tách)'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="px-3 py-1.5 rounded-lg bg-white border border-indigo-300 hover:bg-indigo-50 text-indigo-700 text-xs font-bold cursor-pointer">
                    Chọn tệp
                    <input type="file" accept=".pdf,image/*,.txt" onChange={handlePdfFileSelected} className="hidden" />
                  </label>
                  {pdfFileInfo && (
                    <button
                      onClick={() => setPdfFileInfo(null)}
                      className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                    >
                      Bỏ tệp
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Hoặc dán trực tiếp nội dung văn bản Quy chế</span>
                </label>
                <button
                  onClick={() => setPdfRawText(SAMPLE_REGULATION_TEXT)}
                  className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Nạp văn bản quy chế mẫu
                </button>
              </div>
              <textarea
                rows={6}
                value={pdfRawText}
                onChange={(e) => setPdfRawText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono leading-relaxed"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handlePdfToPolicy}
                  disabled={!isStaff || pdfLoading}
                  className="px-4 py-2 rounded-xl bg-[#0B3B82] hover:bg-blue-900 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{pdfLoading ? 'Đang bóc tách...' : 'Phân tích & Sinh DRAFT RuleNodes'}</span>
                </button>
              </div>
            </div>

            {pdfResult && (
              <div className="space-y-3 pt-2 border-t border-slate-100">
                {pdfResult.extractor === 'SANDBOX_TEXT_FALLBACK' && (
                  <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900">
                    <strong>Chế độ DEMO SANDBOX:</strong> Chưa cấu hình <code>VNPT_SMARTREADER_ENDPOINT</code> thật, hệ thống đang phân tích nội dung từ ô văn bản phía trên làm dữ liệu thay thế cho tệp tải lên.
                  </div>
                )}

                {pdfResult.externalReferenceWarning?.hasExternalReference && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">⚠️ {pdfResult.externalReferenceWarning.badge}</div>
                      <div>{pdfResult.externalReferenceWarning.warningMessage}</div>
                    </div>
                  </div>
                )}

                <div className="text-xs font-bold text-slate-800">
                  Đề xuất {pdfResult.draftProcedure?.ruleNodes?.length || 0} mốc kiểm tra ({pdfResult.source}):
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {(pdfResult.draftProcedure?.ruleNodes || []).map((n) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <div className="font-bold text-slate-900">
                        #{n.order} {n.label} <span className="text-blue-700 font-mono">[{n.onMatch?.decision}]</span>
                      </div>
                      <div className="text-[11px] text-slate-500">Nguồn: {n.sourceClause}</div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setPdfModalOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    onClick={handleApplyCopilotDraft}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Nạp vào Bản nháp Policy Studio
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Phase 7: Policy Time-Machine & Impact Simulator Modal */}
      <PolicyImpactModal
        isOpen={impactModalOpen}
        loading={impactLoading}
        applyingRuleId={applyingRuleId}
        report={impactReport}
        error={impactError}
        onClose={() => setImpactModalOpen(false)}
        includeSandbox={includeSandbox}
        onToggleSandbox={(checked) => {
          setIncludeSandbox(checked);
          handleSimulateImpact(checked);
        }}
        onApplyMitigation={handleApplySafeMitigation}
        onProceedPublish={handlePublish}
      />
    </div>
  );
}
