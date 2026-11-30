export type PaperPdfPath = `/papers/${string}.pdf`

export type Paper = {
  readonly id: string
  readonly title: string
  readonly authors: readonly [string, ...string[]]
  readonly venue: string
  readonly date: string
  readonly abstract: string
  readonly pdfPath: PaperPdfPath
  readonly tags: readonly string[]
}

export type PaperFilter = {
  readonly tag?: string | null
}

const PAPER_PDF_PATH_PATTERN = /^\/papers\/[a-z0-9][a-z0-9._-]*\.pdf$/

export function isValidPaperPdfPath(value: string): value is PaperPdfPath {
  return PAPER_PDF_PATH_PATTERN.test(value) && !value.includes("..")
}

export const PAPERS: readonly Paper[] = [
  {
    id: "mylibrary-risk-assessment",
    title:
      "MyLibrary 1.0 Risk Assessment: Risk Management Framework, Stages 1 to 3",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 780 Software Security",
    date: "2026-06-14",
    abstract:
      "Applies Stages 1 through 3 of the Software Security Risk Management Framework to a multi-tenant library SaaS release, defining probability and cost scales, ranking business and technical risks across FERPA, GDPR, and PCI DSS scope, and mapping goals to risks.",
    pdfPath: "/papers/mylibrary-risk-assessment.pdf",
    tags: ["software-security", "risk-management"],
  },
  {
    id: "attack-tree-threat-model",
    title: "Attack Tree and Threat Model",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 780 Software Security",
    date: "2026-06-07",
    abstract:
      "Models compromise paths against Integrated Library System credentials and stored payment metadata using Bruce Schneier's attack-tree methodology, scoring difficulty and likelihood across patron phishing, staff insider abuse, and backend exploits.",
    pdfPath: "/papers/attack-tree-threat-model.pdf",
    tags: ["threat-modeling", "software-security"],
  },
  {
    id: "togaf-sabsa-osa-frameworks",
    title:
      "From Enterprise Vision to Technical Control: A Comparative Analysis and Integrated Model of TOGAF, SABSA, and OSA",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 770 Security Architecture",
    date: "2025-12-14",
    abstract:
      "Compares TOGAF, SABSA, and Open Security Architecture across governance, traceability, and control implementation, proposing an integrated lifecycle model that bridges enterprise strategy with verifiable technical controls.",
    pdfPath: "/papers/togaf-sabsa-osa-frameworks.pdf",
    tags: ["security-architecture"],
  },
  {
    id: "hvc-virtual-clinic-security-architecture",
    title: "HVC Virtual Clinic: Enterprise Security Architecture Design",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 770 Security Architecture",
    date: "2025-12-12",
    abstract:
      "Specifies a six-domain logical network segmentation model covering Public, DMZ, Production application and data tiers, Corporate, Management, and Partner zones for a virtual healthcare platform, aligned with preventive, detective, and recovery security services.",
    pdfPath: "/papers/hvc-virtual-clinic-security-architecture.pdf",
    tags: ["security-architecture", "networking"],
  },
  {
    id: "xtessera-risk-bia-bcp",
    title:
      "xTessera Risk Management Plan, Business Impact Analysis, and Business Continuity Plan",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 715 Managing Security Risk",
    date: "2025-08-01",
    abstract:
      "Develops an end-to-end risk management plan, qualitative risk scoring framework, business impact analysis, and continuity procedures, including dual-custody HSM key reconstitution, for a 10-person DeFi lending platform.",
    pdfPath: "/papers/xtessera-risk-bia-bcp.pdf",
    tags: ["risk-management", "defi"],
  },
  {
    id: "xtessera-cybersecurity-plan",
    title: "xTessera Cybersecurity Security Plan",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 707 Cybersecurity Program Design",
    date: "2025-07-07",
    abstract:
      "Applies NIST Cybersecurity Framework 2.0 Govern, Identify, and Protect functions to a non-custodial cbBTC-backed USDC lending protocol, covering governance roles, supply chain risk, asset classification, and infrastructure-as-code resilience.",
    pdfPath: "/papers/xtessera-cybersecurity-plan.pdf",
    tags: ["defi", "security-architecture"],
  },
  {
    id: "nist-organization-wide-risk-management",
    title: "Organization-wide Risk Management: NIST's Recommendations",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 715 Managing Security Risk",
    date: "2025-06-07",
    abstract:
      "Examines NIST SP 800-37 Rev. 2 three-tier risk governance across organization, mission process, and information system levels, detailing Prepare-step roles, risk decisions, and continuous monitoring responsibilities.",
    pdfPath: "/papers/nist-organization-wide-risk-management.pdf",
    tags: ["risk-management"],
  },
  {
    id: "right-to-repair-ip-privacy",
    title:
      "The Right to Repair: Balancing Consumer Rights, Intellectual Property, and Privacy in the Digital Age",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 705 Sociological Aspects of Cybersecurity",
    date: "2024-08-09",
    abstract:
      "Analyzes how connected consumer electronics and IoT devices intersect with patent, copyright, and trade secret restrictions, evaluating privacy risks during third-party repair and recent legislative frameworks.",
    pdfPath: "/papers/right-to-repair-ip-privacy.pdf",
    tags: ["policy"],
  },
  {
    id: "enterprise-network-design-report",
    title: "Enterprise Network Design Report",
    authors: ["Jomael Ortiz Perez"],
    venue: "UW-La Crosse · CYB 703 Network Security",
    date: "2024-08-08",
    abstract:
      "Redesigns an enterprise network with dual ISPs, active-passive perimeter and internal firewalls, DMZ isolation, VLAN segmentation, HSRP core switching, dual-stack IPv6/IPv4, SSL/TLS VPN remote access, and Azure AD conditional access.",
    pdfPath: "/papers/enterprise-network-design-report.pdf",
    tags: ["networking", "security-architecture"],
  },
]

export function sortPapersByDate(papers: readonly Paper[]): Paper[] {
  return [...papers].sort((left, right) => right.date.localeCompare(left.date))
}

export function filterPapers(
  papers: readonly Paper[],
  filter: PaperFilter = {}
): Paper[] {
  const normalizedTag = filter.tag?.trim().toLowerCase() ?? ""
  const sorted = sortPapersByDate(papers)

  if (normalizedTag.length === 0) {
    return sorted
  }

  return sorted.filter((paper) =>
    paper.tags.some((tag) => tag.toLowerCase() === normalizedTag)
  )
}

export function collectPaperTags(papers: readonly Paper[]): string[] {
  const seen = new Set<string>()
  for (const paper of papers) {
    for (const tag of paper.tags) {
      seen.add(tag.toLowerCase())
    }
  }
  return Array.from(seen).sort()
}
