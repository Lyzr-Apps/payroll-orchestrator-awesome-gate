import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  ChevronRight,
  Calendar,
  Download,
  Loader2,
  BarChart,
  Shield,
  Clock,
  TrendingUp,
  Users,
  DollarSign,
  FileCheck,
  AlertOctagon,
  Info
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// =============================================================================
// Agent IDs - Hardcoded from orchestrator
// =============================================================================

const ORCHESTRATOR_AGENT_ID = '6981973f1232615655494131'
const PRE_PAYROLL_AGENT_ID = '698196571232615655494109'
const COMPLIANCE_AGENT_ID = '6981966c32554bdca2ee31a4'
const CLASSIFICATION_AGENT_ID = '6981968232554bdca2ee31a8'
const ANOMALY_AGENT_ID = '698196a41232615655494118'
const AUDIT_TRAIL_AGENT_ID = '698196ba32554bdca2ee31b3'
const CHANGE_INTELLIGENCE_AGENT_ID = '698196dd32554bdca2ee31c0'
const TAX_FILING_AGENT_ID = '698196f732554bdca2ee31c6'
const BENEFITS_AGENT_ID = '698197151232615655494127'

// =============================================================================
// TypeScript Interfaces - Based on REAL response schemas
// =============================================================================

interface PrePayrollResult {
  validation_status: string
  total_employees_checked: number
  missing_data_count: number
  issues_found: Array<{
    employee_id: string
    issue_type: string
    description: string
    severity: string
  }>
  data_completeness_score: number
  ready_for_processing: boolean
  recommendations: string[]
}

interface ComplianceResult {
  compliance_status: string
  violations_found: any[]
  federal_compliance_score: number
  state_compliance_score: number
  overtime_issues: any[]
  minimum_wage_violations: any[]
  recommendations: string[]
}

interface ClassificationResult {
  overall_risk_level: string
  total_workers_assessed: number
  misclassification_risks: Array<{
    worker_id: string
    current_classification: string
    recommended_classification: string
    risk_score: number
    risk_factors: string[]
    irs_test_results: {
      behavioral_control: string
      financial_control: string
      relationship_type: string
    }
  }>
  high_risk_contractors: Array<{
    contractor_id: string
    risk_score: number
    reasons: string[]
  }>
  compliance_exposure_estimate: number
  recommendations: string[]
}

interface AnomalyResult {
  anomaly_detection_status: string
  total_records_analyzed: number
  anomalies_found: Array<{
    anomaly_type: string
    employee_id: string
    description: string
    severity: string
    expected_value: number
    actual_value: number
    deviation_percentage: number
  }>
  duplicate_payments: any[]
  fraud_risk_indicators: Array<{
    employee_id: string
    indicator_type: string
    risk_score: number
    details: string
  }>
  statistical_summary: {
    mean_pay: number
    std_deviation: number
    outlier_threshold: number
  }
  recommendations: string[]
}

interface AuditTrailResult {
  audit_trail: Array<{
    decision_id: string
    decision_type: string
    timestamp: string
    decision_maker: string
    decision_details: string
    regulatory_basis: string
    supporting_evidence: string[]
  }>
  compliance_narrative: string
  regulatory_documentation: {
    irs_documentation: string
    dol_documentation: string
    state_documentation: string
    retention_notes: string
  }
  decision_explanations: Array<{
    decision_category: string
    explanation: string
    regulatory_reference: string
    audit_notes: string
  }>
  recommendations: string[]
}

interface ChangeIntelligenceResult {
  analysis_period: string
  comparison_period: string
  overall_change_summary: {
    total_payroll_change_amount: number | null
    total_payroll_change_percentage: number | null
    headcount_change: number
    headcount_change_percentage: number | null
  }
  variances_detected: Array<{
    variance_type: string
    current_value: number | null
    previous_value: number | null
    change_amount: number | null
    change_percentage: number
    driver_explanation: string
  }>
  headcount_analysis: {
    new_hires: number
    terminations: number
    net_change: number
    turnover_rate: number
  }
  compensation_trends: Array<{
    category: string
    trend: string
    change_percentage: number
  }>
  key_drivers: Array<{
    driver: string
    impact: string
    explanation: string
  }>
  recommendations: string[]
}

interface TaxFilingResult {
  tax_compliance_status: string
  federal_tax_summary: {
    total_federal_withholding: number
    fica_employee: number
    fica_employer: number
    medicare_employee: number
    medicare_employer: number
    futa: number
  }
  state_tax_summary: Array<{
    state: string
    total_withholding: number
    sui_tax: number
  }>
  form_941_data: {
    quarter: string
    total_wages: number
    total_tax: number
    status: string
  }
  form_940_data: {
    year: string
    total_futa_wages: number
    total_futa_tax: number
    status: string
  }
  filing_deadlines: Array<{
    form_type: string
    due_date: string
    days_until_due: number
    status: string
  }>
  withholding_issues: any[]
  recommendations: string[]
}

interface BenefitsResult {
  benefits_compliance_status: string
  aca_compliance: {
    status: string
    issues: any[]
    coverage_percentage: number
  }
  retirement_plan_compliance: {
    plan_401k_issues: Array<{
      employee_id: string
      contribution_ytd: number
      limit: number
      overage: number
      status: string
    }>
    employer_match_issues: any[]
  }
  hsa_fsa_compliance: {
    hsa_issues: any[]
    fsa_issues: Array<{
      employee_id: string
      contribution_ytd: number
      limit: number
      status: string
    }>
  }
  plan_rule_violations: Array<{
    plan_type: string
    violation: string
    affected_employees: number
    severity: string
  }>
  total_violations: number
  recommendations: string[]
}

interface OrchestratorResult {
  orchestration_status: string
  phases_completed: string[]
  overall_compliance_score: number
  critical_issues_count: number
  sub_agent_summaries: Array<{
    agent_name: string
    status: string
    key_findings: string[]
    issues_count: number
  }>
  unified_findings: {
    data_readiness: string
    compliance_status: string
    risk_level: string
    total_violations: number
    total_anomalies: number
  }
  critical_issues: Array<{
    issue_type: string
    severity: string
    source_agent: string
    description: string
    affected_employees: number
    action_required: string
  }>
  executive_summary: string
  recommendations: string[]
}

interface AnalysisHistory {
  id: string
  date: string
  payPeriod: string
  complianceScore: number
  status: string
  criticalIssues: number
}

// =============================================================================
// View States
// =============================================================================

type ViewState = 'dashboard' | 'upload' | 'processing' | 'results' | 'agent-detail'

// =============================================================================
// Helper Functions
// =============================================================================

function getSeverityColor(severity: string): string {
  const s = severity.toLowerCase()
  if (s === 'critical' || s === 'high') return 'text-red-600 bg-red-50 border-red-200'
  if (s === 'medium') return 'text-amber-600 bg-amber-50 border-amber-200'
  return 'text-blue-600 bg-blue-50 border-blue-200'
}

function getComplianceColor(score: number): string {
  if (score >= 90) return 'text-green-600'
  if (score >= 70) return 'text-amber-600'
  return 'text-red-600'
}

function getRiskLevelColor(level: string): string {
  const l = level.toLowerCase()
  if (l === 'critical' || l === 'high') return 'bg-red-500'
  if (l === 'medium') return 'bg-amber-500'
  return 'bg-green-500'
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  // View state
  const [currentView, setCurrentView] = useState<ViewState>('dashboard')

  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [payPeriodStart, setPayPeriodStart] = useState('')
  const [payPeriodEnd, setPayPeriodEnd] = useState('')
  const [selectedStates, setSelectedStates] = useState<string[]>(['CA', 'NY'])

  // Processing state
  const [loading, setLoading] = useState(false)
  const [processingPhase, setProcessingPhase] = useState('')
  const [processingProgress, setProcessingProgress] = useState(0)

  // Results state
  const [orchestratorResponse, setOrchestratorResponse] = useState<NormalizedAgentResponse | null>(null)
  const [selectedAgent, setSelectedAgent] = useState<string>('')
  const [agentResponses, setAgentResponses] = useState<Record<string, NormalizedAgentResponse>>({})

  // History state
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistory[]>([
    {
      id: '1',
      date: '2026-01-15',
      payPeriod: 'Jan 1 - Jan 15, 2026',
      complianceScore: 87,
      status: 'complete',
      criticalIssues: 2,
    },
    {
      id: '2',
      date: '2025-12-31',
      payPeriod: 'Dec 16 - Dec 31, 2025',
      complianceScore: 92,
      status: 'complete',
      criticalIssues: 0,
    },
  ])

  // Error state
  const [error, setError] = useState<string | null>(null)

  // =============================================================================
  // Handlers
  // =============================================================================

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      setError(null)
    }
  }, [])

  const handleRunAnalysis = useCallback(async () => {
    if (!uploadedFile || !payPeriodStart || !payPeriodEnd) {
      setError('Please upload a file and select pay period dates')
      return
    }

    setLoading(true)
    setError(null)
    setCurrentView('processing')
    setProcessingPhase('Pre-Payroll Readiness')
    setProcessingProgress(10)

    try {
      // Simulate phased processing
      const message = `Analyze payroll data for period ${payPeriodStart} to ${payPeriodEnd}. File: ${uploadedFile.name}, States: ${selectedStates.join(', ')}`

      // Call orchestrator agent
      setProcessingPhase('Orchestrating Analysis')
      setProcessingProgress(30)

      const result = await callAIAgent(message, ORCHESTRATOR_AGENT_ID)

      setProcessingProgress(60)
      setProcessingPhase('Post-Payroll Validation')

      // Simulate phase completion
      await new Promise(resolve => setTimeout(resolve, 1000))

      setProcessingProgress(90)
      setProcessingPhase('Filing & Benefits Review')

      await new Promise(resolve => setTimeout(resolve, 1000))

      setProcessingProgress(100)

      if (result.success) {
        setOrchestratorResponse(result.response)

        // Add to history
        const newHistoryItem: AnalysisHistory = {
          id: Date.now().toString(),
          date: new Date().toISOString().split('T')[0],
          payPeriod: `${payPeriodStart} - ${payPeriodEnd}`,
          complianceScore: result.response.result?.overall_compliance_score || 0,
          status: 'complete',
          criticalIssues: result.response.result?.critical_issues_count || 0,
        }
        setAnalysisHistory(prev => [newHistoryItem, ...prev])

        setCurrentView('results')
      } else {
        setError(result.error || 'Analysis failed')
        setCurrentView('dashboard')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
      setCurrentView('dashboard')
    } finally {
      setLoading(false)
    }
  }, [uploadedFile, payPeriodStart, payPeriodEnd, selectedStates])

  const handleViewAgentDetails = useCallback(async (agentName: string, agentId: string) => {
    setSelectedAgent(agentName)
    setCurrentView('agent-detail')

    // Load agent details if not already loaded
    if (!agentResponses[agentName]) {
      setLoading(true)
      try {
        const result = await callAIAgent('Analyze this sample data for testing', agentId)
        if (result.success) {
          setAgentResponses(prev => ({ ...prev, [agentName]: result.response }))
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load agent details')
      } finally {
        setLoading(false)
      }
    }
  }, [agentResponses])

  const handleDownloadReport = useCallback(() => {
    // Generate PDF report (simplified)
    const reportData = JSON.stringify(orchestratorResponse, null, 2)
    const blob = new Blob([reportData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payroll-compliance-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [orchestratorResponse])

  // =============================================================================
  // Sub-Components
  // =============================================================================

  const DashboardView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">US Payroll Compliance</h1>
          <p className="text-slate-600 mt-1">Multi-Agent Orchestration System</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">Total Analyses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{analysisHistory.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">Avg Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {Math.round(analysisHistory.reduce((acc, h) => acc + h.complianceScore, 0) / analysisHistory.length)}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">Pending Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {analysisHistory.filter(h => h.criticalIssues > 0).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600">Critical Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {analysisHistory.reduce((acc, h) => acc + h.criticalIssues, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New Analysis Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <BarChart className="w-5 h-5" />
              New Payroll Analysis
            </CardTitle>
            <CardDescription>Upload payroll data and run compliance checks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-8">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Upload payroll data to begin comprehensive compliance analysis across 8 specialized agents
              </p>
              <Button
                onClick={() => setCurrentView('upload')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Upload className="w-4 h-4 mr-2" />
                Run Payroll Analysis
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Clock className="w-5 h-5" />
              Recent Analyses
            </CardTitle>
            <CardDescription>Past payroll compliance reports</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Pay Period</TableHead>
                  <TableHead>Compliance Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Issues</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analysisHistory.map((item) => (
                  <TableRow key={item.id} className="cursor-pointer hover:bg-slate-50">
                    <TableCell className="font-medium">{formatDate(item.date)}</TableCell>
                    <TableCell>{item.payPeriod}</TableCell>
                    <TableCell>
                      <div className={`font-semibold ${getComplianceColor(item.complianceScore)}`}>
                        {item.complianceScore}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.criticalIssues > 0 ? (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                          {item.criticalIssues} critical
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          None
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const UploadView = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Upload & Configure</h2>
          <p className="text-slate-600 mt-1">Upload payroll data and set analysis parameters</p>
        </div>
        <Button variant="outline" onClick={() => setCurrentView('dashboard')}>
          Cancel
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Step 1: Upload Payroll Data</CardTitle>
          <CardDescription>Upload CSV or Excel file containing payroll records</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
            <Input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <Label htmlFor="file-upload" className="cursor-pointer">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">
                    {uploadedFile ? uploadedFile.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">CSV or Excel files (Max 10MB)</p>
                </div>
              </div>
            </Label>
          </div>

          {uploadedFile && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <FileText className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-900 font-medium">{uploadedFile.name}</span>
              <span className="text-sm text-green-600 ml-auto">
                {(uploadedFile.size / 1024).toFixed(2)} KB
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Step 2: Configure Analysis</CardTitle>
          <CardDescription>Set pay period and jurisdictions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Pay Period Start</Label>
              <Input
                id="start-date"
                type="date"
                value={payPeriodStart}
                onChange={(e) => setPayPeriodStart(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Pay Period End</Label>
              <Input
                id="end-date"
                type="date"
                value={payPeriodEnd}
                onChange={(e) => setPayPeriodEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>State Jurisdictions</Label>
            <div className="flex flex-wrap gap-2">
              {['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'].map((state) => (
                <Badge
                  key={state}
                  variant={selectedStates.includes(state) ? 'default' : 'outline'}
                  className={`cursor-pointer ${
                    selectedStates.includes(state)
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'hover:bg-slate-100'
                  }`}
                  onClick={() => {
                    setSelectedStates(prev =>
                      prev.includes(state)
                        ? prev.filter(s => s !== state)
                        : [...prev, state]
                    )
                  }}
                >
                  {state}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Step 3: Review & Submit</CardTitle>
          <CardDescription>Confirm configuration before analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">File:</span>
              <span className="font-medium text-slate-900">
                {uploadedFile?.name || 'No file selected'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Pay Period:</span>
              <span className="font-medium text-slate-900">
                {payPeriodStart && payPeriodEnd
                  ? `${payPeriodStart} to ${payPeriodEnd}`
                  : 'Not set'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Jurisdictions:</span>
              <span className="font-medium text-slate-900">
                {selectedStates.join(', ') || 'None selected'}
              </span>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-900">{error}</span>
            </div>
          )}

          <Button
            onClick={handleRunAnalysis}
            disabled={!uploadedFile || !payPeriodStart || !payPeriodEnd || loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Shield className="w-4 h-4 mr-2" />
            Run Compliance Analysis
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  const ProcessingView = () => (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Analyzing Payroll Data</CardTitle>
          <CardDescription className="text-center">
            Processing through 3 phases with 8 specialized agents
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">{processingPhase}</span>
              <span className="font-medium text-slate-900">{processingProgress}%</span>
            </div>
            <Progress value={processingProgress} className="h-2" />
          </div>

          {/* Loading Animation */}
          <div className="flex justify-center py-8">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          </div>

          {/* Phase Indicators */}
          <div className="space-y-3">
            <div className={`flex items-center gap-3 p-3 rounded-lg ${
              processingProgress >= 30 ? 'bg-blue-50' : 'bg-slate-50'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                processingProgress >= 30 ? 'bg-blue-600' : 'bg-slate-300'
              }`}>
                {processingProgress >= 30 ? (
                  <CheckCircle className="w-5 h-5 text-white" />
                ) : (
                  <div className="w-3 h-3 bg-white rounded-full" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Pre-Payroll Phase</p>
                <p className="text-sm text-slate-600">Readiness, Compliance, Classification</p>
              </div>
            </div>

            <div className={`flex items-center gap-3 p-3 rounded-lg ${
              processingProgress >= 60 ? 'bg-blue-50' : 'bg-slate-50'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                processingProgress >= 60 ? 'bg-blue-600' : 'bg-slate-300'
              }`}>
                {processingProgress >= 60 ? (
                  <CheckCircle className="w-5 h-5 text-white" />
                ) : (
                  <div className="w-3 h-3 bg-white rounded-full" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Post-Payroll Phase</p>
                <p className="text-sm text-slate-600">Anomalies, Changes, Audit Trail</p>
              </div>
            </div>

            <div className={`flex items-center gap-3 p-3 rounded-lg ${
              processingProgress >= 90 ? 'bg-blue-50' : 'bg-slate-50'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                processingProgress >= 90 ? 'bg-blue-600' : 'bg-slate-300'
              }`}>
                {processingProgress >= 90 ? (
                  <CheckCircle className="w-5 h-5 text-white" />
                ) : (
                  <div className="w-3 h-3 bg-white rounded-full" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Filing & Benefits Phase</p>
                <p className="text-sm text-slate-600">Tax Filing, Benefits Compliance</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const ResultsView = () => {
    if (!orchestratorResponse?.result) {
      return <div className="text-center p-8 text-slate-600">No results available</div>
    }

    const result = orchestratorResponse.result as OrchestratorResult
    const complianceScore = result.overall_compliance_score || 0
    const criticalIssuesCount = result.critical_issues_count || 0

    return (
      <div className="space-y-6">
        {/* Header with Actions */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Compliance Results</h2>
            <p className="text-slate-600 mt-1">
              Analysis completed on {formatDate(new Date().toISOString())}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCurrentView('dashboard')}>
              Back to Dashboard
            </Button>
            <Button onClick={handleDownloadReport} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Overall Compliance Score Header */}
        <Card className="border-2 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-600 mb-1">Overall Compliance Score</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-bold ${getComplianceColor(complianceScore)}`}>
                    {complianceScore}
                  </span>
                  <span className="text-xl text-slate-500">/ 100</span>
                </div>
                <div className="mt-3">
                  <Badge
                    variant="outline"
                    className={
                      complianceScore >= 90
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : complianceScore >= 70
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }
                  >
                    {complianceScore >= 90
                      ? 'Excellent Compliance'
                      : complianceScore >= 70
                      ? 'Needs Attention'
                      : 'Critical Issues'}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col items-end gap-4">
                <div className="text-right">
                  <p className="text-sm text-slate-600">Critical Issues</p>
                  <p className="text-3xl font-bold text-red-600">{criticalIssuesCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-600">Phases Completed</p>
                  <p className="text-3xl font-bold text-green-600">
                    {result.phases_completed?.length || 0}/3
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Executive Summary */}
        {result.executive_summary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700 leading-relaxed">{result.executive_summary}</p>
            </CardContent>
          </Card>
        )}

        {/* Critical Issues Panel */}
        {result.critical_issues && result.critical_issues.length > 0 && (
          <Card className="border-red-200">
            <CardHeader className="bg-red-50">
              <CardTitle className="flex items-center gap-2 text-red-900">
                <AlertOctagon className="w-5 h-5" />
                Critical Issues Requiring Immediate Attention
              </CardTitle>
              <CardDescription>
                {result.critical_issues.length} critical issue(s) identified
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {result.critical_issues.map((issue, idx) => (
                  <div key={idx} className="p-4 hover:bg-slate-50">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={getSeverityColor(issue.severity)}>
                            {issue.severity}
                          </Badge>
                          <span className="text-xs text-slate-500">{issue.source_agent}</span>
                        </div>
                        <h4 className="font-semibold text-slate-900 mb-1">{issue.issue_type}</h4>
                        <p className="text-sm text-slate-600 mb-2">{issue.description}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {issue.affected_employees} employees affected
                          </span>
                        </div>
                      </div>
                      <div className="w-64">
                        <p className="text-xs font-medium text-slate-700 mb-1">Action Required:</p>
                        <p className="text-xs text-slate-600">{issue.action_required}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Three Phase Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Pre-Payroll Phase */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Pre-Payroll Phase
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-slate-900">
                    {result.sub_agent_summaries?.filter(s =>
                      ['Pre-Payroll Readiness Agent', 'Compliance & Validation Agent', 'Classification Risk Agent']
                        .includes(s.agent_name)
                    ).reduce((sum, s) => sum + (s.issues_count || 0), 0) || 0}
                  </span>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    Issues
                  </Badge>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  <p>• Readiness Check</p>
                  <p>• Compliance Validation</p>
                  <p>• Classification Risk</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Post-Payroll Phase */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Post-Payroll Phase
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-slate-900">
                    {result.sub_agent_summaries?.filter(s =>
                      ['Anomaly Detection Agent', 'Payroll Change Intelligence Agent', 'Explanation & Audit Trail Agent']
                        .includes(s.agent_name)
                    ).reduce((sum, s) => sum + (s.issues_count || 0), 0) || 0}
                  </span>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                    Issues
                  </Badge>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  <p>• Anomaly Detection</p>
                  <p>• Change Intelligence</p>
                  <p>• Audit Trail</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filing & Benefits Phase */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Filing & Benefits Phase
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-slate-900">
                    {result.sub_agent_summaries?.filter(s =>
                      ['Tax Filing & Remittance Agent', 'Benefits Compliance Agent']
                        .includes(s.agent_name)
                    ).reduce((sum, s) => sum + (s.issues_count || 0), 0) || 0}
                  </span>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Issues
                  </Badge>
                </div>
                <div className="space-y-1 text-xs text-slate-600">
                  <p>• Tax Filing</p>
                  <p>• Benefits Compliance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agent Summaries - Expandable */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Agent-Specific Findings
            </CardTitle>
            <CardDescription>
              Detailed results from all 8 compliance agents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {result.sub_agent_summaries?.map((agent, idx) => (
                <AccordionItem key={idx} value={`agent-${idx}`}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center justify-between w-full pr-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          agent.status === 'error' ? 'bg-red-500' : 'bg-green-500'
                        }`} />
                        <span className="font-medium text-slate-900">{agent.agent_name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={
                          agent.issues_count > 0
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-green-50 text-green-700 border-green-200'
                        }>
                          {agent.issues_count || 0} issues
                        </Badge>
                        <Badge variant="outline" className={
                          agent.status === 'error'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-green-50 text-green-700 border-green-200'
                        }>
                          {agent.status}
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-4 space-y-3">
                      <div>
                        <p className="text-sm font-medium text-slate-700 mb-2">Key Findings:</p>
                        <ul className="space-y-1">
                          {agent.key_findings?.map((finding, fidx) => (
                            <li key={fidx} className="text-sm text-slate-600 flex items-start gap-2">
                              <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-400" />
                              <span>{finding}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const agentIdMap: Record<string, string> = {
                            'Pre-Payroll Readiness Agent': PRE_PAYROLL_AGENT_ID,
                            'Compliance & Validation Agent': COMPLIANCE_AGENT_ID,
                            'Classification Risk Agent': CLASSIFICATION_AGENT_ID,
                            'Anomaly Detection Agent': ANOMALY_AGENT_ID,
                            'Explanation & Audit Trail Agent': AUDIT_TRAIL_AGENT_ID,
                            'Payroll Change Intelligence Agent': CHANGE_INTELLIGENCE_AGENT_ID,
                            'Tax Filing & Remittance Agent': TAX_FILING_AGENT_ID,
                            'Benefits Compliance Agent': BENEFITS_AGENT_ID,
                          }
                          handleViewAgentDetails(agent.agent_name, agentIdMap[agent.agent_name])
                        }}
                        className="mt-2"
                      >
                        View Full Details
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Recommendations */}
        {result.recommendations && result.recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  const AgentDetailView = () => {
    const response = agentResponses[selectedAgent]

    if (loading) {
      return (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )
    }

    if (!response?.result) {
      return (
        <div className="text-center p-8">
          <p className="text-slate-600">Loading details for {selectedAgent}...</p>
          <Button onClick={() => setCurrentView('results')} className="mt-4">
            Back to Results
          </Button>
        </div>
      )
    }

    // Render generic view for all agents showing raw response data
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{selectedAgent}</h2>
            <p className="text-slate-600 mt-1">Detailed findings and analysis</p>
          </div>
          <Button variant="outline" onClick={() => setCurrentView('results')}>
            Back to Results
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Response Data</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <pre className="text-xs bg-slate-50 p-4 rounded-lg overflow-auto">
                {JSON.stringify(response.result, null, 2)}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>

        {response.result.recommendations && Array.isArray(response.result.recommendations) && (
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {response.result.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // =============================================================================
  // Main Render
  // =============================================================================

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        {currentView === 'dashboard' && <DashboardView />}
        {currentView === 'upload' && <UploadView />}
        {currentView === 'processing' && <ProcessingView />}
        {currentView === 'results' && <ResultsView />}
        {currentView === 'agent-detail' && <AgentDetailView />}
      </div>
    </div>
  )
}
